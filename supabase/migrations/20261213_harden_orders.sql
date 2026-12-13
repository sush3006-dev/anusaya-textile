-- Anusaya Textile — Orders Security, Validation & RPC Hardening
-- Flagship Store Origin: Panvel Flagship Store, Maharashtra

-- 1. Enable strict Row Level Security on public.orders
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Revoke direct client-side updates & deletes so status/tracking/cancellation go strictly through audited RPCs
REVOKE UPDATE, DELETE ON TABLE public.orders FROM anon, authenticated;

DROP POLICY IF EXISTS "orders_select_own" ON public.orders;
CREATE POLICY "orders_select_own"
  ON public.orders
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "orders_select_admin" ON public.orders;
CREATE POLICY "orders_select_admin"
  ON public.orders
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role = 'admin'
    )
  );

DROP POLICY IF EXISTS "orders_insert_own" ON public.orders;
CREATE POLICY "orders_insert_own"
  ON public.orders
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- 2. Trigger enforcing server-side session ownership, line-item math, Indian phone/address format, and Panvel origin
CREATE OR REPLACE FUNCTION public.enforce_order_integrity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid;
  v_elem jsonb;
  v_price numeric;
  v_qty integer;
  v_computed_total numeric := 0;
  v_clean_phone text;
  v_pincode text;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required to place an order.';
  END IF;

  -- Never trust client-supplied user_id
  NEW.user_id := v_uid;

  -- Normalize & validate 10-digit Indian mobile number
  v_clean_phone := regexp_replace(coalesce(NEW.customer_phone, ''), '\D', '', 'g');
  IF length(v_clean_phone) > 10 AND left(v_clean_phone, 2) = '91' THEN
    v_clean_phone := right(v_clean_phone, 10);
  END IF;
  IF v_clean_phone !~ '^[6-9][0-9]{9}$' THEN
    RAISE EXCEPTION 'Valid 10-digit Indian mobile number required.';
  END IF;
  NEW.customer_phone := v_clean_phone;

  -- Validate shipping_address required fields
  IF NEW.shipping_address IS NULL OR jsonb_typeof(NEW.shipping_address) <> 'object' THEN
    RAISE EXCEPTION 'Shipping address is required.';
  END IF;

  v_pincode := btrim(coalesce(NEW.shipping_address->>'pincode', ''));
  IF length(btrim(coalesce(NEW.shipping_address->>'fullName', ''))) < 2
     OR v_pincode !~ '^[1-8][0-9]{5}$'
     OR length(btrim(coalesce(NEW.shipping_address->>'district', ''))) < 2
     OR length(btrim(coalesce(NEW.shipping_address->>'state', ''))) < 2
     OR length(btrim(coalesce(NEW.shipping_address->>'addressLine1', ''))) < 1 THEN
    RAISE EXCEPTION 'Complete delivery address and valid 6-digit pincode required.';
  END IF;

  -- Validate items array and compute authoritative total_amount
  IF NEW.items IS NULL OR jsonb_typeof(NEW.items) <> 'array' OR jsonb_array_length(NEW.items) = 0 THEN
    RAISE EXCEPTION 'At least one item is required.';
  END IF;

  FOR v_elem IN SELECT * FROM jsonb_array_elements(NEW.items)
  LOOP
    IF jsonb_typeof(v_elem) <> 'object' THEN
      RAISE EXCEPTION 'Malformed order item.';
    END IF;

    v_price := coalesce((v_elem->>'price')::numeric, -1);
    v_qty := coalesce((v_elem->>'quantity')::integer, -1);

    IF v_price <= 0 OR v_qty <= 0 OR v_qty > 50 THEN
      RAISE EXCEPTION 'Item price and quantity must be positive.';
    END IF;

    v_computed_total := v_computed_total + (v_price * v_qty);
  END LOOP;

  IF NEW.total_amount IS NULL OR NEW.total_amount <= 0 OR abs(NEW.total_amount - v_computed_total) > 1 THEN
    RAISE EXCEPTION 'Order total mismatch.';
  END IF;
  NEW.total_amount := v_computed_total;

  -- Enforce valid initial status & payment state regardless of client payload
  IF NEW.payment_method NOT IN ('online', 'cod') THEN
    RAISE EXCEPTION 'Invalid payment method.';
  END IF;

  NEW.order_status := 'confirmed';
  NEW.payment_status := CASE WHEN NEW.payment_method = 'online' THEN 'paid_demo' ELSE 'pending' END;
  NEW.courier_name := NULL;
  NEW.awb_number := NULL;
  NEW.tracking_url := NULL;
  NEW.cancellation_reason := NULL;
  NEW.cancelled_at := NULL;

  NEW.tracking_events := jsonb_build_array(
    jsonb_build_object(
      'status', 'confirmed',
      'title', 'Order Confirmed',
      'message', 'Order verified and reserved at our Panvel flagship store.',
      'location', 'Panvel Flagship Store, Maharashtra',
      'timestamp', now()
    )
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_orders_enforce_integrity ON public.orders;
CREATE TRIGGER trg_orders_enforce_integrity
  BEFORE INSERT ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_order_integrity();

-- 3. Public Order Tracking RPC (Order Number + 10-Digit Mobile Verification)
CREATE OR REPLACE FUNCTION public.track_order_public(
  p_order_number text,
  p_phone text
)
RETURNS TABLE (
  id uuid,
  order_number text,
  customer_name text,
  shipping_address jsonb,
  items jsonb,
  total_amount numeric,
  payment_method text,
  payment_status text,
  order_status text,
  courier_name text,
  awb_number text,
  tracking_url text,
  estimated_delivery text,
  cancellation_reason text,
  cancelled_at timestamptz,
  tracking_events jsonb,
  created_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order_num text;
  v_clean_phone text;
BEGIN
  v_order_num := upper(btrim(coalesce(p_order_number, '')));
  v_clean_phone := regexp_replace(coalesce(p_phone, ''), '\D', '', 'g');
  IF length(v_clean_phone) > 10 AND left(v_clean_phone, 2) = '91' THEN
    v_clean_phone := right(v_clean_phone, 10);
  END IF;

  IF v_order_num = '' OR v_clean_phone !~ '^[6-9][0-9]{9}$' THEN
    RETURN;
  END IF;

  RETURN QUERY
  SELECT
    o.id,
    o.order_number,
    o.customer_name,
    jsonb_build_object(
      'district', o.shipping_address->>'district',
      'state', o.shipping_address->>'state',
      'pincode', o.shipping_address->>'pincode'
    ) AS shipping_address,
    o.items,
    o.total_amount,
    o.payment_method,
    o.payment_status,
    o.order_status,
    o.courier_name,
    o.awb_number,
    o.tracking_url,
    o.estimated_delivery,
    o.cancellation_reason,
    o.cancelled_at,
    o.tracking_events,
    o.created_at
  FROM public.orders o
  WHERE upper(o.order_number) = v_order_num
    AND right(regexp_replace(coalesce(o.customer_phone, o.shipping_address->>'phone', ''), '\D', '', 'g'), 10) = v_clean_phone
  LIMIT 1;
END;
$$;

REVOKE ALL ON FUNCTION public.track_order_public(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.track_order_public(text, text) TO anon, authenticated;

-- 4. Authenticated Order Cancellation RPC
CREATE OR REPLACE FUNCTION public.cancel_my_order(
  p_order_id uuid,
  p_reason text
)
RETURNS SETOF public.orders
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid;
  v_clean_reason text;
  v_order public.orders%ROWTYPE;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required.';
  END IF;

  v_clean_reason := left(btrim(coalesce(p_reason, '')), 300);
  IF length(v_clean_reason) < 2 THEN
    RAISE EXCEPTION 'Cancellation reason required.';
  END IF;

  SELECT *
    INTO v_order
    FROM public.orders
   WHERE id = p_order_id
     AND user_id = v_uid
   FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found.';
  END IF;

  IF v_order.order_status NOT IN ('confirmed', 'quality_check') THEN
    RAISE EXCEPTION 'Order can no longer be cancelled online.';
  END IF;

  RETURN QUERY
  UPDATE public.orders
     SET order_status = 'cancelled',
         cancellation_reason = v_clean_reason,
         cancelled_at = now(),
         tracking_events = coalesce(v_order.tracking_events, '[]'::jsonb) || jsonb_build_array(
           jsonb_build_object(
             'status', 'cancelled',
             'title', 'Order Cancelled',
             'message', format('Cancelled by patron (%s).', v_clean_reason),
             'location', 'Panvel Flagship Store, Maharashtra',
             'timestamp', now()
           )
         )
   WHERE id = p_order_id
     AND user_id = v_uid
   RETURNING *;
END;
$$;

REVOKE ALL ON FUNCTION public.cancel_my_order(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cancel_my_order(uuid, text) TO authenticated;

-- 5. Admin Fulfillment Status & Courier Update RPC (requires public.profiles.role = 'admin')
CREATE OR REPLACE FUNCTION public.admin_update_order_status(
  p_order_id uuid,
  p_new_status text,
  p_courier_partner text DEFAULT NULL,
  p_awb_number text DEFAULT NULL,
  p_tracking_url text DEFAULT NULL,
  p_note text DEFAULT NULL
)
RETURNS SETOF public.orders
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_status text;
  v_title text;
  v_message text;
  v_courier text;
  v_awb text;
  v_url text;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.role = 'admin'
  ) THEN
    RAISE EXCEPTION 'Admin privileges required.';
  END IF;

  v_status := lower(btrim(coalesce(p_new_status, '')));
  IF v_status NOT IN ('confirmed', 'quality_check', 'packed', 'shipped', 'delivered', 'cancelled') THEN
    RAISE EXCEPTION 'Invalid order status.';
  END IF;

  SELECT *
    INTO v_order
    FROM public.orders
   WHERE id = p_order_id
   FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found.';
  END IF;

  v_courier := nullif(btrim(coalesce(p_courier_partner, '')), '');
  v_awb := nullif(btrim(coalesce(p_awb_number, '')), '');
  v_url := nullif(btrim(coalesce(p_tracking_url, '')), '');

  v_title := CASE v_status
    WHEN 'confirmed' THEN 'Order Confirmed'
    WHEN 'quality_check' THEN 'Silk Mark Quality Check'
    WHEN 'packed' THEN 'Keepsake Box Packed'
    WHEN 'shipped' THEN 'In Transit'
    WHEN 'delivered' THEN 'Delivered'
    WHEN 'cancelled' THEN 'Order Cancelled'
    ELSE 'Status Updated'
  END;

  v_message := coalesce(
    nullif(btrim(coalesce(p_note, '')), ''),
    CASE v_status
      WHEN 'confirmed' THEN 'Order verified and reserved at our Panvel flagship store.'
      WHEN 'quality_check' THEN 'Handloom weave & pure zari Silk Mark inspection completed at Panvel Flagship Store.'
      WHEN 'packed' THEN 'Draped in breathable mulmul & packed inside heirloom keepsake box.'
      WHEN 'shipped' THEN 'Dispatched from Panvel Flagship Store via insured courier.'
      WHEN 'delivered' THEN 'Delivered safely to patron doorstep.'
      WHEN 'cancelled' THEN 'Order cancelled from atelier console.'
      ELSE 'Order milestone updated.'
    END
  );

  RETURN QUERY
  UPDATE public.orders
     SET order_status = v_status,
         courier_name = coalesce(v_courier, v_order.courier_name),
         awb_number = coalesce(v_awb, v_order.awb_number),
         tracking_url = coalesce(v_url, v_order.tracking_url),
         cancelled_at = CASE WHEN v_status = 'cancelled' THEN coalesce(v_order.cancelled_at, now()) ELSE v_order.cancelled_at END,
         tracking_events = coalesce(v_order.tracking_events, '[]'::jsonb) || jsonb_build_array(
           jsonb_build_object(
             'status', v_status,
             'title', v_title,
             'message', v_message,
             'location', 'Panvel Flagship Store, Maharashtra',
             'timestamp', now()
           )
         )
   WHERE id = p_order_id
   RETURNING *;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_update_order_status(uuid, text, text, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_update_order_status(uuid, text, text, text, text, text) TO authenticated;

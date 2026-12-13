import React, { useMemo } from 'react';
import { Award, Eye, ShoppingBag, Users } from 'lucide-react';
import { formatINR } from '../../data/mockData';
import {
  computeLast7DaysSales,
  computeOrdersByStageBuckets,
  computeSareeInterestSummaries,
  computeTopSellingSarees,
  type OrderStageBucketKey,
  type PatronGenderMixSummary,
  type SareeEventRecord,
} from '../../lib/orders/adminService';
import type { CustomerOrderRecord } from '../../lib/orders/ordersService';

interface AdminInsightsRowProps {
  orders: CustomerOrderRecord[];
  sareeEvents?: SareeEventRecord[];
  genderMix?: PatronGenderMixSummary;
  activeBucketKey?: OrderStageBucketKey | null;
  onSelectBucket?: (bucketKey: OrderStageBucketKey) => void;
  viewMode?: 'sales' | 'best-sellers' | 'all';
}

export const AdminInsightsRow: React.FC<AdminInsightsRowProps> = ({
  orders,
  sareeEvents = [],
  genderMix,
  activeBucketKey = null,
  onSelectBucket,
  viewMode = 'all',
}) => {
  const { days, sevenDayTotalINR, maxDailyINR } = useMemo(
    () => computeLast7DaysSales(orders),
    [orders]
  );

  const { buckets, totalOrders } = useMemo(
    () => computeOrdersByStageBuckets(orders),
    [orders]
  );

  const topSarees = useMemo(
    () => computeTopSellingSarees(orders, 5),
    [orders]
  );

  const interestRows = useMemo(
    () => computeSareeInterestSummaries(sareeEvents, orders, 6),
    [sareeEvents, orders]
  );

  const showSales = viewMode === 'sales' || viewMode === 'all';
  const showStageBreakdown = viewMode === 'all';
  const showBestSellers = viewMode === 'best-sellers' || viewMode === 'all';

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* GRAPH 1: LAST 7 DAYS SALES (Simple Vertical Bar Chart) */}
      {showSales && (
      <section
        aria-label="Last 7 Days Sales"
        className={`rounded-2xl border border-[#E4B765]/60 bg-gradient-to-b from-[#FFFDF9] to-[#FAF4EC] p-5 sm:p-6 ring-1 ring-inset ring-[#E4B765]/20 shadow-[0_10px_30px_-12px_rgba(62,7,17,0.12)] ${
          showStageBreakdown ? 'lg:col-span-6' : 'lg:col-span-12'
        }`}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E4B765]/30 pb-3.5">
          <div>
            <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C9963B]">
              WEEKLY REVENUE PULSE
            </p>
            <h2 className="mt-0.5 font-serif text-xl sm:text-2xl font-medium text-[#3E0711]">
              Last 7 Days Sales
            </h2>
          </div>

          <span className="tabular-price rounded-full border border-[#E4B765]/65 bg-[#3E0711] px-4 py-1 font-serif text-sm font-semibold text-[#E4B765]">
            7-Day Total: {formatINR(sevenDayTotalINR)}
          </span>
        </div>

        {/* 7 Vertical Columns with Warm Gold Baseline Track */}
        <div className="mt-4 grid grid-cols-7 items-end gap-2 sm:gap-4 h-[194px] pt-7">
          {days.map((day) => {
            const hasSales = day.totalINR > 0;
            const heightPct =
              hasSales && maxDailyINR > 0
                ? Math.max(20, Math.round((day.totalINR / maxDailyINR) * 100))
                : 0;

            return (
              <div
                key={day.dateKey}
                className="flex h-full flex-col items-center justify-end"
              >
                {/* Bar + Direct Serif Amount Label + Gold Baseline Track */}
                <div className="flex w-full flex-1 flex-col items-center justify-end border-b border-[#E4B765]/45 pb-1.5">
                  {hasSales ? (
                    <>
                      <span
                        className={`tabular-price mb-1.5 font-serif text-xs sm:text-sm font-semibold whitespace-nowrap ${
                          day.isToday ? 'text-[#3E0711]' : 'text-[#5C4D46]'
                        }`}
                      >
                        {day.compactLabel}
                      </span>
                      <div
                        style={{ height: `${heightPct}%` }}
                        className={`relative w-full max-w-[42px] min-h-[22px] overflow-hidden rounded-t-xl border border-[#E4B765]/55 transition-all ${
                          day.isToday
                            ? 'bg-gradient-to-t from-[#2B080E] via-[#3E0711] to-[#C9963B] shadow-[0_8px_18px_rgba(62,7,17,0.24)]'
                            : 'bg-gradient-to-t from-[#3E0711] via-[#7A1D2B] to-[#E4B765]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="block h-1.5 w-full bg-[#E4B765]/90"
                        />
                      </div>
                    </>
                  ) : (
                    <div
                      title="₹0 sales"
                      className={`h-2 w-full max-w-[34px] rounded-full ${
                        day.isToday ? 'bg-[#3E0711]/30' : 'bg-[#E4B765]/30'
                      }`}
                    />
                  )}
                </div>

                {/* Day Name */}
                <span
                  className={`mt-2.5 font-sans text-[11px] ${
                    day.isToday
                      ? 'rounded-full border border-[#E4B765]/50 bg-[#3E0711] px-2.5 py-0.5 font-semibold text-[#E4B765]'
                      : 'font-medium text-[#6E5A5D]'
                  }`}
                >
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>
      )}

      {/* GRAPH 2: ORDERS BY STAGE (Only shown when viewMode === 'all') */}
      {showStageBreakdown && (
      <section
        aria-label="Orders by Stage"
        className="rounded-2xl border border-[#C9963B]/55 bg-[#FFFDF9] p-5 shadow-[0_8px_24px_rgba(43,8,14,0.05)] lg:col-span-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#EFE4DA] pb-3.5">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#3E0711]">
              Orders by Stage
            </h2>
            <p className="font-sans text-xs text-[#6E5A5D]">
              Tap any box below to filter orders
            </p>
          </div>

          <span className="tabular-price rounded-full border border-[#DFC498] bg-[#F9F1E9] px-3 py-1 font-sans text-xs font-semibold text-[#3E0711]">
            {totalOrders} Total
          </span>
        </div>

        {/* Thick Segmented Horizontal Bar */}
        <div className="mt-5">
          {totalOrders === 0 ? (
            <div className="flex h-6 w-full items-center justify-center rounded-full bg-[#EFE4DA] font-sans text-[11px] font-medium text-[#6E5A5D]">
              No orders placed yet
            </div>
          ) : (
            <div
              role="img"
              aria-label={buckets
                .map((b) => `${b.label}: ${b.count}`)
                .join(', ')}
              className="flex h-6 w-full overflow-hidden rounded-full bg-[#EFE4DA] p-0.5 gap-0.5"
            >
              {buckets
                .filter((b) => b.count > 0)
                .map((bucket) => (
                  <button
                    key={bucket.key}
                    type="button"
                    onClick={() => onSelectBucket?.(bucket.key)}
                    title={`${bucket.label}: ${bucket.count} order${bucket.count === 1 ? '' : 's'}`}
                    style={{
                      width: `${bucket.pct}%`,
                      backgroundColor: bucket.colorHex,
                    }}
                    className="h-full min-w-[10px] first:rounded-l-full last:rounded-r-full transition-opacity hover:opacity-90 cursor-pointer"
                  />
                ))}
            </div>
          )}
        </div>

        {/* 4 Large Tappable Legend Tiles */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          {buckets.map((bucket) => {
            const isSelected = activeBucketKey === bucket.key;
            return (
              <button
                key={bucket.key}
                type="button"
                onClick={() => onSelectBucket?.(bucket.key)}
                className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#3E0711] bg-[#F9F1E9] ring-1 ring-[#C9963B]'
                    : 'border-[#E6D2AE]/80 bg-[#FDF9F5] hover:border-[#C9963B] hover:bg-[#F9F1E9]/70'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: bucket.colorHex }}
                      className="h-3 w-3 shrink-0 rounded-full"
                    />
                    <span className="truncate font-sans text-xs sm:text-sm font-semibold text-[#3E0711]">
                      {bucket.label}
                    </span>
                  </div>
                  <p className="mt-0.5 pl-5 font-sans text-[11px] text-[#6E5A5D] truncate">
                    {bucket.helperText}
                  </p>
                </div>

                <span className="tabular-price shrink-0 font-serif text-2xl sm:text-3xl font-semibold text-[#3E0711]">
                  {bucket.count}
                </span>
              </button>
            );
          })}
        </div>
      </section>
      )}

      {/* GRAPH 3: TOP SELLING SAREES (Zero-Training Restock Priority Card) */}
      {showBestSellers && (
      <>
      <section
        aria-label="Top Selling Sarees"
        className="rounded-2xl border border-[#E4B765]/60 bg-gradient-to-b from-[#FFFDF9] to-[#FAF4EC] p-5 sm:p-6 ring-1 ring-inset ring-[#E4B765]/20 shadow-[0_10px_30px_-12px_rgba(62,7,17,0.12)] lg:col-span-12"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E4B765]/30 pb-3.5">
          <div>
            <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C9963B]">
              PANVEL RESTOCK PRIORITY
            </p>
            <h2 className="mt-0.5 font-serif text-xl sm:text-2xl font-medium text-[#3E0711]">
              Top Selling Sarees
            </h2>
            <p className="font-sans text-xs text-[#6E5A5D]">
              Most ordered drapes from active &amp; delivered orders — helps you restock fast movers first
            </p>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DFC498] bg-[#F9F1E9] px-3.5 py-1 font-sans text-xs font-semibold text-[#3E0711]">
            <Award className="h-3.5 w-3.5 text-[#C9963B]" />
            <span>Top 5 Drapes</span>
          </span>
        </div>

        {topSarees.length === 0 ? (
          <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#DFC498] bg-[#FDF9F5] px-4 py-8 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C9963B]/50 bg-[#F9F1E9] text-[#9A702C]">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <p className="mt-3 font-serif text-lg font-medium text-[#3E0711]">
              No non-cancelled saree sales yet
            </p>
            <p className="mt-1 max-w-md font-sans text-xs text-[#6E5A5D]">
              Once customers place confirmed orders, your best-selling weaves will rank here automatically with units sold and revenue.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {topSarees.map((saree, idx) => {
              const rank = idx + 1;
              const isFirst = rank === 1;
              const isTopThree = rank <= 3;

              return (
                <div
                  key={saree.key}
                  className={`flex flex-col gap-3 rounded-xl border p-3.5 transition-colors sm:flex-row sm:items-center sm:justify-between ${
                    isFirst
                      ? 'border-[#C9963B] bg-[#F9F1E9]/85 shadow-[0_4px_14px_rgba(201,150,59,0.12)]'
                      : 'border-[#E6D2AE]/80 bg-[#FDF9F5]'
                  }`}
                >
                  {/* Rank + Thumbnail + Saree Title & Weave */}
                  <div className="flex min-w-0 flex-1 items-center gap-3.5">
                    <span
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-sans text-xs font-bold tracking-wide ${
                        isFirst
                          ? 'bg-gradient-to-br from-[#E4B765] to-[#C9963B] text-[#2B080E] shadow-sm'
                          : isTopThree
                            ? 'border border-[#C9963B] bg-[#F5E9DC] text-[#3E0711]'
                            : 'border border-[#DFC498] bg-[#FFFDF9] text-[#6E5A5D]'
                      }`}
                    >
                      #{rank}
                    </span>

                    <div className="h-14 w-11 shrink-0 overflow-hidden rounded-lg border border-[#C9963B]/45 bg-[#F9F1E9]">
                      {saree.imageSrc ? (
                        <img
                          src={saree.imageSrc}
                          alt={saree.name}
                          width={44}
                          height={56}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[#9A702C]">
                          <ShoppingBag className="h-4 w-4" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate font-serif text-base sm:text-[17px] font-medium text-[#3E0711]">
                          {saree.name}
                        </p>
                        <span
                          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-sans text-[10.5px] font-semibold ${
                            saree.unitsSold >= 2
                              ? 'border-[#D97706]/45 bg-[#FEF3C7] text-[#92400E]'
                              : 'border-[#15803D]/30 bg-[#F0FDF4] text-[#166534]'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`h-1.5 w-1.5 rounded-full ${
                              saree.unitsSold >= 2
                                ? 'bg-[#D97706]'
                                : 'bg-[#15803D]'
                            }`}
                          />
                          <span>
                            {saree.unitsSold >= 2
                              ? 'High Demand · Restock Soon'
                              : 'Selling Well'}
                          </span>
                        </span>
                      </div>
                      <p className="truncate font-sans text-[11px] text-[#6E5A5D]">
                        {saree.weaveOrCategory}
                      </p>
                    </div>
                  </div>

                  {/* Horizontal Demand Comparison Bar */}
                  <div className="w-full sm:w-44 md:w-56 shrink-0">
                    <div className="mb-1 flex items-center justify-between font-sans text-[10px] font-medium text-[#6E5A5D] sm:hidden">
                      <span>Demand share</span>
                      <span>{saree.sharePct}% of #1</span>
                    </div>
                    <div
                      aria-hidden="true"
                      className="h-2.5 w-full overflow-hidden rounded-full bg-[#EFE4DA]"
                    >
                      <div
                        style={{ width: `${saree.sharePct}%` }}
                        className={`h-full rounded-full transition-all duration-500 ${
                          isFirst
                            ? 'bg-[#3E0711]'
                            : 'bg-gradient-to-r from-[#C9963B] to-[#E4B765]'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Units Sold Pill + Revenue */}
                  <div className="flex items-center justify-between gap-3 sm:justify-end sm:min-w-[190px]">
                    <span
                      className={`tabular-price inline-flex items-center rounded-full px-3.5 py-1 font-sans text-xs font-bold tracking-wide ${
                        isFirst
                          ? 'bg-[#3E0711] text-[#E4B765]'
                          : 'border border-[#C9963B]/70 bg-[#F9F1E9] text-[#3E0711]'
                      }`}
                    >
                      {saree.unitsSold} Sold
                    </span>

                    <span className="tabular-price font-serif text-lg sm:text-xl font-semibold text-[#3E0711]">
                      {formatINR(saree.revenueINR)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* GRAPH 4: SAREE INTEREST & PRICE WATCH + PATRON GENDER MIX */}
      <section
        aria-label="Saree Interest and Price Watch"
        className="rounded-2xl border border-[#E4B765]/60 bg-gradient-to-b from-[#FFFDF9] to-[#FAF4EC] p-5 sm:p-6 ring-1 ring-inset ring-[#E4B765]/20 shadow-[0_10px_30px_-12px_rgba(62,7,17,0.12)] lg:col-span-12"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E4B765]/30 pb-4">
          <div>
            <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C9963B]">
              DEMAND &amp; OFFER IDEAS
            </p>
            <h2 className="mt-0.5 font-serif text-xl sm:text-2xl font-medium text-[#3E0711]">
              Saree Interest &amp; Price Watch
            </h2>
            <p className="font-sans text-xs text-[#6E5A5D]">
              See which sarees shoppers view often or add to bag — helps spot drapes that may need a festive offer
            </p>
          </div>

          {/* Small Voluntary Patron Gender Mix Summary */}
          <div className="rounded-xl border border-[#DFC498] bg-[#F9F1E9]/85 px-3.5 py-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-2 text-[#3E0711]">
              <Users className="h-3.5 w-3.5 text-[#9A702C]" />
              <span className="font-semibold">Patron Gender Mix:</span>
              {genderMix && genderMix.voluntaryTotal > 0 ? (
                <div className="flex flex-wrap items-center gap-2 font-sans text-[11px]">
                  <span className="tabular-price rounded-full bg-white px-2.5 py-0.5 font-semibold text-[#3E0711] border border-[#E6D2AE]">
                    Female: {genderMix.femaleCount}
                  </span>
                  <span className="tabular-price rounded-full bg-white px-2.5 py-0.5 font-semibold text-[#3E0711] border border-[#E6D2AE]">
                    Male: {genderMix.maleCount}
                  </span>
                  {genderMix.otherCount > 0 && (
                    <span className="tabular-price rounded-full bg-white px-2.5 py-0.5 font-semibold text-[#3E0711] border border-[#E6D2AE]">
                      Other: {genderMix.otherCount}
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-[11px] text-[#6E5A5D]">
                  No voluntary selections yet
                </span>
              )}
            </div>
            <p className="mt-1 font-sans text-[10px] text-[#6E5A5D]">
              Only patrons who chose a gender in Profile/Checkout — browser visitors are never auto-detected.
            </p>
          </div>
        </div>

        {interestRows.length === 0 ? (
          <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#DFC498] bg-[#FDF9F5] px-4 py-7 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C9963B]/50 bg-[#F9F1E9] text-[#9A702C]">
              <Eye className="h-5 w-5" />
            </div>
            <p className="mt-2.5 font-serif text-lg font-medium text-[#3E0711]">
              No shopper interest events recorded yet
            </p>
            <p className="mt-1 max-w-md font-sans text-xs text-[#6E5A5D]">
              As shoppers open saree previews, add drapes to bag, or begin checkout, popular and high-hesitation sarees will appear here.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-2.5">
            {interestRows.map((item) => {
              const badgeClasses =
                item.status === 'strong_buyer'
                  ? 'border-[#15803D]/35 bg-[#F0FDF4] text-[#166534]'
                  : item.status === 'high_views_check_price'
                    ? 'border-[#D97706]/45 bg-[#FEF3C7] text-[#92400E]'
                    : 'border-[#DFC498] bg-[#F9F1E9] text-[#5C4D46]';

              return (
                <div
                  key={item.key}
                  className="flex flex-col gap-3 rounded-xl border border-[#E6D2AE]/80 bg-[#FDF9F5] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="h-12 w-10 shrink-0 overflow-hidden rounded-lg border border-[#C9963B]/45 bg-[#F9F1E9]">
                      {item.imageSrc ? (
                        <img
                          src={item.imageSrc}
                          alt={item.sareeTitle}
                          width={40}
                          height={48}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[#9A702C]">
                          <ShoppingBag className="h-4 w-4" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate font-serif text-base font-medium text-[#3E0711]">
                        {item.sareeTitle}
                      </p>
                      <p className="font-sans text-[11px] text-[#6E5A5D]">
                        {item.priceINR ? formatINR(item.priceINR) : 'Handloom Saree'}
                      </p>
                    </div>
                  </div>

                  {/* Views / Bag+Checkout / Orders Counters */}
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <span className="tabular-price rounded-lg border border-[#EFE4DA] bg-white px-2.5 py-1 font-sans text-[11px] font-medium text-[#3E0711]">
                      <strong>{item.viewsCount}</strong> Views
                    </span>
                    <span className="tabular-price rounded-lg border border-[#EFE4DA] bg-white px-2.5 py-1 font-sans text-[11px] font-medium text-[#3E0711]">
                      <strong>{item.bagAndCheckoutCount}</strong> Bag / Checkout
                    </span>
                    <span className="tabular-price rounded-lg border border-[#EFE4DA] bg-white px-2.5 py-1 font-sans text-[11px] font-medium text-[#3E0711]">
                      <strong>{item.ordersBought}</strong> Bought
                    </span>

                    <span
                      className={`inline-flex items-center rounded-full border px-3 py-1 font-sans text-[11px] font-semibold ${badgeClasses}`}
                    >
                      {item.statusLabel}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
      </>
      )}
    </div>
  );
};

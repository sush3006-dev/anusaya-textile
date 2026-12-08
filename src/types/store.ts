export interface SareeSwatch {
  name: string;
  hex: string;
  accentHex: string;
}

export interface GallerySlot {
  id: string;
  label: 'Full Drape' | 'Pallu Detail' | 'Zari Border' | 'Weave Close-up' | '10s Drape Reel';
  image: string;
  imageClass?: string;
  objectPosition?: string;
  isReel?: boolean;
  caption: string;
}

export interface CatalogSaree {
  id: string;
  sku: string;
  name: string;
  subtitle: string;
  weaveType: 'Kanjivaram' | 'Banarasi' | 'Paithani' | 'Organza' | 'Soft Silk' | 'Handloom Cotton';
  categoryTag: 'New Arrivals' | 'Banarasi' | 'Paithani' | 'Kanjivaram' | 'Cotton' | 'Bridal';
  origin: string;
  fabric: string;
  shadeName: string;
  shadeHex: string;
  zariHex: string;
  fallbackGradient: string;
  priceINR: number;
  stockCount: number;
  stockNote: string;
  image: string;
  imageFilterClass?: string;
  swatches: SareeSwatch[];
  description: string;
  specs: {
    length: string;
    blouse: string;
    origin: string;
    weight: string;
    weaveTime: string;
    disclaimer: string;
  };
  fabricCare: string[];
  shippingNotes: string[];
  gallery: GallerySlot[];
}

export interface CuratedRailSaree {
  id: string;
  catalogId: string;
  name: string;
  weaveOrigin: string;
  priceINR: number;
  stockNote: string;
  shadeName: string;
  fabricHex: string;
  fabricDeepHex: string;
  zariHex: string;
  motifStyle: 'temple' | 'jaal' | 'peacock' | 'buti' | 'stripes' | 'checks' | 'floral' | 'border';
  image: string;
  imageFilterClass?: string;
  fallbackGradient: string;
  shortNote: string;
}

export interface WeaveCard {
  id: string;
  title: string;
  origin: string;
  description: string;
  filterCategory: string;
  image: string;
  imageFilterClass?: string;
  fallbackGradient: string;
}

export interface ShadeOption {
  id: string;
  name: string;
  sanskritSub: string;
  hex: string;
  deepHex: string;
  zariHex: string;
  description: string;
  sareeCount: number;
  image: string;
  imageFilterClass?: string;
  linkedCatalogId: string;
}

export interface BridalSareeItem {
  id: string;
  indexLabel: string;
  catalogId: string;
  name: string;
  weave: string;
  origin: string;
  priceINR: number;
  editionNote: string;
  image: string;
  imageFilterClass?: string;
  fallbackGradient: string;
}

export interface DrapeReel {
  id: string;
  catalogId: string;
  title: string;
  weave: string;
  duration: string;
  priceINR: number;
  drapeStyle: string;
  posterImage: string;
  imageFilterClass?: string;
  fallbackGradient: string;
  accentHex: string;
}

export interface LookBreakdownItem {
  id: string;
  role: 'The Saree' | 'Unstitched Blouse Fabric' | 'Stylist Drape Note';
  title: string;
  detail: string;
  priceINR?: number;
  sku?: string;
  catalogId?: string;
}

export interface StyledLook {
  id: string;
  title: string;
  occasion: string;
  regionNote: string;
  image: string;
  imageFilterClass?: string;
  fallbackGradient: string;
  primaryCatalogId: string;
  totalPriceINR: number;
  items: LookBreakdownItem[];
}

export interface CustomerReview {
  id: string;
  name: string;
  city: string;
  weaveTag: string;
  rating: number;
  date: string;
  quote: string;
  image: string;
  imageFilterClass?: string;
  fallbackGradient: string;
  sareeName: string;
}

export interface CartItem {
  id: string;
  catalogId: string;
  name: string;
  sku: string;
  weaveType: string;
  shadeName: string;
  priceINR: number;
  quantity: number;
  image: string;
  imageFilterClass?: string;
  fallbackGradient: string;
  isBlouseAddon?: boolean;
}

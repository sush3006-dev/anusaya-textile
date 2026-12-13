import { BRIDAL_CEREMONY_LOOKS } from '../components/sections/BridalEditSection';
import { catalogSarees } from './mockData';
import {
  TRY_THE_LOOK_MOODS,
  tryTheLookByMood,
  type CuratedMoodLook,
  type MoodSlug,
} from './tryTheLookData';

export interface SearchCatalogItem {
  id: string;
  sku: string;
  title: string;
  subtitle: string;
  occasion: string;
  weave: string;
  colors: string[];
  origin: string;
  priceINR: number;
  image: string;
  fallbackGradient: string;
  isCutout: boolean;
  isNewBridal: boolean;
  badgeText?: string;
  searchCorpus: string;
  target:
    | { type: 'pdp'; catalogId: string }
    | { type: 'try-look'; moodSlug: MoodSlug; lookIndex: number };
}

export interface QuickFilterChip {
  id: string;
  label: string;
  query: string;
}

export const QUICK_SEARCH_CHIPS: QuickFilterChip[] = [
  { id: 'all-bridal', label: 'All Bridal', query: 'Bridal' },
  { id: 'haldi', label: 'Haldi', query: 'Haldi' },
  { id: 'mehendi', label: 'Mehendi', query: 'Mehendi' },
  { id: 'engagement', label: 'Engagement', query: 'Engagement' },
  { id: 'wedding-shalu', label: 'Wedding Shalu', query: 'Wedding Shalu' },
  { id: 'sangeet', label: 'Sangeet', query: 'Sangeet' },
  { id: 'paithani', label: 'Paithani', query: 'Paithani' },
  { id: 'kanjivaram', label: 'Kanjivaram', query: 'Kanjivaram' },
  { id: 'banarasi', label: 'Banarasi', query: 'Banarasi' },
];

const COLOR_SYNONYM_MAP: Array<[RegExp, string[]]> = [
  [/vermilion|kumkum|sindoor|crimson|scarlet/i, ['Red', 'Vermilion', 'Crimson', 'Kumkum', 'Sindoor']],
  [/mustard|turmeric|haldi|haldee|saffron|kesar/i, ['Yellow', 'Mustard', 'Turmeric', 'Haldi', 'Gold']],
  [/emerald|forest|moss|botanical|green|haree|mehendi|mehandi/i, ['Green', 'Emerald']],
  [/blush|rose|gulabi|pink|coral|peach/i, ['Pink', 'Rose Blush', 'Blush', 'Peach', 'Coral']],
  [/champagne|ivory|cream|off-white|off white/i, ['Champagne', 'Ivory', 'Cream']],
  [/sapphire|navy|indigo|royal blue|peacock|teal|slate|blue|neela/i, ['Blue', 'Sapphire', 'Navy', 'Peacock', 'Teal']],
  [/maroon|wine|burgundy|plum|jamuni|purple|violet|magenta|rani/i, ['Maroon', 'Wine', 'Plum', 'Purple', 'Jamuni', 'Rani']],
  [/gold|zari|zardozi|antique gold|kundan|gotapatti|cutdana/i, ['Gold', 'Zari', 'Zardozi']],
  [/charcoal|black|midnight|obsidian/i, ['Charcoal', 'Black', 'Midnight']],
];

function extractColorKeywords(text: string): string[] {
  const found = new Set<string>();
  for (const [pattern, tags] of COLOR_SYNONYM_MAP) {
    if (pattern.test(text)) {
      tags.forEach((tag) => found.add(tag));
    }
  }
  return Array.from(found);
}

const SKU_PREFIX_BY_MOOD: Record<Exclude<MoodSlug, 'gifting-edit'>, string> = {
  'bridal-edit': 'AT-BRD',
  'wedding-edit': 'AT-WED',
  'royal-heritage': 'AT-ROY',
  'festive-mornings': 'AT-FST',
  'reception-party': 'AT-PTY',
  'everyday-grace': 'AT-GRC',
};

const OCCASION_BY_MOOD: Record<Exclude<MoodSlug, 'gifting-edit'>, string> = {
  'bridal-edit': 'Bridal · Wedding Ceremony · Trousseau',
  'wedding-edit': 'Wedding · Bridal · Muhurat',
  'royal-heritage': 'Royal Heritage · Milestone · Reception',
  'festive-mornings': 'Festive · Morning Puja · Temple',
  'reception-party': 'Reception · Party · Evening Cocktail',
  'everyday-grace': 'Everyday Grace · Workwear · Casual Elegance',
};

const ORIGIN_BY_WEAVE = (text: string): string => {
  if (/paithani|yeola|shalu/i.test(text)) return 'Yeola, Maharashtra';
  if (/kanjivaram|kanchipuram|korvai|temple/i.test(text)) return 'Kanchipuram, Tamil Nadu';
  if (/banarasi|katan|kadwa|varanasi|kinkhab/i.test(text)) return 'Varanasi, Uttar Pradesh';
  if (/chanderi/i.test(text)) return 'Chanderi, Madhya Pradesh';
  if (/ilkal/i.test(text)) return 'Ilkal, Karnataka';
  if (/maheshwari/i.test(text)) return 'Maheshwar, Madhya Pradesh';
  if (/organza|cotton|linen/i.test(text)) return 'Phulia & Chanderi Artisans';
  return 'Handwoven Indian Heritage Looms';
};

function buildBridalSearchItems(): SearchCatalogItem[] {
  const bridalMoodLooks = tryTheLookByMood['bridal-edit'] || [];

  return BRIDAL_CEREMONY_LOOKS.map((ceremonyLook, index) => {
    const matchedLook =
      bridalMoodLooks.find((l) => l.lookNumber - 1 === ceremonyLook.lookIndex) ||
      bridalMoodLooks[index];
    const priceINR = matchedLook?.hotspots[0]?.price ?? 48500;
    const sku = `${SKU_PREFIX_BY_MOOD['bridal-edit']}-${String(index + 1).padStart(2, '0')}`;
    const rawText = [
      ceremonyLook.title,
      ceremonyLook.subtitle,
      ceremonyLook.ceremony,
      ceremonyLook.marathiCeremony,
      ceremonyLook.weaveNote,
      ceremonyLook.craftDetail,
      matchedLook?.weaveType ?? '',
      matchedLook?.hotspots[0]?.name ?? '',
      matchedLook?.hotspots[0]?.subtitle ?? '',
    ].join(' ');
    const colors = extractColorKeywords(rawText);

    return {
      id: `search-bridal-${ceremonyLook.id}`,
      sku,
      title: ceremonyLook.title,
      subtitle: `${ceremonyLook.ceremony} · ${ceremonyLook.marathiCeremony}`,
      occasion: `${ceremonyLook.ceremony} · Bridal Trousseau`,
      weave: matchedLook?.weaveType || ceremonyLook.craftDetail,
      colors,
      origin: ORIGIN_BY_WEAVE(rawText),
      priceINR,
      image: ceremonyLook.image,
      fallbackGradient: ceremonyLook.fallbackGradient,
      isCutout: true,
      isNewBridal: true,
      badgeText: 'New · Bridal',
      searchCorpus: [
        sku,
        ceremonyLook.title,
        ceremonyLook.subtitle,
        ceremonyLook.ceremony,
        ceremonyLook.marathiCeremony,
        ceremonyLook.weaveNote,
        ceremonyLook.craftDetail,
        matchedLook?.weaveType ?? '',
        colors.join(' '),
        'bridal bride wedding vadhu trousseau',
      ]
        .join(' ')
        .toLowerCase(),
      target: {
        type: 'try-look',
        moodSlug: 'bridal-edit',
        lookIndex: ceremonyLook.lookIndex,
      },
    };
  });
}

function buildLookCollectionItems(): SearchCatalogItem[] {
  const moodOrder: Array<Exclude<MoodSlug, 'gifting-edit' | 'bridal-edit'>> = [
    'wedding-edit',
    'royal-heritage',
    'festive-mornings',
    'reception-party',
    'everyday-grace',
  ];

  const items: SearchCatalogItem[] = [];

  for (const moodSlug of moodOrder) {
    const looks: CuratedMoodLook[] = tryTheLookByMood[moodSlug] || [];
    const moodMeta = TRY_THE_LOOK_MOODS[moodSlug];

    for (const look of looks) {
      const sareeSpot = look.hotspots[0];
      const sku = `${SKU_PREFIX_BY_MOOD[moodSlug]}-${String(look.lookNumber).padStart(2, '0')}`;
      const rawText = [
        look.title,
        look.weaveType,
        sareeSpot.name,
        sareeSpot.subtitle,
        moodMeta.title,
        moodMeta.subtitle,
        OCCASION_BY_MOOD[moodSlug],
      ].join(' ');
      const colors = extractColorKeywords(rawText);

      items.push({
        id: `search-look-${look.id}`,
        sku,
        title: look.title,
        subtitle: `${look.weaveType} · ${sareeSpot.subtitle}`,
        occasion: `${moodMeta.title} · ${OCCASION_BY_MOOD[moodSlug]}`,
        weave: look.weaveType,
        colors,
        origin: ORIGIN_BY_WEAVE(rawText),
        priceINR: sareeSpot.price,
        image: look.modelImage,
        fallbackGradient: look.fallbackGradient,
        isCutout: true,
        isNewBridal: false,
        searchCorpus: [sku, rawText, colors.join(' ')].join(' ').toLowerCase(),
        target: {
          type: 'try-look',
          moodSlug: look.moodSlug,
          lookIndex: look.lookNumber - 1,
        },
      });
    }
  }

  return items;
}

function buildPdpCatalogItems(): SearchCatalogItem[] {
  return catalogSarees.map((saree) => {
    const rawText = [
      saree.name,
      saree.subtitle,
      saree.weaveType,
      saree.categoryTag,
      saree.origin,
      saree.fabric,
      saree.shadeName,
      saree.description,
    ].join(' ');
    const colors = Array.from(
      new Set([saree.shadeName, ...extractColorKeywords(rawText)])
    );

    return {
      id: `search-pdp-${saree.id}`,
      sku: saree.sku,
      title: saree.name,
      subtitle: `${saree.weaveType} · ${saree.shadeName}`,
      occasion: `${saree.categoryTag} · Heirloom Edition`,
      weave: saree.weaveType,
      colors,
      origin: saree.origin,
      priceINR: saree.priceINR,
      image: saree.image,
      fallbackGradient: saree.fallbackGradient,
      isCutout: false,
      isNewBridal: false,
      searchCorpus: [saree.sku, rawText, colors.join(' ')].join(' ').toLowerCase(),
      target: {
        type: 'pdp',
        catalogId: saree.id,
      },
    };
  });
}

// Unified, deduplicated master catalog merging Bridal Edit, Try the Look / Our Collection, and PDP sarees
const rawCombinedCatalog: SearchCatalogItem[] = [
  ...buildBridalSearchItems(),
  ...buildPdpCatalogItems(),
  ...buildLookCollectionItems(),
];

const seenTitles = new Set<string>();
export const UNIFIED_SEARCH_CATALOG: SearchCatalogItem[] = rawCombinedCatalog.filter(
  (item) => {
    const key = `${item.title.toLowerCase().trim()}::${item.image}`;
    if (seenTitles.has(key)) return false;
    seenTitles.add(key);
    return true;
  }
);

// Curated empty-input highlights showcasing both New Bridal arrivals and iconic PDP classics
export const CURATED_HIGHLIGHTS: SearchCatalogItem[] = [
  ...UNIFIED_SEARCH_CATALOG.filter((i) => i.isNewBridal).slice(0, 4),
  ...UNIFIED_SEARCH_CATALOG.filter((i) => i.target.type === 'pdp').slice(0, 2),
];

const ALIAS_EXPANSIONS: Record<string, string[]> = {
  mehandi: ['mehendi', 'mehndi', 'emerald', 'green'],
  mehendi: ['mehandi', 'mehndi', 'emerald', 'green'],
  mehndi: ['mehendi', 'mehandi', 'emerald', 'green'],
  kanjeevaram: ['kanjivaram', 'kanchipuram', 'korvai', 'temple'],
  kanjivaram: ['kanjeevaram', 'kanchipuram', 'korvai'],
  kanchipuram: ['kanjivaram', 'kanjeevaram'],
  paithni: ['paithani', 'yeola'],
  paithani: ['paithni', 'yeola', 'shalu'],
  yeola: ['paithani', 'shalu', 'maharashtra'],
  banarasi: ['banaras', 'banarsi', 'varanasi', 'katan', 'kadwa', 'brocade'],
  banarsi: ['banarasi', 'banaras', 'varanasi'],
  banaras: ['banarasi', 'varanasi'],
  shaalu: ['shalu', 'paithani', 'bridal', 'muhurat'],
  shalu: ['shaalu', 'paithani', 'bridal', 'muhurat', 'vermilion'],
  haldee: ['haldi', 'turmeric', 'mustard', 'yellow'],
  haldi: ['haldee', 'turmeric', 'mustard', 'yellow', 'gotapatti'],
  sangeeth: ['sangeet', 'sapphire', 'cutdana', 'evening'],
  sangeet: ['sangeeth', 'sapphire', 'evening', 'night'],
  sangit: ['sangeet'],
  roka: ['engagement', 'blush', 'rose', 'champagne'],
  sakharpuda: ['engagement', 'roka'],
  engagement: ['roka', 'sakharpuda', 'champagne', 'blush', 'rose'],
  bridal: ['wedding', 'bride', 'muhurat', 'shalu', 'haldi', 'mehendi', 'sangeet', 'engagement'],
  bride: ['bridal', 'wedding', 'shalu'],
  wedding: ['bridal', 'muhurat', 'shalu', 'lagna'],
  muhurat: ['wedding', 'shalu', 'bridal'],
  zardozi: ['zari', 'embroidery', 'bridal'],
  gotapatti: ['gota', 'haldi', 'zardozi'],
  red: ['vermilion', 'crimson', 'kumkum', 'sindoor', 'scarlet'],
  vermilion: ['red', 'kumkum', 'sindoor', 'shalu'],
  pink: ['blush', 'rose', 'rani', 'peach', 'coral'],
  blush: ['pink', 'rose', 'champagne'],
  yellow: ['mustard', 'turmeric', 'haldi', 'pitambari'],
  green: ['emerald', 'mehendi', 'forest', 'moss', 'teal'],
  blue: ['sapphire', 'navy', 'peacock', 'indigo', 'slate', 'neelambari'],
  purple: ['jamuni', 'plum', 'wine', 'magenta'],
  maroon: ['wine', 'burgundy', 'devayani'],
};

function boundedLevenshtein(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const rows = a.length + 1;
  const cols = b.length + 1;
  const dp: number[] = Array.from({ length: cols }, (_, j) => j);

  for (let i = 1; i < rows; i++) {
    let prevDiag = dp[0];
    dp[0] = i;
    for (let j = 1; j < cols; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prevDiag + cost);
      prevDiag = temp;
    }
  }
  return dp[cols - 1];
}

function parsePriceFilter(rawQuery: string): {
  maxPrice?: number;
  minPrice?: number;
  cleanedText: string;
} {
  let cleaned = rawQuery;
  let maxPrice: number | undefined;
  let minPrice: number | undefined;

  const parseAmount = (numStr: string, hasK: boolean): number => {
    const cleanNum = Number(numStr.replace(/,/g, ''));
    return hasK ? cleanNum * 1000 : cleanNum;
  };

  // Match "under 30000", "below 30k", "less than ₹45,000", "< 35k"
  const underMatch = cleaned.match(
    /(?:under|below|less\s+than|upto|up\s+to|<)\s*₹?\s*(\d[\d,]*)(k)?\b/i
  );
  if (underMatch) {
    maxPrice = parseAmount(underMatch[1], Boolean(underMatch[2]));
    cleaned = cleaned.replace(underMatch[0], ' ');
  }

  // Match "above 30000", "over 40k", "> 25k"
  const overMatch = cleaned.match(
    /(?:above|over|more\s+than|>)\s*₹?\s*(\d[\d,]*)(k)?\b/i
  );
  if (overMatch) {
    minPrice = parseAmount(overMatch[1], Boolean(overMatch[2]));
    cleaned = cleaned.replace(overMatch[0], ' ');
  }

  // Standalone price shorthand like "30k" -> filter up to ceiling + 10%
  if (maxPrice === undefined && minPrice === undefined) {
    const kMatch = cleaned.match(/\b(\d{1,3})k\b/i);
    if (kMatch) {
      maxPrice = Number(kMatch[1]) * 1000;
      cleaned = cleaned.replace(kMatch[0], ' ');
    }
  }

  return { maxPrice, minPrice, cleanedText: cleaned.trim() };
}

function tokenMatchesItem(token: string, corpus: string, words: string[]): number {
  const variants = [token, ...(ALIAS_EXPANSIONS[token] || [])];

  for (let i = 0; i < variants.length; i++) {
    const v = variants[i];
    if (corpus.includes(v)) {
      return i === 0 ? 10 : 7;
    }
  }

  // Typo tolerance for words >= 4 chars (1 typo for 4-6 chars, 2 typos for >= 7 chars)
  if (token.length >= 4) {
    const maxDist = token.length >= 7 ? 2 : 1;
    for (const w of words) {
      if (boundedLevenshtein(token, w) <= maxDist) {
        return 4;
      }
    }
  }

  return 0;
}

export function searchSarees(rawQuery: string): SearchCatalogItem[] {
  const trimmed = rawQuery.trim().toLowerCase();
  if (!trimmed) return CURATED_HIGHLIGHTS;

  const { maxPrice, minPrice, cleanedText } = parsePriceFilter(trimmed);
  const tokens = cleanedText
    .split(/[\s,/·-]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0 && t !== 'and' && t !== 'or' && t !== 'all');

  const scored: Array<{ item: SearchCatalogItem; score: number }> = [];

  for (const item of UNIFIED_SEARCH_CATALOG) {
    if (maxPrice !== undefined && item.priceINR > maxPrice) continue;
    if (minPrice !== undefined && item.priceINR < minPrice) continue;

    if (tokens.length === 0) {
      scored.push({ item, score: item.isNewBridal ? 10 : 5 });
      continue;
    }

    const words = item.searchCorpus.split(/[\s,/·()]+/).filter(Boolean);
    let totalScore = 0;
    let allTokensMatched = true;

    for (const token of tokens) {
      const score = tokenMatchesItem(token, item.searchCorpus, words);
      if (score === 0) {
        allTokensMatched = false;
        break;
      }
      totalScore += score;
    }

    if (allTokensMatched) {
      if (item.title.toLowerCase().includes(cleanedText)) {
        totalScore += 8;
      }
      if (item.isNewBridal) {
        totalScore += 3;
      }
      scored.push({ item, score: totalScore });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title))
    .map((entry) => entry.item);
}

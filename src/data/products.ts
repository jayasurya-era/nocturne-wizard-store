export type ArtifactId =
  | 'elder-wand'
  | 'golden-snitch'
  | 'time-turner'
  | 'felix-felicis'
  | 'midnight-grimoire';

export type ProductId =
  | ArtifactId
  | 'marauders-map'
  | 'emerald-scarf'
  | 'crimson-scarf'
  | 'invisibility-cloak'
  | 'wizard-chess'
  | 'floating-candles'
  | 'wax-seal-kit'
  | 'racing-broom'
  | 'potion-cauldron'
  | 'midnight-ticket'
  | 'sorting-hat-bust';

export type ProductCategory =
  | 'All'
  | 'Wands'
  | 'Potions'
  | 'Relics'
  | 'Spellbooks'
  | 'Apparel'
  | 'Decor'
  | 'Gifts';

export type CurrencyCode = 'GAL' | 'USD' | 'INR';
export type SortOption = 'featured' | 'price-asc' | 'rating-desc';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface StoreProduct {
  id: ProductId;
  name: string;
  shortName: string;
  category: Exclude<ProductCategory, 'All'>;
  lore: string;
  edition: string;
  priceGalleons: number;
  priceUsd: number;
  priceInr: number;
  rating: number;
  reviewCount: number;
  accentColor: string;
  haloColor: string;
  featuredInHero: boolean;
  winterEdit?: boolean;
  heroIndex?: number;
  specs: ProductSpec[];
  /** Custom procedural SVG artwork used on catalog cards, quick-view, and Trunk thumbnails */
  artworkSvg: string;
  /** Compact SVG icon for Trunk drawer thumbnail */
  iconSvg: string;
}

export interface CollectorReview {
  id: string;
  name: string;
  location: string;
  rating: number;
  productName: string;
  quote: string;
  tag: string;
}

export const CATEGORIES: ProductCategory[] = [
  'All',
  'Wands',
  'Potions',
  'Relics',
  'Spellbooks',
  'Apparel',
  'Decor',
  'Gifts',
];

export const BRAND_CONFIG = {
  storeName: 'NOCTURNE',
  storeTagline: 'Wizarding Artifacts',
  demoLabel: 'Interactive Concept Demo · Not for real sale',
  demoShortLabel: 'Concept Demo · Not for sale',
  introEyebrow: 'NOCTURNE · DIAGON ATELIER',
  introHeadline: 'Forget boring online stores.',
  introSubline: 'Enter Nocturne — a candlelit 3D apothecary built in pure WebGL.',
  introCta: 'Enter the Shop',
  scrollCueText: 'Scroll to Explore the Full Atelier',
  marqueeItems: [
    'Free Owl Post Worldwide',
    'Hand-Crafted Curios',
    'Insured Gringotts Vault Packaging',
    '100% Pure WebGL 3D Showcase',
    'Interactive Concept Demo · Not for real sale',
  ],
  creatorHandle: '@jayasurya.era',
  creatorName: 'Jayasurya',
  creatorRole: 'Web Developer & AI Tools',
  creatorPillText: 'Crafted by @jayasurya.era ↗',
  portfolioUrl: 'https://jayasurya-era.pages.dev',
  whatsappNumber: '+91 9042489937',
  whatsappUrl:
    'https://wa.me/919042489937?text=Hi%20Jayasurya!%20I%20saw%20the%20NOCTURNE%203D%20store%20demo%20and%20want%20to%20build%20an%20interactive%203D%20store%20for%20my%20brand.',
  owlPostTitle: 'Owl Post Dispatched!\u00A0✨',
  owlPostSubtitle: '(Interactive Concept Demo)',
  owlPostNote:
    'No galleons were charged and no actual owls were harmed. Your selection was simulated inside this real-time 3D concept store.',
  buildWithMeCta: 'Build With Me',
  buildWithMeBannerTitle: 'Want a cinematic 3D store like this for your brand?',
  buildWithMeBannerSub:
    'I craft ultra-fast WebGL & luxury D2C storefronts that turn scrolls into enquiries — custom built for mobile, Instagram Reels, and high-ticket conversion.',
} as const;

function makeCardSvg(bgTint: string, inner: string): string {
  return `<svg viewBox="0 0 240 200" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="g-${bgTint.replace('#', '')}" cx="50%" cy="46%" r="54%">
        <stop offset="0%" stop-color="${bgTint}" stop-opacity="0.28"/>
        <stop offset="55%" stop-color="${bgTint}" stop-opacity="0.06"/>
        <stop offset="100%" stop-color="#0B1210" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="240" height="200" fill="url(#g-${bgTint.replace('#', '')})"/>
    <ellipse cx="120" cy="158" rx="54" ry="8" fill="#000" fill-opacity="0.45"/>
    <ellipse cx="120" cy="156" rx="38" ry="3.5" stroke="#D9A441" stroke-opacity="0.32" stroke-width="1"/>
    ${inner}
  </svg>`;
}

export const PRODUCTS: StoreProduct[] = [
  {
    id: 'elder-wand',
    name: 'The Elder Wand',
    shortName: 'Elder Wand',
    category: 'Wands',
    lore: 'Fifteen inches of ancient elderwood with a luminous amber core that answers only to quiet mastery.',
    edition: 'Archival Study · 01 / 05',
    priceGalleons: 148,
    priceUsd: 920,
    priceInr: 76500,
    rating: 5.0,
    reviewCount: 412,
    accentColor: '#FFB84D',
    haloColor: '#FF9E2C',
    featuredInHero: true,
    heroIndex: 0,
    specs: [
      { label: 'Wood', value: 'Turned Dark Elder' },
      { label: 'Length', value: '15 in · 38.1 cm' },
      { label: 'Core', value: 'Amber Resonance' },
    ],
    artworkSvg: makeCardSvg(
      '#FFB84D',
      `<line x1="62" y1="142" x2="174" y2="48" stroke="#4D3524" stroke-width="9" stroke-linecap="round"/>
       <line x1="62" y1="142" x2="174" y2="48" stroke="#D9A441" stroke-width="2" stroke-linecap="round" stroke-dasharray="6 18" stroke-opacity="0.7"/>
       <circle cx="82" cy="125" r="7" fill="#322218" stroke="#D9A441" stroke-width="1.2"/>
       <circle cx="109" cy="102" r="6" fill="#322218" stroke="#D9A441" stroke-width="1.2"/>
       <circle cx="136" cy="80" r="5" fill="#322218" stroke="#D9A441" stroke-width="1.1"/>
       <circle cx="177" cy="46" r="18" fill="#FFB84D" fill-opacity="0.22"/>
       <circle cx="177" cy="46" r="7" fill="#FFE6A8"/>`,
    ),
    iconSvg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <line x1="10" y1="38" x2="36" y2="12" stroke="#D9A441" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="15" cy="33" r="2.2" fill="#2A2018" stroke="#D9A441" stroke-width="1.2"/>
      <circle cx="22" cy="26" r="1.9" fill="#2A2018" stroke="#D9A441" stroke-width="1.1"/>
      <circle cx="37.5" cy="10.5" r="3.2" fill="#FFB84D"/>
    </svg>`,
  },
  {
    id: 'golden-snitch',
    name: 'Golden Snitch',
    shortName: 'Snitch',
    category: 'Relics',
    lore: 'Brushed 24k-toned alloy sphere with engraved flight grooves and feather-light gossamer wings.',
    edition: 'Archival Study · 02 / 05',
    priceGalleons: 210,
    priceUsd: 1290,
    priceInr: 108000,
    rating: 4.9,
    reviewCount: 289,
    accentColor: '#F5C451',
    haloColor: '#E8B238',
    featuredInHero: true,
    heroIndex: 1,
    specs: [
      { label: 'Shell', value: 'Brushed Brass Gold' },
      { label: 'Wings', value: 'Articulated Filigree' },
      { label: 'Finish', value: 'Hand-Etched Grooves' },
    ],
    artworkSvg: makeCardSvg(
      '#F5C451',
      `<path d="M96 96C68 62 34 52 24 68C32 86 64 98 94 102" fill="#F5EBD6" fill-opacity="0.18" stroke="#F5EBD6" stroke-width="1.4" stroke-opacity="0.8"/>
       <path d="M144 96C172 62 206 52 216 68C208 86 176 98 146 102" fill="#F5EBD6" fill-opacity="0.18" stroke="#F5EBD6" stroke-width="1.4" stroke-opacity="0.8"/>
       <circle cx="120" cy="100" r="28" fill="#D9A441" stroke="#FFF0BE" stroke-width="1.4" stroke-opacity="0.65"/>
       <ellipse cx="120" cy="100" rx="27" ry="8" stroke="#24190C" stroke-width="1.2" stroke-opacity="0.55"/>
       <circle cx="110" cy="89" r="6" fill="#FFF3C8" fill-opacity="0.45"/>`,
    ),
    iconSvg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 24C13 18 7 15 4 19C6 22 11 25 17 26" stroke="#F5EBD6" stroke-width="1.4" stroke-opacity="0.85" fill="#FFB84D" fill-opacity="0.16"/>
      <path d="M30 24C35 18 41 15 44 19C42 22 37 25 31 26" stroke="#F5EBD6" stroke-width="1.4" stroke-opacity="0.85" fill="#FFB84D" fill-opacity="0.16"/>
      <circle cx="24" cy="25" r="7.5" fill="#D9A441"/>
    </svg>`,
  },
  {
    id: 'time-turner',
    name: 'Time-Turner',
    shortName: 'Time-Turner',
    category: 'Relics',
    lore: 'Concentric counter-rotating brass gimbals framing a radiant hourglass of suspended golden sand.',
    edition: 'Archival Study · 03 / 05',
    priceGalleons: 265,
    priceUsd: 1640,
    priceInr: 136500,
    rating: 5.0,
    reviewCount: 356,
    accentColor: '#FFD07A',
    haloColor: '#D9A441',
    featuredInHero: true,
    winterEdit: true,
    heroIndex: 2,
    specs: [
      { label: 'Gimbals', value: 'Dual-Axis Brass' },
      { label: 'Chamber', value: 'Blown Borosilicate' },
      { label: 'Sand', value: 'Luminous Quartz Dust' },
    ],
    artworkSvg: makeCardSvg(
      '#FFD07A',
      `<circle cx="120" cy="96" r="52" stroke="#D9A441" stroke-width="5"/>
       <ellipse cx="120" cy="96" rx="34" ry="49" stroke="#FFB84D" stroke-width="2.5" transform="rotate(24 120 96)"/>
       <ellipse cx="120" cy="96" rx="22" ry="44" stroke="#F5EBD6" stroke-opacity="0.55" stroke-width="1.4" transform="rotate(-18 120 96)"/>
       <path d="M104 68H136L120 96L136 124H104L120 96L104 68Z" fill="#FFB84D" fill-opacity="0.28" stroke="#FFE9B5" stroke-width="1.6"/>
       <circle cx="120" cy="116" r="4.5" fill="#FFE6A3"/>`,
    ),
    iconSvg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="24" r="14" stroke="#D9A441" stroke-width="1.8"/>
      <ellipse cx="24" cy="24" rx="10" ry="13.5" stroke="#FFB84D" stroke-width="1.2" transform="rotate(28 24 24)"/>
      <path d="M19.5 16H28.5L24 23.5L28.5 32H19.5L24 23.5L19.5 16Z" fill="#FFB84D" fill-opacity="0.32" stroke="#F5EBD6" stroke-width="1.1"/>
    </svg>`,
  },
  {
    id: 'felix-felicis',
    name: 'Felix Felicis',
    shortName: 'Felix Felicis',
    category: 'Potions',
    lore: 'A teardrop apothecary vial sealed in dark cork, swirling with molten gold liquid luck.',
    edition: 'Archival Study · 04 / 05',
    priceGalleons: 84,
    priceUsd: 520,
    priceInr: 43200,
    rating: 4.9,
    reviewCount: 524,
    accentColor: '#FFC857',
    haloColor: '#FFAA2B',
    featuredInHero: true,
    winterEdit: true,
    heroIndex: 3,
    specs: [
      { label: 'Vessel', value: 'Clear Teardrop Glass' },
      { label: 'Stopper', value: 'Aged Natural Cork' },
      { label: 'Contents', value: 'Molten-Gold Elixir' },
    ],
    artworkSvg: makeCardSvg(
      '#FFC857',
      `<rect x="108" y="34" width="24" height="16" rx="4" fill="#8C6239" stroke="#D9A441" stroke-width="1.2"/>
       <path d="M108 50H132V70C152 84 162 108 156 128C150 144 136 152 120 152C104 152 90 144 84 128C78 108 88 84 108 70V50Z" stroke="#F5EBD6" stroke-opacity="0.78" stroke-width="2" fill="#F5EBD6" fill-opacity="0.06"/>
       <path d="M89 114C100 105 112 109 122 104C134 99 144 106 151 114C152 135 138 148 120 148C102 148 88 135 89 114Z" fill="#FFB84D" fill-opacity="0.9"/>
       <ellipse cx="105" cy="118" rx="4" ry="12" fill="#FFF6D6" fill-opacity="0.35"/>`,
    ),
    iconSvg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="20.5" y="7" width="7" height="5" rx="1.2" fill="#8C6239"/>
      <path d="M21 12H27V17C32 20 35 26 34 32C33 37 29 40 24 40C19 40 15 37 14 32C13 26 16 20 21 17V12Z" stroke="#F5EBD6" stroke-width="1.2"/>
      <path d="M16 29C18 27 21 28 24 27C27 26 30 27 32 29C32.5 34.5 29 38.2 24 38.2C19 38.2 15.5 34.5 16 29Z" fill="#FFB84D"/>
    </svg>`,
  },
  {
    id: 'midnight-grimoire',
    name: 'Midnight Grimoire',
    shortName: 'Grimoire',
    category: 'Spellbooks',
    lore: 'Obsidian leather spellbook bound with ornate brass corners, embossed sigils, and rising embers.',
    edition: 'Archival Study · 05 / 05',
    priceGalleons: 175,
    priceUsd: 1080,
    priceInr: 89900,
    rating: 4.9,
    reviewCount: 198,
    accentColor: '#E8B24A',
    haloColor: '#D48A28',
    featuredInHero: true,
    heroIndex: 4,
    specs: [
      { label: 'Binding', value: 'Charcoal Grain Leather' },
      { label: 'Corners', value: 'Cast Antique Brass' },
      { label: 'Inlay', value: 'Luminous Rune Circle' },
    ],
    artworkSvg: makeCardSvg(
      '#E8B24A',
      `<rect x="74" y="34" width="92" height="122" rx="8" fill="#181310" stroke="#D9A441" stroke-width="2.6"/>
       <line x1="90" y1="34" x2="90" y2="156" stroke="#D9A441" stroke-width="1.4" stroke-opacity="0.6"/>
       <circle cx="126" cy="94" r="26" stroke="#FFB84D" stroke-width="1.8"/>
       <circle cx="126" cy="94" r="18" stroke="#D9A441" stroke-width="1" stroke-dasharray="4 4"/>
       <circle cx="126" cy="94" r="6" fill="#FFB84D"/>
       <rect x="74" y="34" width="16" height="16" rx="2" fill="#D9A441"/>
       <rect x="150" y="34" width="16" height="16" rx="2" fill="#D9A441"/>
       <rect x="150" y="140" width="16" height="16" rx="2" fill="#D9A441"/>`,
    ),
    iconSvg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="12" y="8" width="24" height="32" rx="2.5" fill="#1D1714" stroke="#D9A441" stroke-width="1.6"/>
      <circle cx="26" cy="24" r="6.5" stroke="#FFB84D" stroke-width="1.2"/>
      <circle cx="26" cy="24" r="2.2" fill="#FFB84D"/>
    </svg>`,
  },
  {
    id: 'marauders-map',
    name: "Marauder's Folding Map",
    shortName: 'Folding Map',
    category: 'Spellbooks',
    lore: 'Triple-folded aged cotton parchment etched with invisible corridors and animated footprint ink.',
    edition: 'Vault Parchment Series',
    priceGalleons: 62,
    priceUsd: 385,
    priceInr: 32000,
    rating: 4.8,
    reviewCount: 245,
    accentColor: '#DFB668',
    haloColor: '#C99846',
    featuredInHero: false,
    specs: [
      { label: 'Stock', value: 'Deckle-Edge Cotton' },
      { label: 'Fold', value: 'Tri-Panel Folio' },
      { label: 'Ink', value: 'Warm Sepia Foil' },
    ],
    artworkSvg: makeCardSvg(
      '#DFB668',
      `<path d="M44 58L94 46L146 58L196 46V138L146 150L94 138L44 150V58Z" fill="#2A2218" stroke="#D9A441" stroke-width="2"/>
       <line x1="94" y1="46" x2="94" y2="138" stroke="#D9A441" stroke-opacity="0.4"/>
       <line x1="146" y1="58" x2="146" y2="150" stroke="#D9A441" stroke-opacity="0.4"/>
       <path d="M62 110C82 88 106 118 128 96C146 78 164 88 180 76" stroke="#FFB84D" stroke-width="1.6" stroke-dasharray="4 5"/>
       <circle cx="120" cy="96" r="14" stroke="#F5EBD6" stroke-opacity="0.35" stroke-width="1"/>`,
    ),
    iconSvg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8 12L18 9L30 13L40 10V36L30 39L18 35L8 38V12Z" fill="#2A2218" stroke="#D9A441" stroke-width="1.5"/>
      <path d="M14 27C20 20 28 30 34 21" stroke="#FFB84D" stroke-width="1.3" stroke-dasharray="2 3"/>
    </svg>`,
  },
  {
    id: 'emerald-scarf',
    name: 'Emerald House Velvet Scarf',
    shortName: 'Emerald Scarf',
    category: 'Apparel',
    lore: 'Double-faced brushed emerald silk-velvet bordered with antique silver-gold bullion fringe.',
    edition: 'Yule Ball Winter Edit',
    priceGalleons: 48,
    priceUsd: 295,
    priceInr: 24500,
    rating: 4.9,
    reviewCount: 173,
    accentColor: '#4BA17D',
    haloColor: '#2E7255',
    featuredInHero: false,
    winterEdit: true,
    specs: [
      { label: 'Fabric', value: 'Cashmere-Silk Blend' },
      { label: 'Trim', value: 'Hand-Twisted Gold' },
      { label: 'Season', value: 'Winter Vault' },
    ],
    artworkSvg: makeCardSvg(
      '#4BA17D',
      `<path d="M76 52C76 42 164 42 164 52V78C164 88 76 88 76 78V52Z" fill="#174435" stroke="#D9A441" stroke-width="1.8"/>
       <rect x="86" y="76" width="32" height="72" rx="6" fill="#12362A" stroke="#D9A441" stroke-width="1.5"/>
       <rect x="122" y="76" width="32" height="62" rx="6" fill="#1B4E3C" stroke="#D9A441" stroke-width="1.5"/>
       <line x1="86" y1="130" x2="118" y2="130" stroke="#D9A441" stroke-width="3"/>
       <line x1="122" y1="120" x2="154" y2="120" stroke="#D9A441" stroke-width="3"/>`,
    ),
    iconSvg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="13" y="10" width="22" height="10" rx="4" fill="#174435" stroke="#D9A441" stroke-width="1.3"/>
      <rect x="16" y="19" width="8" height="20" rx="2" fill="#12362A" stroke="#D9A441" stroke-width="1.2"/>
      <rect x="25" y="19" width="8" height="16" rx="2" fill="#1B4E3C" stroke="#D9A441" stroke-width="1.2"/>
    </svg>`,
  },
  {
    id: 'crimson-scarf',
    name: 'Crimson & Gold Winter Scarf',
    shortName: 'Crimson Scarf',
    category: 'Apparel',
    lore: 'Heirloom merino-wool weave in deep burgundy with spun amber stripes for snowy Hogsmeade nights.',
    edition: 'Yule Ball Winter Edit',
    priceGalleons: 48,
    priceUsd: 295,
    priceInr: 24500,
    rating: 4.9,
    reviewCount: 214,
    accentColor: '#C45345',
    haloColor: '#9D3428',
    featuredInHero: false,
    winterEdit: true,
    specs: [
      { label: 'Fabric', value: 'Fine Brushed Merino' },
      { label: 'Stripe', value: 'Spun Amber Gold' },
      { label: 'Length', value: '200 cm · Draped' },
    ],
    artworkSvg: makeCardSvg(
      '#C45345',
      `<path d="M76 52C76 42 164 42 164 52V78C164 88 76 88 76 78V52Z" fill="#5E1F1B" stroke="#D9A441" stroke-width="1.8"/>
       <rect x="86" y="76" width="32" height="72" rx="6" fill="#4A1613" stroke="#D9A441" stroke-width="1.5"/>
       <rect x="122" y="76" width="32" height="62" rx="6" fill="#6F2520" stroke="#D9A441" stroke-width="1.5"/>
       <line x1="86" y1="100" x2="118" y2="100" stroke="#FFB84D" stroke-width="3"/>
       <line x1="86" y1="126" x2="118" y2="126" stroke="#FFB84D" stroke-width="3"/>
       <line x1="122" y1="112" x2="154" y2="112" stroke="#FFB84D" stroke-width="3"/>`,
    ),
    iconSvg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="13" y="10" width="22" height="10" rx="4" fill="#5E1F1B" stroke="#D9A441" stroke-width="1.3"/>
      <rect x="16" y="19" width="8" height="20" rx="2" fill="#4A1613" stroke="#FFB84D" stroke-width="1.2"/>
      <rect x="25" y="19" width="8" height="16" rx="2" fill="#6F2520" stroke="#FFB84D" stroke-width="1.2"/>
    </svg>`,
  },
  {
    id: 'invisibility-cloak',
    name: 'Invisibility Silk Cloak',
    shortName: 'Silk Cloak',
    category: 'Apparel',
    lore: 'Liquid-sheen midnight organza lined with shimmering constellation thread and a brass clasp.',
    edition: 'Midnight Couture',
    priceGalleons: 310,
    priceUsd: 1920,
    priceInr: 159000,
    rating: 5.0,
    reviewCount: 92,
    accentColor: '#9AC4D6',
    haloColor: '#5B8AA1',
    featuredInHero: false,
    specs: [
      { label: 'Drape', value: 'Opalescent Silk' },
      { label: 'Clasp', value: 'Cast Brass Crescent' },
      { label: 'Care', value: 'Vault Garment Bag' },
    ],
    artworkSvg: makeCardSvg(
      '#9AC4D6',
      `<path d="M120 34C98 34 86 58 76 92L58 152C82 146 102 152 120 144C138 152 158 146 182 152L164 92C154 58 142 34 120 34Z" fill="#2A404A" fill-opacity="0.55" stroke="#B7DCEB" stroke-opacity="0.7" stroke-width="1.6"/>
       <circle cx="120" cy="64" r="5" fill="#D9A441"/>
       <path d="M106 86C114 98 126 98 134 86" stroke="#F5EBD6" stroke-opacity="0.35" stroke-width="1.2"/>`,
    ),
    iconSvg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M24 8L10 39C18 36 30 36 38 39L24 8Z" fill="#2A404A" stroke="#B7DCEB" stroke-width="1.3"/>
      <circle cx="24" cy="18" r="2" fill="#D9A441"/>
    </svg>`,
  },
  {
    id: 'wizard-chess',
    name: 'Wizard Chess Collector Set',
    shortName: 'Wizard Chess',
    category: 'Decor',
    lore: 'Hand-weighted obsidian and ivory resin chessmen resting on a brushed-brass inlaid board.',
    edition: 'Grand Hall Edition',
    priceGalleons: 192,
    priceUsd: 1180,
    priceInr: 98500,
    rating: 4.9,
    reviewCount: 164,
    accentColor: '#D9A441',
    haloColor: '#B5842E',
    featuredInHero: false,
    specs: [
      { label: 'Board', value: 'Walnut & Brass Inlay' },
      { label: 'Pieces', value: '32 Weighted Figures' },
      { label: 'Weight', value: '4.6 kg Heirloom' },
    ],
    artworkSvg: makeCardSvg(
      '#D9A441',
      `<path d="M62 140L88 118H152L178 140H62Z" fill="#1C1916" stroke="#D9A441" stroke-width="1.6"/>
       <path d="M104 126H136L131 82H109L104 126Z" fill="#25211D" stroke="#D9A441" stroke-width="1.6"/>
       <circle cx="120" cy="68" r="10" fill="#25211D" stroke="#D9A441" stroke-width="1.6"/>
       <line x1="120" y1="48" x2="120" y2="58" stroke="#FFB84D" stroke-width="2.4"/>
       <line x1="114" y1="53" x2="126" y2="53" stroke="#FFB84D" stroke-width="2.4"/>`,
    ),
    iconSvg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M16 38H32L29 20H19L16 38Z" fill="#25211D" stroke="#D9A441" stroke-width="1.5"/>
      <circle cx="24" cy="14" r="4.5" stroke="#D9A441" stroke-width="1.5"/>
    </svg>`,
  },
  {
    id: 'floating-candles',
    name: 'Floating Brass Candles (Set of 12)',
    shortName: 'Brass Candles',
    category: 'Decor',
    lore: 'Warm-amber LED taper candles encased in antique brass sleeves with invisible filament rigging.',
    edition: 'Great Hall Collection',
    priceGalleons: 56,
    priceUsd: 340,
    priceInr: 28500,
    rating: 4.8,
    reviewCount: 381,
    accentColor: '#FFB84D',
    haloColor: '#E6992E',
    featuredInHero: false,
    winterEdit: true,
    specs: [
      { label: 'Quantity', value: '12 Taper Pillars' },
      { label: 'Glow', value: '2200K Candle Amber' },
      { label: 'Mount', value: 'Micro-Line Included' },
    ],
    artworkSvg: makeCardSvg(
      '#FFB84D',
      `<rect x="78" y="88" width="14" height="52" rx="2" fill="#EAE0C8" stroke="#D9A441" stroke-width="1"/>
       <ellipse cx="85" cy="76" rx="5" ry="10" fill="#FFB84D"/>
       <rect x="113" y="66" width="16" height="70" rx="2" fill="#F5EBD6" stroke="#D9A441" stroke-width="1.2"/>
       <ellipse cx="121" cy="52" rx="6" ry="12" fill="#FFE08C"/>
       <rect x="150" y="96" width="14" height="46" rx="2" fill="#EAE0C8" stroke="#D9A441" stroke-width="1"/>
       <ellipse cx="157" cy="84" rx="5" ry="10" fill="#FFB84D"/>`,
    ),
    iconSvg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="20" y="18" width="8" height="22" rx="1.5" fill="#F5EBD6" stroke="#D9A441" stroke-width="1.2"/>
      <ellipse cx="24" cy="12" rx="3" ry="5.5" fill="#FFB84D"/>
    </svg>`,
  },
  {
    id: 'wax-seal-kit',
    name: 'Enchanted Owl Wax Seal Kit',
    shortName: 'Wax Seal Kit',
    category: 'Gifts',
    lore: 'Turned walnut handle, heavy engraved owl brass stamp, and three sticks of shimmering gold wax.',
    edition: 'Signature Gift Box',
    priceGalleons: 34,
    priceUsd: 210,
    priceInr: 17500,
    rating: 4.9,
    reviewCount: 308,
    accentColor: '#D9A441',
    haloColor: '#B87C22',
    featuredInHero: false,
    winterEdit: true,
    specs: [
      { label: 'Die', value: 'CNC Solid Brass' },
      { label: 'Wax', value: '3 Metallic Sticks' },
      { label: 'Box', value: 'Velvet-Lined Gift' },
    ],
    artworkSvg: makeCardSvg(
      '#D9A441',
      `<circle cx="120" cy="118" r="30" fill="#7D2922" stroke="#D9A441" stroke-width="2"/>
       <circle cx="120" cy="118" r="20" stroke="#FFB84D" stroke-opacity="0.7" stroke-width="1.3"/>
       <path d="M110 118C110 110 130 110 130 118C130 126 120 130 120 130C120 130 110 126 110 118Z" stroke="#FFE4A3" stroke-width="1.3"/>
       <rect x="114" y="42" width="12" height="44" rx="5" fill="#3B291E" stroke="#D9A441" stroke-width="1.4"/>`,
    ),
    iconSvg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="24" r="14" fill="#7D2922" stroke="#D9A441" stroke-width="1.5"/>
      <circle cx="24" cy="24" r="8" stroke="#FFB84D" stroke-width="1.2"/>
    </svg>`,
  },
  {
    id: 'racing-broom',
    name: 'Mini Racing Broom Sculpture',
    shortName: 'Racing Broom',
    category: 'Decor',
    lore: 'Desk-scale mahogany shaft and brushed-brass footrest perched on a sleek black obsidian plinth.',
    edition: 'Collector Desk Piece',
    priceGalleons: 76,
    priceUsd: 470,
    priceInr: 39000,
    rating: 4.8,
    reviewCount: 137,
    accentColor: '#C98C49',
    haloColor: '#9E682E',
    featuredInHero: false,
    specs: [
      { label: 'Shaft', value: 'Lacquered Mahogany' },
      { label: 'Stand', value: 'Beveled Obsidian' },
      { label: 'Scale', value: '1:4 Desk Edition' },
    ],
    artworkSvg: makeCardSvg(
      '#C98C49',
      `<path d="M46 112L152 80" stroke="#6E4728" stroke-width="8" stroke-linecap="round"/>
       <path d="M148 80L198 60C196 76 196 86 202 96L148 80Z" fill="#9A6B36" stroke="#D9A441" stroke-width="1.4"/>
       <rect x="86" y="138" width="68" height="10" rx="3" fill="#181614" stroke="#D9A441" stroke-width="1.2"/>
       <line x1="120" y1="92" x2="120" y2="138" stroke="#D9A441" stroke-width="2"/>`,
    ),
    iconSvg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <line x1="8" y1="30" x2="31" y2="19" stroke="#C98C49" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M29 19L41 13L38 25L29 19Z" fill="#9A6B36" stroke="#D9A441" stroke-width="1.2"/>
    </svg>`,
  },
  {
    id: 'potion-cauldron',
    name: 'Antique Potion Cauldron',
    shortName: 'Cauldron',
    category: 'Potions',
    lore: 'Cast dark pewter tabletop vessel with claw feet, brass bail handle, and warm amber incense diffuser.',
    edition: 'Apothecary Essentials',
    priceGalleons: 68,
    priceUsd: 420,
    priceInr: 34900,
    rating: 4.8,
    reviewCount: 229,
    accentColor: '#E8A543',
    haloColor: '#B8721E',
    featuredInHero: false,
    specs: [
      { label: 'Body', value: 'Matte Cast Pewter' },
      { label: 'Handle', value: 'Aged Brass Arch' },
      { label: 'Use', value: 'Incense / Diffuser' },
    ],
    artworkSvg: makeCardSvg(
      '#E8A543',
      `<ellipse cx="120" cy="82" rx="46" ry="12" fill="#FFB84D" fill-opacity="0.32" stroke="#D9A441" stroke-width="2"/>
       <path d="M74 82C68 124 88 148 120 148C152 148 172 124 166 82" fill="#1C1A19" stroke="#D9A441" stroke-width="2"/>
       <path d="M108 66C106 54 118 50 116 40" stroke="#FFB84D" stroke-opacity="0.55" stroke-width="2" stroke-linecap="round"/>
       <path d="M132 68C136 56 126 50 130 42" stroke="#F5EBD6" stroke-opacity="0.4" stroke-width="1.6" stroke-linecap="round"/>`,
    ),
    iconSvg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="24" cy="18" rx="12" ry="4" fill="#FFB84D" fill-opacity="0.35" stroke="#D9A441" stroke-width="1.4"/>
      <path d="M12 18C11 32 16 38 24 38C32 38 37 32 36 18" fill="#1C1A19" stroke="#D9A441" stroke-width="1.4"/>
    </svg>`,
  },
  {
    id: 'midnight-ticket',
    name: 'Midnight Express Brass Ticket',
    shortName: 'Brass Ticket',
    category: 'Gifts',
    lore: 'Laser-etched solid brass keepsake pass stamped with Platform 9¾ coordinates in a linen sleeve.',
    edition: 'Numbered Keepsake',
    priceGalleons: 28,
    priceUsd: 165,
    priceInr: 13900,
    rating: 4.9,
    reviewCount: 467,
    accentColor: '#F0C05A',
    haloColor: '#CC9429',
    featuredInHero: false,
    winterEdit: true,
    specs: [
      { label: 'Metal', value: 'Solid Etched Brass' },
      { label: 'Finish', value: 'Satin Brushed Gold' },
      { label: 'Sleeve', value: 'Midnight Linen' },
    ],
    artworkSvg: makeCardSvg(
      '#F0C05A',
      `<rect x="48" y="68" width="144" height="64" rx="8" fill="#2A2012" stroke="#F0C05A" stroke-width="2.2"/>
       <rect x="56" y="76" width="128" height="48" rx="5" stroke="#D9A441" stroke-opacity="0.65" stroke-width="1"/>
       <text x="120" y="99" text-anchor="middle" fill="#FFE2A0" font-family="Georgia, serif" font-size="14" letter-spacing="3">PLATFORM 9¾</text>
       <text x="120" y="114" text-anchor="middle" fill="#D9A441" font-family="sans-serif" font-size="8" letter-spacing="2">NOCTURNE EXPRESS</text>`,
    ),
    iconSvg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="7" y="15" width="34" height="18" rx="3" fill="#2A2012" stroke="#F0C05A" stroke-width="1.5"/>
      <line x1="15" y1="24" x2="33" y2="24" stroke="#FFE2A0" stroke-width="1.4"/>
    </svg>`,
  },
  {
    id: 'sorting-hat-bust',
    name: 'Sorting Hat Collector Bust',
    shortName: 'Sorting Hat',
    category: 'Relics',
    lore: 'Sculpted aged-bronze study capturing every fold and furrowed seam atop an inscribed brass base.',
    edition: 'Archival Sculpture',
    priceGalleons: 118,
    priceUsd: 730,
    priceInr: 61000,
    rating: 4.8,
    reviewCount: 152,
    accentColor: '#C9985A',
    haloColor: '#8F6230',
    featuredInHero: false,
    specs: [
      { label: 'Cast', value: 'Cold-Cast Bronze' },
      { label: 'Height', value: '24 cm · Display' },
      { label: 'Base', value: 'Engraved Brass' },
    ],
    artworkSvg: makeCardSvg(
      '#C9985A',
      `<path d="M58 134C82 126 158 126 182 134C172 120 156 116 146 114L138 62C136 52 124 44 106 50C114 60 112 72 98 112C82 116 68 122 58 134Z" fill="#2B1E14" stroke="#D9A441" stroke-width="1.8"/>
       <path d="M98 102C112 96 128 96 142 102" stroke="#D9A441" stroke-opacity="0.65" stroke-width="1.5"/>
       <path d="M102 114C116 120 128 120 138 114" stroke="#FFB84D" stroke-opacity="0.45" stroke-width="1.3"/>`,
    ),
    iconSvg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8 34C18 30 30 30 40 34L32 27L28 10L18 13L15 27L8 34Z" fill="#2B1E14" stroke="#D9A441" stroke-width="1.4"/>
    </svg>`,
  },
];

export const COLLECTOR_REVIEWS: CollectorReview[] = [
  {
    id: 'rev-1',
    name: 'Aarav Menon',
    location: 'Bengaluru, IN',
    rating: 5,
    productName: 'Time-Turner',
    quote: 'First time an e-commerce store actually felt like walking into a luxury boutique. The 3D camera swoop and molten shaders are unreal.',
    tag: 'Verified Collector · Demo',
  },
  {
    id: 'rev-2',
    name: 'Elena Vance',
    location: 'London, UK',
    rating: 5,
    productName: 'Felix Felicis',
    quote: 'Butter-smooth on my phone even inside Instagram’s browser. Zero clutter, warm candlelight mood, and instant checkout flow.',
    tag: 'Verified Collector · Demo',
  },
  {
    id: 'rev-3',
    name: 'Vikram Karthik',
    location: 'Chennai, IN',
    rating: 5,
    productName: 'The Elder Wand',
    quote: 'This is the exact level of presentation high-ticket D2C brands pay lakhs for. Scrolling from the 3D hero straight into the catalog feels seamless.',
    tag: 'Brand Founder · Demo',
  },
  {
    id: 'rev-4',
    name: 'Sophia Alverez',
    location: 'Dubai, UAE',
    rating: 5,
    productName: 'Midnight Grimoire',
    quote: 'Every single detail — the brass hairlines, the rising gold sparks, the Trunk drawer — feels bespoke and effortlessly expensive.',
    tag: 'Verified Collector · Demo',
  },
];

export function formatPrice(
  item: Pick<StoreProduct, 'priceGalleons' | 'priceUsd' | 'priceInr'>,
  currency: CurrencyCode,
): string {
  switch (currency) {
    case 'GAL':
      return `${item.priceGalleons} G`;
    case 'USD':
      return `$${item.priceUsd.toLocaleString('en-US')}`;
    case 'INR':
      return `₹${item.priceInr.toLocaleString('en-IN')}`;
  }
}

export function formatTotals(galleons: number, usd: number, inr: number): {
  galleons: string;
  usd: string;
  inr: string;
} {
  return {
    galleons: `${galleons.toLocaleString('en-US')} G`,
    usd: `$${usd.toLocaleString('en-US')}`,
    inr: `₹${inr.toLocaleString('en-IN')}`,
  };
}

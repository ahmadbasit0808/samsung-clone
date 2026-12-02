import {
  SMARTPHONES_CATALOG,
  OFFER_PRODUCTS,
  GALAXY_A08_VARIANTS,
} from '../data/tier1Data.js';
import { ALL_PRIORITY1_PRODUCTS } from '../data/priority1Data.js';
import {
  S26_SERIES_BUY_DATA,
  S26_ULTRA_BUY_DATA,
} from '../data/s26AndSupportData.js';
import {
  BUDS4_BUY_DATA,
  TAB_S12_BUY_DATA,
  WATCH9_BUY_DATA,
  RICH_PDP_EXTRA,
} from '../data/newPagesData.js';

function normalizeSlug(value = '') {
  return decodeURIComponent(String(value))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const CATEGORY_META_MAP = {
  tvs: { label: 'All TVs', href: '/pk/tvs/all-tvs/' },
  monitors: { label: 'All Monitors', href: '/pk/monitors/all-monitors/' },
  watches: { label: 'All Galaxy Watches', href: '/pk/watches/all-watches/' },
  buds: { label: 'All Galaxy Buds', href: '/pk/audio-sound/all-audio-sound/' },
  tablets: { label: 'All Galaxy Tabs', href: '/pk/tablets/all-tablets/' },
  smartphones: { label: 'Smartphones', href: '/pk/smartphones/all-smartphones/' },
};

export function getCategoryMeta(category = '') {
  return CATEGORY_META_MAP[category] || CATEGORY_META_MAP.smartphones;
}

function applyAdminOverride(product) {
  if (!product) return product;
  try {
    const raw = localStorage.getItem('samsung_pk_admin_store_v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      const ov = parsed?.productOverrides?.[product.sku];
      if (ov) return { ...product, ...ov };
    }
  } catch {
    // ignore storage read error
  }
  return product;
}

function attachProductFlags(item, normSlug = '', normCode = '') {
  if (!item) return item;
  item = applyAdminOverride(item);
  const isGalaxyA08 = Boolean(item.sku?.startsWith('SM-A085'));
  const code = String(normCode || item.sku || '').toUpperCase();
  const s = `${normSlug} ${normalizeSlug(item.slug)} ${normalizeSlug(item.name)}`;

  const isS26Ultra =
    code.startsWith('SM-S948') || s.includes('s26-ultra') || s.includes('s26 ultra');
  const isS26Fe = code.startsWith('SM-S741') || s.includes('s26-fe');
  const isS26Series =
    !isS26Ultra &&
    (code.startsWith('SM-S942') ||
      code.startsWith('SM-S947') ||
      isS26Fe ||
      s.includes('galaxy-s26') ||
      s.includes('s26-plus'));

  const isBuds4 =
    code.startsWith('SM-R640') ||
    code.startsWith('SM-R540') ||
    s.includes('buds4');
  const isTabS12 =
    code.startsWith('SM-X940') ||
    code.startsWith('SM-X840') ||
    s.includes('tab-s12');
  const isWatch9 = code.startsWith('SM-L340') || s.includes('watch9');

  let s26ConfigGroup = null;
  if (isS26Ultra) s26ConfigGroup = 'ultra';
  else if (isS26Series) s26ConfigGroup = 'series';
  else if (isBuds4) s26ConfigGroup = 'buds4';
  else if (isTabS12) s26ConfigGroup = 'tabs12';
  else if (isWatch9) s26ConfigGroup = 'watch9';

  const richKey =
    isS26Ultra ? 'galaxy-s26-ultra' :
    isS26Fe ? 'galaxy-s26-fe' :
    isS26Series ? 'galaxy-s26' :
    (code === 'QA65LS03FAUSMM' || s.includes('ls03f') || s.includes('the-frame')) ? 'the-frame-ls03f' :
    (code === 'SM-X400NZAAMEA' || s.includes('tab-s10-lite')) ? 'galaxy-tab-s10-lite' :
    (code === 'SM-X230NZAAMEA' || s.includes('tab-a11-plus')) ? 'galaxy-tab-a11-plus' :
    (code === 'SM-X133NZAAMEA' || s.includes('tab-a11')) ? 'galaxy-tab-a11' :
    (code === 'SM-X216BZAEMEA' || s.includes('tab-a9-plus')) ? 'galaxy-tab-a9-plus' :
    (code === 'SM-X115NDBAMEA' || s.includes('tab-a9')) ? 'galaxy-tab-a9-lte' :
    isBuds4 ? 'galaxy-buds4-pro' :
    isWatch9 ? 'galaxy-watch9' :
    isTabS12 ? 'galaxy-tab-s12' :
    null;

  const rich = richKey ? RICH_PDP_EXTRA[richKey] : null;

  return {
    ...item,
    isGalaxyA08,
    s26ConfigGroup,
    highlights: rich?.highlights || item.highlights,
    richSpecs: rich?.specs || null,
    richFeatures: rich?.features || null,
    richFaqs: rich?.faqs || null,
  };
}

/**
 * Resolves a product from SMARTPHONES_CATALOG, ALL_PRIORITY1_PRODUCTS, or OFFER_PRODUCTS
 * by route slug and optional ?modelCode query param.
 */
export function resolveProduct(slug = '', modelCode = '') {
  const normSlug = normalizeSlug(slug);
  const normCode = String(modelCode || '').trim().toUpperCase();

  const isA08Requested =
    !normSlug ||
    normSlug.includes('galaxy-a08') ||
    normCode.startsWith('SM-A085');

  if (isA08Requested) {
    const baseA08 = SMARTPHONES_CATALOG[0];
    return {
      ...baseA08,
      category: 'smartphones',
      isGalaxyA08: true,
      s26ConfigGroup: null,
      variants: GALAXY_A08_VARIANTS,
    };
  }

  const combined = [
    ...SMARTPHONES_CATALOG.map((p) => ({ ...p, category: 'smartphones' })),
    ...ALL_PRIORITY1_PRODUCTS,
    ...OFFER_PRODUCTS.map((item) => ({
      ...item,
      series: item.subCategory || item.category || 'Samsung',
      rating: 4.6,
      reviewCount: 18,
      isNew: Boolean(item.badge),
      highlights: [item.colorName, item.storage, 'Samsung Official Warranty'].filter(Boolean),
      colors: [{ name: item.colorName || 'Standard', hex: '#222429' }],
      storageOptions: item.storage ? [item.storage] : ['Standard'],
      learnMoreHref: `/pk/product/${item.slug}`,
      buyHref: `/pk/buy/${item.slug}?modelCode=${item.sku}`,
    })),
  ];

  // 1. Exact SKU match (including any official S26/Ultra Hybris SKU)
  if (normCode) {
    const bySku = combined.find((p) => p.sku.toUpperCase() === normCode);
    if (bySku) {
      return attachProductFlags(bySku, normSlug, normCode);
    }

    const s26Match =
      S26_ULTRA_BUY_DATA.products.find((p) => p.modelCode.toUpperCase() === normCode) ||
      S26_SERIES_BUY_DATA.products.find((p) => p.modelCode.toUpperCase() === normCode) ||
      BUDS4_BUY_DATA.products.find((p) => p.modelCode.toUpperCase() === normCode) ||
      TAB_S12_BUY_DATA.products.find((p) => p.modelCode.toUpperCase() === normCode) ||
      WATCH9_BUY_DATA.products.find((p) => p.modelCode.toUpperCase() === normCode);
    if (s26Match) {
      const baseCatalog = combined.find((c) =>
        s26Match.modelCode.startsWith('SM-S948')
          ? normalizeSlug(c.slug) === 'galaxy-s26-ultra'
          : s26Match.modelCode.startsWith('SM-S947')
          ? normalizeSlug(c.slug) === 'galaxy-s26-plus'
          : s26Match.modelCode.startsWith('SM-S741')
          ? normalizeSlug(c.slug).includes('galaxy-s26-fe')
          : s26Match.modelCode.startsWith('SM-X940')
          ? normalizeSlug(c.slug).includes('galaxy-tab-s12-ultra')
          : s26Match.modelCode.startsWith('SM-L340')
          ? normalizeSlug(c.slug).includes('galaxy-watch9')
          : normalizeSlug(c.slug) === 'galaxy-s26'
      ) || SMARTPHONES_CATALOG[1];
      return attachProductFlags(
        {
          ...baseCatalog,
          category:
            s26Match.modelCode.startsWith('SM-R') ? 'buds' :
            s26Match.modelCode.startsWith('SM-L') ? 'watches' :
            s26Match.modelCode.startsWith('SM-X') ? 'tablets' :
            'smartphones',
          slug: normSlug || s26Match.modelCode.toLowerCase(),
          sku: s26Match.modelCode,
          name: s26Match.deviceName,
          price: s26Match.price,
          inStock: s26Match.inStock,
          img: s26Match.gallery[0] || baseCatalog.img,
        },
        normSlug,
        normCode
      );
    }
  }

  // Buds4 Pro direct slug fallback (featured on Homepage card)
  if (normSlug.includes('buds4')) {
    const firstBuds = BUDS4_BUY_DATA.products[1] || BUDS4_BUY_DATA.products[0];
    return attachProductFlags(
      {
        category: 'buds',
        series: 'Galaxy Buds',
        slug: normSlug,
        sku: firstBuds.modelCode,
        name: firstBuds.deviceName,
        price: firstBuds.price,
        inStock: true,
        rating: 4.8,
        reviewCount: 34,
        description: 'Hi-Fi 2-way speaker audio with Dual Amplifier and Galaxy AI Interpreter.',
        img: firstBuds.gallery[0] || firstBuds.fallbackImg,
        colors: BUDS4_BUY_DATA.colors,
        storageOptions: ['Bluetooth · Hi-Fi Audio'],
        learnMoreHref: `/pk/product/${normSlug}`,
        buyHref: `/pk/buy/${normSlug}`,
      },
      normSlug,
      firstBuds.modelCode
    );
  }

  // 2. Exact slug or learnMoreHref match
  const exactMatch = combined.find(
    (p) =>
      normalizeSlug(p.slug) === normSlug ||
      normalizeSlug(p.sku) === normSlug ||
      (p.learnMoreHref && normalizeSlug(p.learnMoreHref).endsWith(normSlug))
  );
  if (exactMatch) {
    return attachProductFlags(exactMatch, normSlug, normCode);
  }

  // 3. Partial token match
  const partialMatch = combined.find((p) => {
    const candidateName = normalizeSlug(p.name);
    const candidateSlug = normalizeSlug(p.slug);
    return (
      normSlug.includes(candidateName) ||
      candidateSlug.includes(normSlug) ||
      normSlug.includes(candidateSlug)
    );
  });
  if (partialMatch) {
    return attachProductFlags(partialMatch, normSlug, normCode);
  }

  // 4. Fallback to Galaxy A08
  return {
    ...SMARTPHONES_CATALOG[0],
    category: 'smartphones',
    isGalaxyA08: true,
    variants: GALAXY_A08_VARIANTS,
  };
}

/**
 * Generates Buy Configurator options for any catalog product.
 */
export function getProductConfigOptions(product) {
  if (product.isGalaxyA08) {
    return GALAXY_A08_VARIANTS;
  }

  const colors =
    product.colors && product.colors.length > 0
      ? product.colors
      : [{ name: product.colorName || 'Official Finish', hex: '#222429' }];

  const storageList =
    product.storageOptions && product.storageOptions.length > 0
      ? product.storageOptions
      : [product.storage || 'Standard Edition'];

  const isPhoneOrTab = product.category === 'smartphones' || product.category === 'tablets';
  const configs = storageList.map((st, idx) => ({
    id: `opt-${idx}`,
    storage: st,
    memory:
      product.series === 'Galaxy S' || product.series === 'Galaxy Z'
        ? '12GB'
        : isPhoneOrTab
        ? '8GB'
        : 'Official Edition',
    sim: 'Official Warranty',
    price: product.price != null ? product.price + idx * 35000 : null,
  }));

  const highResImg = product.img
    ? product.img
        .replace('$216_216_PNG$', '$684_547_PNG$')
        .replace('$Q90_330_330_F_PNG$', '$684_547_PNG$')
    : '';

  return {
    colors,
    configs,
    galleryImgs: [highResImg, product.img].filter(Boolean),
  };
}

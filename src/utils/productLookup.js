const FALLBACK_PRODUCT = {
  sku: "SM-A085FDBDPKD",
  name: "Galaxy A08",
  series: "Galaxy A",
  category: "smartphones",
  slug: "galaxy-a08-dark-blue-64gb-sm-a085fdbdpkd",
  price: null,
  rating: 4.5,
  reviewCount: 0,
  inStock: true,
  isNew: false,
  popularScore: 80,
  description: "",
  highlights: [],
  colors: [],
  storageOptions: [],
  img: "",
  learnMoreHref:
    "/pk/smartphones/galaxy-a/galaxy-a08-dark-blue-64gb-sm-a085fdbdpkd/",
  buyHref:
    "/pk/smartphones/galaxy-a/galaxy-a08-dark-blue-64gb-sm-a085fdbdpkd/buy/",
};

function normalizeSlug(value = "") {
  return decodeURIComponent(String(value))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getEffectivePrice(product, price = product?.price) {
  if (price == null || !Number.isFinite(Number(price))) return null;
  const basePrice = Number(price);
  const requestedSalePercent = Number(product?.salePercent || 0);
  const salePercent = Number.isFinite(requestedSalePercent)
    ? Math.max(0, Math.min(90, requestedSalePercent))
    : 0;

  return salePercent > 0
    ? Math.round(basePrice * (1 - salePercent / 100))
    : basePrice;
}

const CATEGORY_META_MAP = {
  tvs: { label: "All TVs", href: "/pk/tvs/all-tvs/" },
  monitors: { label: "All Monitors", href: "/pk/monitors/all-monitors/" },
  watches: { label: "All Galaxy Watches", href: "/pk/watches/all-watches/" },
  buds: { label: "All Galaxy Buds", href: "/pk/audio-sound/all-audio-sound/" },
  tablets: { label: "All Galaxy Tabs", href: "/pk/tablets/all-tablets/" },
  smartphones: {
    label: "Smartphones",
    href: "/pk/smartphones/all-smartphones/",
  },
};

export function getCategoryMeta(category = "") {
  return CATEGORY_META_MAP[category] || CATEGORY_META_MAP.smartphones;
}

function attachProductFlags(
  item,
  normSlug = "",
  normCode = "",
  productRichDetails = {},
) {
  if (!item) return item;
  const isGalaxyA08 = Boolean(item.sku?.startsWith("SM-A085"));
  const code = String(normCode || item.sku || "").toUpperCase();
  const s = `${normSlug} ${normalizeSlug(item.slug)} ${normalizeSlug(item.name)}`;

  const isS26Ultra =
    code.startsWith("SM-S948") ||
    s.includes("s26-ultra") ||
    s.includes("s26 ultra");
  const isS26Fe = code.startsWith("SM-S741") || s.includes("s26-fe");
  const isS26Series =
    !isS26Ultra &&
    (code.startsWith("SM-S942") ||
      code.startsWith("SM-S947") ||
      isS26Fe ||
      s.includes("galaxy-s26") ||
      s.includes("s26-plus"));

  const isBuds4 =
    code.startsWith("SM-R640") ||
    code.startsWith("SM-R540") ||
    s.includes("buds4");
  const isTabS12 =
    code.startsWith("SM-X940") ||
    code.startsWith("SM-X840") ||
    s.includes("tab-s12");
  const isWatch9 = code.startsWith("SM-L340") || s.includes("watch9");

  let s26ConfigGroup = null;
  if (isS26Ultra) s26ConfigGroup = "ultra";
  else if (isS26Series) s26ConfigGroup = "series";
  else if (isBuds4) s26ConfigGroup = "buds4";
  else if (isTabS12) s26ConfigGroup = "tabs12";
  else if (isWatch9) s26ConfigGroup = "watch9";

  const richKey = isS26Ultra
    ? "galaxy-s26-ultra"
    : isS26Fe
      ? "galaxy-s26-fe"
      : isS26Series
        ? "galaxy-s26"
        : code === "QA65LS03FAUSMM" ||
            s.includes("ls03f") ||
            s.includes("the-frame")
          ? "the-frame-ls03f"
          : code === "SM-X400NZAAMEA" || s.includes("tab-s10-lite")
            ? "galaxy-tab-s10-lite"
            : code === "SM-X230NZAAMEA" || s.includes("tab-a11-plus")
              ? "galaxy-tab-a11-plus"
              : code === "SM-X133NZAAMEA" || s.includes("tab-a11")
                ? "galaxy-tab-a11"
                : code === "SM-X216BZAEMEA" || s.includes("tab-a9-plus")
                  ? "galaxy-tab-a9-plus"
                  : code === "SM-X115NDBAMEA" || s.includes("tab-a9")
                    ? "galaxy-tab-a9-lte"
                    : isBuds4
                      ? "galaxy-buds4-pro"
                      : isWatch9
                        ? "galaxy-watch9"
                        : isTabS12
                          ? "galaxy-tab-s12"
                          : null;

  const rich = richKey ? productRichDetails?.[richKey] : null;

  return {
    ...item,
    isGalaxyA08,
    s26ConfigGroup,
    highlights: rich?.highlights || item.highlights || [],
    richSpecs: rich?.specs || null,
    richFeatures: rich?.features || null,
    richFaqs: rich?.faqs || null,
  };
}

/**
 * Resolves a product 100% from the live Supabase DB catalog,
 * configurators, and rich details.
 */
export function resolveProduct(
  slug = "",
  modelCode = "",
  dbCatalog = [],
  productConfigurators = {},
  productRichDetails = {},
) {
  const normSlug = normalizeSlug(slug);
  const normCode = String(modelCode || "")
    .trim()
    .toUpperCase();
  const combined = Array.isArray(dbCatalog) ? dbCatalog : [];

  const isA08Requested =
    !normSlug ||
    normSlug.includes("galaxy-a08") ||
    normCode.startsWith("SM-A085");

  if (isA08Requested) {
    const baseA08 =
      combined.find((p) => p.sku?.startsWith("SM-A085")) || FALLBACK_PRODUCT;
    return {
      ...baseA08,
      category: "smartphones",
      isGalaxyA08: true,
      s26ConfigGroup: null,
      variants: productConfigurators?.["galaxy-a08"] || null,
    };
  }

  // 1. Exact SKU match in DB catalog or DB configurator variants
  if (normCode) {
    const bySku = combined.find((p) => p.sku?.toUpperCase() === normCode);
    if (bySku) {
      return attachProductFlags(bySku, normSlug, normCode, productRichDetails);
    }

    const cfgGroups = ["ultra", "series", "buds4", "tabs12", "watch9"];
    let cfgMatch = null;
    for (const g of cfgGroups) {
      const list = productConfigurators?.[g]?.products || [];
      const found = list.find((p) => p.modelCode?.toUpperCase() === normCode);
      if (found) {
        cfgMatch = found;
        break;
      }
    }

    if (cfgMatch) {
      const baseCatalog =
        combined.find((c) =>
          cfgMatch.modelCode.startsWith("SM-S948")
            ? normalizeSlug(c.slug) === "galaxy-s26-ultra"
            : cfgMatch.modelCode.startsWith("SM-S947")
              ? normalizeSlug(c.slug) === "galaxy-s26-plus"
              : cfgMatch.modelCode.startsWith("SM-S741")
                ? normalizeSlug(c.slug).includes("galaxy-s26-fe")
                : cfgMatch.modelCode.startsWith("SM-X940")
                  ? normalizeSlug(c.slug).includes("galaxy-tab-s12-ultra")
                  : cfgMatch.modelCode.startsWith("SM-L340")
                    ? normalizeSlug(c.slug).includes("galaxy-watch9")
                    : normalizeSlug(c.slug) === "galaxy-s26",
        ) || FALLBACK_PRODUCT;
      return attachProductFlags(
        {
          ...baseCatalog,
          category: cfgMatch.modelCode.startsWith("SM-R")
            ? "buds"
            : cfgMatch.modelCode.startsWith("SM-L")
              ? "watches"
              : cfgMatch.modelCode.startsWith("SM-X")
                ? "tablets"
                : "smartphones",
          slug: normSlug || cfgMatch.modelCode.toLowerCase(),
          sku: cfgMatch.modelCode,
          name: cfgMatch.deviceName,
          price: cfgMatch.price,
          inStock: cfgMatch.inStock,
          img: cfgMatch.gallery?.[0] || baseCatalog.img,
        },
        normSlug,
        normCode,
        productRichDetails,
      );
    }
  }

  // 2. Exact slug or learnMoreHref match
  const exactMatch = combined.find(
    (p) =>
      normalizeSlug(p.slug) === normSlug ||
      normalizeSlug(p.sku) === normSlug ||
      (p.learnMoreHref && normalizeSlug(p.learnMoreHref).endsWith(normSlug)),
  );
  if (exactMatch) {
    return attachProductFlags(
      exactMatch,
      normSlug,
      normCode,
      productRichDetails,
    );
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
    return attachProductFlags(
      partialMatch,
      normSlug,
      normCode,
      productRichDetails,
    );
  }

  // 4. Fallback to first DB product
  const fallback = combined[0] || FALLBACK_PRODUCT;
  return {
    ...fallback,
    category: fallback.category || "smartphones",
    isGalaxyA08: Boolean(fallback.sku?.startsWith("SM-A085")),
    variants: productConfigurators?.["galaxy-a08"] || null,
  };
}

/**
 * Generates Buy Configurator options for any DB catalog product.
 */
export function getProductConfigOptions(product, productConfigurators = {}) {
  if (product.isGalaxyA08 && productConfigurators?.["galaxy-a08"]) {
    return productConfigurators["galaxy-a08"];
  }

  const colors =
    product.colors && product.colors.length > 0
      ? product.colors
      : [{ name: product.colorName || "Official Finish", hex: "#222429" }];

  const storageList =
    product.storageOptions && product.storageOptions.length > 0
      ? product.storageOptions
      : [product.storage || "Standard Edition"];

  const isPhoneOrTab =
    product.category === "smartphones" || product.category === "tablets";
  const configs = storageList.map((st, idx) => ({
    id: `opt-${idx}`,
    storage: st,
    memory:
      product.series === "Galaxy S" || product.series === "Galaxy Z"
        ? "12GB"
        : isPhoneOrTab
          ? "8GB"
          : "Official Edition",
    sim: "Official Warranty",
    price: product.price != null ? product.price + idx * 35000 : null,
  }));

  const highResImg = product.img
    ? product.img
        .replace("$216_216_PNG$", "$684_547_PNG$")
        .replace("$Q90_330_330_F_PNG$", "$684_547_PNG$")
    : "";

  return {
    colors,
    configs,
    galleryImgs: [highResImg, product.img].filter(Boolean),
  };
}

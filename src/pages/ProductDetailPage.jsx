import React, { useState, useMemo } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import SmartLink from "../components/SmartLink";
import StoreLocatorModal from "../components/StoreLocatorModal";
import {
  resolveProduct,
  getProductConfigOptions,
  getCategoryMeta,
  getEffectivePrice,
} from "../utils/productLookup";
import { useCart, formatPKR } from "../context/CartContext";
import { useAdmin } from "../context/AdminContext";
import { StarIcon, OpenDownIcon } from "../components/Icons";

const SECTION_TABS = [
  { id: "features", label: "Features" },
  { id: "compare", label: "Compare" },
  { id: "spec", label: "Spec" },
  { id: "review", label: "Review" },
];

export default function ProductDetailPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const modelCode = searchParams.get("modelCode") || "";
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { catalog, productConfigurators, productRichDetails } = useAdmin();

  const product = useMemo(
    () =>
      resolveProduct(
        slug,
        modelCode,
        catalog,
        productConfigurators,
        productRichDetails,
      ),
    [slug, modelCode, catalog, productConfigurators, productRichDetails],
  );
  const options = useMemo(
    () => getProductConfigOptions(product, productConfigurators),
    [product, productConfigurators],
  );

  const a08Rich = productRichDetails?.["galaxy-a08"] || {};
  const a08Features = a08Rich.features || [];
  const a08EcosystemBanners = a08Rich.ecosystemBanners || [];
  const a08Faqs = a08Rich.faqs || [];
  const a08Specs = a08Rich.specs || [];
  const s26Faqs = productRichDetails?.["s26-faqs"]?.items || [];
  const s26UltraFaqs = productRichDetails?.["s26-ultra-faqs"]?.items || [];

  const [activeAnchor, setActiveAnchor] = useState("features");
  const [selectedColor, setSelectedColor] = useState(0);
  const [storeLocatorOpen, setStoreLocatorOpen] = useState(false);
  const [openFaqIndices, setOpenFaqIndices] = useState([0]);
  const [openSpecCategories, setOpenSpecCategories] = useState([
    "Overview",
    "Display",
    "Display & Design",
    "Display & Art Mode",
    "Performance & Cooling",
    "Camera & Battery",
    "Audio & AI",
    "Design & Health",
    "Display & Performance",
    "Camera",
    "Battery",
  ]);

  const isA08 = product.isGalaxyA08;
  const buyRoute = isA08
    ? "/pk/smartphones/galaxy-a/galaxy-a08-dark-blue-64gb-sm-a085fdbdpkd/buy/"
    : `/pk/buy/${product.slug}?modelCode=${product.sku}`;

  const compareModels = useMemo(() => {
    const pool = catalog || [];
    const sameCategory = pool.filter(
      (p) => p.sku !== product.sku && p.category === product.category,
    );
    const others = (
      sameCategory.length > 0
        ? sameCategory
        : pool.filter((p) => p.sku !== product.sku)
    ).slice(0, 2);
    return [product, ...others];
  }, [product, catalog]);

  const categoryMeta = getCategoryMeta(product.category);
  const effectivePrice = getEffectivePrice(product);

  const scrollToSection = (sectionId) => {
    setActiveAnchor(sectionId);
    const el = document.getElementById(`pdp-${sectionId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const toggleFaq = (idx) => {
    setOpenFaqIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx],
    );
  };

  const toggleSpecCategory = (title) => {
    setOpenSpecCategories((prev) =>
      prev.includes(title) ? prev.filter((t) => t !== title) : [...prev, title],
    );
  };

  const specsList = useMemo(() => {
    if (isA08 && a08Specs.length > 0) return a08Specs;
    if (product.richSpecs && product.richSpecs.length > 0)
      return product.richSpecs;
    return [
      {
        title: "Overview",
        rows: [
          { label: "Model", value: product.name },
          { label: "Model Code", value: product.sku },
          { label: "Series", value: product.series || "Galaxy" },
        ],
      },
      {
        title: "Storage & Options",
        rows: [
          {
            label: "Storage",
            value: (product.storageOptions || []).join(", ") || "Standard",
          },
          {
            label: "Available Finishes",
            value:
              (product.colors || []).map((c) => c.name).join(", ") ||
              product.colorName,
          },
        ],
      },
      {
        title: "Highlights",
        rows: (product.highlights || []).map((h, i) => ({
          label: `Key Feature ${i + 1}`,
          value: h,
        })),
      },
    ];
  }, [isA08, product]);

  const allSpecsOpen = openSpecCategories.length === specsList.length;

  const currentColorObj = options.colors[selectedColor] ||
    options.colors[0] || { name: "Standard", hex: "#041e42" };
  const heroGalleryImg = options.galleryImgs[0] || product.img;

  return (
    <main id="content" className="inner-page pdp-page" role="main">
      {/* Breadcrumb */}
      <nav className="pk-breadcrumb" aria-label="Breadcrumb">
        <div className="pk-container">
          <SmartLink href="/">Home</SmartLink>
          <span>/</span>
          <SmartLink href={categoryMeta.href}>{categoryMeta.label}</SmartLink>
          <span>/</span>
          <SmartLink
            href={`${categoryMeta.href}?series=${encodeURIComponent(
              product.series || "",
            )}`}
          >
            {product.series || categoryMeta.label}
          </SmartLink>
          <span>/</span>
          <span className="is-current">{product.name}</span>
        </div>
      </nav>

      {/* Sticky Section Anchor Bar (pdd39-anchor-nav) */}
      <div className="pdp-anchor-bar">
        <div className="pk-container pdp-anchor-bar__inner">
          <div className="pdp-anchor-bar__title">
            <strong>{product.name}</strong>
            <span className="pdp-anchor-bar__sku">{product.sku}</span>
          </div>

          <nav className="pdp-anchor-nav" aria-label="Product sections">
            {SECTION_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`pdp-anchor-nav__link ${activeAnchor === tab.id ? "is-active" : ""}`}
                onClick={() => scrollToSection(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="pdp-anchor-bar__cta">
            <span className="pdp-anchor-bar__price">
              {product.price != null
                ? formatPKR(effectivePrice)
                : "Where to buy"}
            </span>
            {product.price != null ? (
              <button
                type="button"
                className="cta cta--contained cta--blue"
                onClick={() => navigate(buyRoute)}
              >
                Buy now
              </button>
            ) : (
              <button
                type="button"
                className="cta cta--contained cta--blue"
                onClick={() => setStoreLocatorOpen(true)}
              >
                Where to buy
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Product Hero Overview Banner */}
      <section className="pdp-hero">
        <div className="pk-container pdp-hero__grid">
          <div className="pdp-hero__visual">
            {product.isNew && <span className="pdp-badge">NEW</span>}
            <img src={heroGalleryImg} alt={product.name} />
          </div>

          <div className="pdp-hero__info">
            <p className="pdp-hero__series">
              {product.series || "Galaxy Smartphones"}
            </p>
            <h1 className="pdp-hero__title">{product.name}</h1>
            <div className="pdp-hero__rating">
              <span className="pdp-stars">
                <StarIcon className="pdp-star-icon" />
                <strong>{(product.rating || 4.5).toFixed(1)}</strong>
              </span>
              <span className="pdp-review-count">
                ({product.reviewCount || 12} reviews)
              </span>
              <span className="pdp-stock-pill">
                {product.inStock === false ? "Out of stock" : "In stock"}
              </span>
            </div>

            <p className="pdp-hero__desc">{product.description}</p>

            {product.highlights && product.highlights.length > 0 && (
              <ul className="pdp-highlights-list">
                {product.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}

            <div className="pdp-hero__color-row">
              <span className="pdp-label">
                Color: <strong>{currentColorObj.name}</strong>
              </span>
              <div className="pdp-swatch-row">
                {options.colors.map((c, idx) => (
                  <button
                    key={c.name}
                    type="button"
                    aria-label={c.name}
                    title={c.name}
                    className={`pdp-swatch ${selectedColor === idx ? "is-selected" : ""}`}
                    style={{ backgroundColor: c.hex }}
                    onClick={() => setSelectedColor(idx)}
                  />
                ))}
              </div>
            </div>

            <div className="pdp-hero__price-box">
              <div>
                <p className="pdp-hero__price">
                  {product.price != null
                    ? formatPKR(effectivePrice)
                    : "Available at Official Retail"}
                </p>
                <p className="pdp-hero__sub">
                  Incl. GST &middot; Official Samsung Pakistan Warranty
                </p>
              </div>
              <div className="pdp-hero__buttons">
                {product.price != null ? (
                  <>
                    <button
                      type="button"
                      className="cta cta--contained"
                      onClick={() => navigate(buyRoute)}
                    >
                      Buy now
                    </button>
                    <button
                      type="button"
                      className="cta cta--outlined cta--black"
                      disabled={product.inStock === false}
                      onClick={() =>
                        addItem({
                          sku: product.sku,
                          name: product.name,
                          variant: `${currentColorObj.name}, ${
                            (product.storageOptions &&
                              product.storageOptions[0]) ||
                            "Standard"
                          }`,
                          price: effectivePrice,
                          inStock: product.inStock !== false,
                          img: product.img,
                          href: product.learnMoreHref || buyRoute,
                        })
                      }
                    >
                      Add to cart
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="cta cta--contained"
                    onClick={() => setStoreLocatorOpen(true)}
                  >
                    Where to buy
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 1: Features Showcase */}
      <section id="pdp-features" className="pdp-features-section">
        <div className="pk-container">
          <div className="pdp-section-header">
            <h2>Key Features</h2>
            <p>
              {isA08
                ? "Designed for everyday clarity, security, and all-day endurance."
                : `Explore what makes ${product.name} stand out.`}
            </p>
          </div>

          {isA08 ? (
            <div className="pdp-feature-stack">
              {a08Features.map((feat, idx) => (
                <article
                  key={feat.title}
                  className={`pdp-feature-block ${idx % 2 === 1 ? "is-reversed" : ""}`}
                >
                  <div className="pdp-feature-block__text">
                    <h3>{feat.title}</h3>
                    <p>{feat.desc}</p>
                    {feat.note && <small>{feat.note}</small>}
                  </div>
                  <div className="pdp-feature-block__media">
                    <picture>
                      {feat.mobImg && (
                        <source
                          media="(max-width: 767px)"
                          srcSet={feat.mobImg}
                        />
                      )}
                      <img src={feat.img} alt={feat.title} loading="lazy" />
                    </picture>
                  </div>
                </article>
              ))}
            </div>
          ) : product.richFeatures && product.richFeatures.length > 0 ? (
            <div className="pdp-dynamic-highlights-grid">
              {product.richFeatures.map((feat, idx) => (
                <div key={feat.title} className="pdp-dynamic-highlight-card">
                  <span className="pdp-dynamic-highlight-card__num">
                    0{idx + 1}
                  </span>
                  <h3>{feat.title}</h3>
                  <p>{feat.desc}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="pdp-dynamic-highlights-grid">
              {(product.highlights || []).map((hl, idx) => (
                <div key={hl} className="pdp-dynamic-highlight-card">
                  <span className="pdp-dynamic-highlight-card__num">
                    0{idx + 1}
                  </span>
                  <h3>{hl}</h3>
                  <p>
                    Engineered into {product.name} ({product.sku}) for smooth
                    everyday performance and reliability across Pakistan.
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section 2: Compare & Ecosystem Upgrade Banners */}
      <section id="pdp-compare" className="pdp-compare-section">
        <div className="pk-container">
          <div className="pdp-section-header">
            <h2>Compare Galaxy Models</h2>
            <p>See how {product.name} compares side-by-side.</p>
          </div>

          <div className="pdp-compare-table-wrap">
            <table className="pdp-compare-table">
              <thead>
                <tr>
                  <th>Feature</th>
                  {compareModels.map((m) => (
                    <th key={m.sku}>
                      <div className="pdp-compare-th">
                        <img src={m.img} alt={m.name} />
                        <span>{m.name}</span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Price</td>
                  {compareModels.map((m) => (
                    <td key={m.sku}>
                      <strong>
                        {m.price != null
                          ? formatPKR(getEffectivePrice(m))
                          : "Where to buy"}
                      </strong>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td>Series</td>
                  {compareModels.map((m) => (
                    <td key={m.sku}>{m.series || "Galaxy"}</td>
                  ))}
                </tr>
                <tr>
                  <td>Rating</td>
                  {compareModels.map((m) => (
                    <td key={m.sku}>
                      {(m.rating || 4.5).toFixed(1)} ★ ({m.reviewCount || 12})
                    </td>
                  ))}
                </tr>
                <tr>
                  <td>Key Highlights</td>
                  {compareModels.map((m) => (
                    <td key={m.sku}>{(m.highlights || []).join(" • ")}</td>
                  ))}
                </tr>
                <tr>
                  <td>Action</td>
                  {compareModels.map((m) => (
                    <td key={m.sku}>
                      <SmartLink
                        href={m.price != null ? m.buyHref : m.learnMoreHref}
                        className="cta cta--contained cta--sm"
                      >
                        {m.price != null ? "Buy now" : "View details"}
                      </SmartLink>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          {/* Ecosystem Pairings (Galaxy Fit3, Galaxy Buds Core) */}
          <div className="pdp-ecosystem-grid">
            {a08EcosystemBanners.map((banner) => (
              <div key={banner.title} className="pdp-ecosystem-card">
                <img src={banner.img} alt={banner.title} loading="lazy" />
                <div className="pdp-ecosystem-card__overlay">
                  <h3>{banner.title}</h3>
                  <SmartLink
                    href={banner.href}
                    className="cta cta--contained cta--white"
                  >
                    Learn more
                  </SmartLink>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Frequently Asked Questions */}
      <section className="pdp-faq-section">
        <div className="pk-container">
          <h2 className="pdp-faq-section__title">Frequently Asked Questions</h2>
          <div className="pdp-faq-list">
            {(product.richFaqs && product.richFaqs.length > 0
              ? product.richFaqs
              : product.s26ConfigGroup === "ultra"
                ? s26UltraFaqs
                : product.s26ConfigGroup === "series"
                  ? s26Faqs
                  : a08Faqs
            ).map((faq, idx) => {
              const isOpen = openFaqIndices.includes(idx);
              return (
                <div
                  key={faq.q}
                  className={`pdp-faq-item ${isOpen ? "is-open" : ""}`}
                >
                  <button
                    type="button"
                    className="pdp-faq-item__q"
                    aria-expanded={isOpen}
                    onClick={() => toggleFaq(idx)}
                  >
                    <span>{faq.q}</span>
                    <OpenDownIcon className="pdp-chevron" />
                  </button>
                  {isOpen && <div className="pdp-faq-item__a">{faq.a}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 4: Full Specifications Accordion */}
      <section id="pdp-spec" className="pdp-spec-section">
        <div className="pk-container">
          <div className="pdp-spec-header">
            <h2>Specifications</h2>
            <button
              type="button"
              className="cta cta--outlined cta--black cta--sm"
              onClick={() =>
                setOpenSpecCategories(
                  allSpecsOpen ? [] : specsList.map((s) => s.title),
                )
              }
            >
              {allSpecsOpen ? "Collapse all specs" : "Show all specs"}
            </button>
          </div>

          <div className="pdp-spec-groups">
            {specsList.map((group) => {
              const isOpen = openSpecCategories.includes(group.title);
              return (
                <div
                  key={group.title}
                  className={`pdp-spec-group ${isOpen ? "is-open" : ""}`}
                >
                  <button
                    type="button"
                    className="pdp-spec-group__trigger"
                    aria-expanded={isOpen}
                    onClick={() => toggleSpecCategory(group.title)}
                  >
                    <span>{group.title}</span>
                    <OpenDownIcon className="pdp-chevron" />
                  </button>
                  {isOpen && (
                    <div className="pdp-spec-group__body">
                      {group.rows.map((row) => (
                        <div key={row.label} className="pdp-spec-row">
                          <span className="pdp-spec-row__label">
                            {row.label}
                          </span>
                          <span className="pdp-spec-row__value">
                            {row.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 5: Reviews Summary */}
      <section id="pdp-review" className="pdp-review-section">
        <div className="pk-container">
          <h2 className="pdp-review-section__title">Ratings &amp; Reviews</h2>
          <div className="pdp-review-box">
            <div className="pdp-review-score">
              <span className="pdp-review-score__num">
                {(product.rating || 4.5).toFixed(1)}
              </span>
              <div
                className="pdp-review-score__stars"
                aria-label="Average rating"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <StarIcon
                    key={n}
                    className="pdp-star-icon"
                    filled={n <= Math.round(product.rating || 4.5)}
                  />
                ))}
              </div>
              <p>Based on {product.reviewCount || 12} customer reviews</p>
            </div>

            <div className="pdp-review-highlights">
              <h3>Verified Owners Highlight</h3>
              <div className="pdp-review-chips">
                <span>Long Battery Endurance</span>
                <span>Vibrant Large Display</span>
                <span>Smooth One UI Experience</span>
                <span>Official PTA Approved</span>
              </div>
              <p className="pdp-review-note">
                Verified Samsung Pakistan Shop buyers recommend {product.name}{" "}
                for value, display clarity, and official 1-year nationwide
                warranty coverage.
              </p>
            </div>
          </div>
        </div>
      </section>
      <StoreLocatorModal
        productName={storeLocatorOpen ? product.name : null}
        onClose={() => setStoreLocatorOpen(false)}
      />
    </main>
  );
}

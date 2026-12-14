import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import SmartLink from "../components/SmartLink";
import ProductCarousel from "../components/ProductCarousel";
import {
  OFFER_PRIMARY_TABS,
  REASONS_TO_BUY,
  LIMITED_BENEFITS_TABS,
} from "../data/tier1Data";
import {
  ShippingIcon,
  FinanceIcon,
  WarrantyIcon,
  PickupIcon,
  TradeInIcon,
} from "../components/Icons";
import { useCart, formatPKR } from "../context/CartContext";
import { useAdmin } from "../context/AdminContext";

const REASON_ICON_MAP = {
  shipping: ShippingIcon,
  finance: FinanceIcon,
  warranty: WarrantyIcon,
  pickup: PickupIcon,
  tradein: TradeInIcon,
};

function mapCatalogItemToOffer(item) {
  let offerCategory = "mobile";
  let subCategory = item.series || "Galaxy S";

  if (item.category === "tablets") {
    offerCategory = "mobile";
    subCategory = "Tablets";
  } else if (item.category === "tvs") {
    offerCategory = "tv-av";
    const s = item.series || "";
    if (s.startsWith("Neo QLED")) subCategory = "Neo QLED";
    else if (s === "OLED") subCategory = "OLED";
    else if (s === "QLED") subCategory = "QLED";
    else if (s === "The Frame") subCategory = "The Frame";
    else subCategory = "Crystal UHD";
  } else if (item.category === "monitors") {
    offerCategory = "computing";
    subCategory = item.series || "Odyssey Gaming";
  } else if (item.category === "watches") {
    offerCategory = "wearables";
    subCategory = "Watches";
  } else if (item.category === "buds") {
    offerCategory = "wearables";
    subCategory = "Galaxy Buds";
  }

  const colorName = item.colorName || item.colors?.[0]?.name || "Standard";
  const storage =
    item.storage || item.storageOptions?.[0] || item.sizeLabel || "";

  const salePercent = Math.max(0, Math.min(90, Number(item.salePercent || 0)));
  const basePrice = item.price ?? null;
  const effectivePrice =
    basePrice != null && salePercent > 0
      ? Math.round(basePrice * (1 - salePercent / 100))
      : basePrice;

  return {
    sku: item.sku,
    name: item.name,
    slug: item.slug,
    category: offerCategory,
    subCategory,
    featured: Boolean(
      item.isNew ||
      salePercent > 0 ||
      (item.popularScore && item.popularScore >= 94),
    ),
    badge:
      salePercent > 0
        ? `${salePercent}% OFF`
        : item.badge ||
          (item.isNew ? "New" : item.popularScore >= 96 ? "Best Seller" : ""),
    salePercent,
    originalPrice: basePrice,
    price: effectivePrice,
    inStock: item.inStock !== false,
    retailOnly: Boolean(item.retailOnly),
    description:
      item.description ||
      (Array.isArray(item.highlights) ? item.highlights.join(" · ") : ""),
    colorName,
    storage,
    img: item.img,
    href:
      item.learnMoreHref || `/pk/product/${item.slug}?modelCode=${item.sku}`,
    buyHref: item.buyHref || `/pk/buy/${item.slug}?modelCode=${item.sku}`,
  };
}

export default function OfferPage() {
  const [activePrimaryTab, setActivePrimaryTab] = useState("new-featured");
  const [activeSubTab, setActiveSubTab] = useState(
    OFFER_PRIMARY_TABS[0].subTabs[0] || "",
  );
  const [activeBenefitTab, setActiveBenefitTab] = useState("mobile");

  const { addItem } = useCart();
  const { catalog } = useAdmin();
  const navigate = useNavigate();

  const allOfferProducts = useMemo(() => {
    return (catalog || []).map((item) => mapCatalogItemToOffer(item));
  }, [catalog]);

  const currentTabObj =
    OFFER_PRIMARY_TABS.find((t) => t.id === activePrimaryTab) ||
    OFFER_PRIMARY_TABS[0];

  const handlePrimaryChange = (tab) => {
    setActivePrimaryTab(tab.id);
    setActiveSubTab(tab.subTabs[0] || "");
  };

  const filteredProducts = useMemo(() => {
    if (activePrimaryTab === "new-featured") {
      if (activeSubTab === "All Products") {
        return allOfferProducts;
      }
      return allOfferProducts.filter((p) => p.featured);
    }
    let list = allOfferProducts.filter((p) => p.category === activePrimaryTab);
    if (activeSubTab && !activeSubTab.startsWith("All ")) {
      list = list.filter((p) => p.subCategory === activeSubTab);
    }
    return list;
  }, [activePrimaryTab, activeSubTab, allOfferProducts]);

  const activeBenefitGroup =
    LIMITED_BENEFITS_TABS.find((b) => b.id === activeBenefitTab) ||
    LIMITED_BENEFITS_TABS[0];

  return (
    <main id="content" className="inner-page" role="main">
      {/* Breadcrumb */}
      <nav className="pk-breadcrumb" aria-label="Breadcrumb">
        <div className="pk-container">
          <SmartLink href="/">Home</SmartLink>
          <span>/</span>
          <span className="is-current">Offers</span>
        </div>
      </nav>

      {/* Section 1: Samsung essentials (pd22-shop-product-category) */}
      <section className="pd22-shop-product-category">
        <div className="pk-container">
          <h1 className="pd22-shop-product-category__headline">
            Samsung essentials
          </h1>

          {/* Primary Category Tabs */}
          <div
            className="pd22-tabs"
            role="tablist"
            aria-label="Product Categories"
          >
            {OFFER_PRIMARY_TABS.map((tab) => {
              const isActive = tab.id === activePrimaryTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`pd22-tab-btn ${isActive ? "is-active" : ""}`}
                  onClick={() => handlePrimaryChange(tab)}
                >
                  <img src={tab.icon} alt="" aria-hidden="true" />
                  <span>{tab.title}</span>
                </button>
              );
            })}
          </div>

          {/* Secondary Sub-Tabs */}
          {currentTabObj.subTabs.length > 0 && (
            <div
              className="pd22-subtabs"
              role="tablist"
              aria-label="Subcategories"
            >
              {currentTabObj.subTabs.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  role="tab"
                  aria-selected={activeSubTab === sub}
                  className={`pd22-subtab-chip ${activeSubTab === sub ? "is-active" : ""}`}
                  onClick={() => setActiveSubTab(sub)}
                >
                  {sub}
                </button>
              ))}
            </div>
          )}

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="pd22-empty">
              <p>
                More models in {activeSubTab || currentTabObj.title} arriving
                soon.
              </p>
              <button
                type="button"
                className="cta cta--outlined cta--black"
                onClick={() => handlePrimaryChange(OFFER_PRIMARY_TABS[0])}
              >
                View New &amp; Featured
              </button>
            </div>
          ) : (
            <div className="pd22-grid">
              {filteredProducts.map((product) => {
                const canBuyOnline =
                  product.price != null &&
                  !product.retailOnly &&
                  product.inStock;
                return (
                  <article key={product.sku} className="pd22-card">
                    {product.badge && (
                      <span
                        className={`pd22-card__badge ${
                          product.salePercent > 0 ? "is-sale" : ""
                        }`}
                      >
                        {product.badge}
                      </span>
                    )}
                    <SmartLink
                      href={product.href}
                      className="pd22-card__img-wrap"
                    >
                      <img
                        src={product.img}
                        alt={product.name}
                        loading="lazy"
                      />
                    </SmartLink>

                    <div className="pd22-card__body">
                      <p className="pd22-card__meta">
                        {product.colorName}
                        {product.storage ? (
                          <> &middot; {product.storage}</>
                        ) : null}
                      </p>
                      <h2 className="pd22-card__title">
                        <SmartLink href={product.href}>
                          {product.name}
                        </SmartLink>
                      </h2>
                      <p className="pd22-card__desc">{product.description}</p>
                      <p className="pd22-card__price">
                        {product.price != null ? (
                          <>
                            {product.salePercent > 0 &&
                              product.originalPrice != null && (
                                <span className="pk-price-strike">
                                  {formatPKR(product.originalPrice)}
                                </span>
                              )}
                            <span>{formatPKR(product.price)}</span>
                          </>
                        ) : (
                          "Available at Samsung Stores"
                        )}
                      </p>

                      <div className="pd22-card__actions">
                        {canBuyOnline ? (
                          <>
                            <button
                              type="button"
                              className="cta cta--contained"
                              onClick={() => {
                                addItem({
                                  sku: product.sku,
                                  name: product.name,
                                  variant: product.storage
                                    ? `${product.colorName}, ${product.storage}`
                                    : product.colorName,
                                  price: product.price,
                                  img: product.img,
                                  href: product.href,
                                });
                              }}
                            >
                              Add to cart
                            </button>
                            <button
                              type="button"
                              className="cta cta--outlined cta--black"
                              onClick={() => {
                                navigate(product.buyHref);
                              }}
                            >
                              Buy now
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="cta cta--outlined cta--black"
                            onClick={() => {
                              navigate(product.href);
                            }}
                          >
                            {product.retailOnly ? "Learn more" : "View details"}
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Section 2: Buy direct. Get more. (co80-reasons-to-buy) */}
      <section className="co80-reasons-to-buy">
        <div className="pk-container">
          <h2 className="co80-reasons-to-buy__headline">
            Buy direct. Get more.
          </h2>
          <div className="co80-reasons-grid">
            {REASONS_TO_BUY.map((reason) => {
              const Icon = REASON_ICON_MAP[reason.icon] || ShippingIcon;
              return (
                <div key={reason.id} className="co80-card">
                  <div className="co80-card__icon">
                    <Icon className="icon" />
                  </div>
                  <h3 className="co80-card__title">{reason.title}</h3>
                  <p className="co80-card__desc">{reason.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 3: Limited time benefits (co74-offer-cards-tab) */}
      <section className="co74-offer-cards-tab">
        <div className="pk-container">
          <h2 className="co74-offer-cards-tab__headline">
            Limited time benefits
          </h2>

          <div className="co74-tabs" role="tablist">
            {LIMITED_BENEFITS_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeBenefitTab === tab.id}
                className={`co74-tab-btn ${activeBenefitTab === tab.id ? "is-active" : ""}`}
                onClick={() => setActiveBenefitTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="co74-cards-grid">
            {activeBenefitGroup.cards.map((card) => (
              <SmartLink
                key={card.title}
                href={card.href}
                className="co74-card"
              >
                <div className="co74-card__img">
                  <img src={card.img} alt={card.title} loading="lazy" />
                </div>
                <div className="co74-card__content">
                  <h3>{card.title}</h3>
                  <p>{card.desc}</p>
                  <span className="cta cta--contained">Learn more</span>
                </div>
              </SmartLink>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5: Recommended for you */}
      <ProductCarousel />
    </main>
  );
}

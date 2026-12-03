import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import SmartLink from '../components/SmartLink';
import StoreLocatorModal from '../components/StoreLocatorModal';
import { PRIORITY1_CATEGORIES } from '../data/priority1Data';
import { SMARTPHONES_NOTIFICATION } from '../data/tier1Data';
import { CloseIcon, StarIcon } from '../components/Icons';
import { useCart, formatPKR } from '../context/CartContext';
import { useAdmin } from '../context/AdminContext';

export default function CategoryFinderPage({ categoryId = 'tvs' }) {
  const config = PRIORITY1_CATEGORIES[categoryId] || PRIORITY1_CATEGORIES.tvs;
  const [searchParams, setSearchParams] = useSearchParams();
  const { addItem } = useCart();
  const { catalog } = useAdmin();

  const dbCategoryItems = useMemo(() => {
    const dbItems = (catalog || []).filter((p) => p.category === categoryId);
    const metaBySku = new Map((config.items || []).map((it) => [it.sku, it]));
    return dbItems.map((item) => {
      const meta = metaBySku.get(item.sku);
      return meta ? { ...meta, ...item } : item;
    });
  }, [catalog, categoryId, config]);

  const [showNotif, setShowNotif] = useState(true);
  const [selectedSeries, setSelectedSeries] = useState('All');
  const [selectedSecondary, setSelectedSecondary] = useState('');
  const [selectedPriceRange, setSelectedPriceRange] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('newest');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [compareSkus, setCompareSkus] = useState([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [storeModalProduct, setStoreModalProduct] = useState(null);

  // Sync URL query params and reset filters cleanly when navigating across categories
  useEffect(() => {
    const qSeries = searchParams.get('series');
    const qSub = searchParams.get('sub') || '';
    const qCompare = searchParams.get('compare');

    setSelectedSeries(
      qSeries && config.primaryOptions.includes(qSeries) ? qSeries : 'All'
    );
    setSelectedSecondary(qSub);
    setSelectedPriceRange('');
    setInStockOnly(false);
    setSortBy('newest');

    if (qCompare === '1') {
      setCompareSkus(config.compareDefaults || []);
      setCompareModalOpen(true);
    } else {
      setCompareSkus([]);
      setCompareModalOpen(false);
    }
  }, [categoryId, searchParams, config]);

  const handleSeriesSelect = (series) => {
    setSelectedSeries(series);
    const next = new URLSearchParams(searchParams);
    if (series === 'All') next.delete('series');
    else next.set('series', series);
    setSearchParams(next);
  };

  const handleSecondarySelect = (val) => {
    const toggled = selectedSecondary === val ? '' : val;
    setSelectedSecondary(toggled);
    const next = new URLSearchParams(searchParams);
    if (!toggled) next.delete('sub');
    else next.set('sub', toggled);
    setSearchParams(next);
  };

  const toggleCompare = (sku) => {
    setCompareSkus((prev) => {
      if (prev.includes(sku)) return prev.filter((x) => x !== sku);
      if (prev.length >= 3) return [...prev.slice(1), sku];
      return [...prev, sku];
    });
  };

  const clearFilters = () => {
    setSelectedSeries('All');
    setSelectedSecondary('');
    setSelectedPriceRange('');
    setInStockOnly(false);
    setSearchParams({});
  };

  const filteredItems = useMemo(() => {
    let list = [...dbCategoryItems];

    if (selectedSeries && selectedSeries !== 'All') {
      list = list.filter((item) => item.series === selectedSeries);
    }

    if (selectedSecondary && config.secondaryField) {
      list = list.filter((item) => {
        const val = item[config.secondaryField];
        if (Array.isArray(val)) return val.includes(selectedSecondary);
        return val === selectedSecondary;
      });
    }

    if (selectedPriceRange) {
      const range = config.priceRanges.find((r) => r.id === selectedPriceRange);
      if (range) {
        list = list.filter(
          (item) =>
            item.price != null && item.price >= range.min && item.price <= range.max
        );
      }
    }

    if (inStockOnly) {
      list = list.filter((item) => item.inStock);
    }

    switch (sortBy) {
      case 'price-asc':
        list.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
        break;
      case 'price-desc':
        list.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
        break;
      case 'highest-rated':
        list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'most-reviewed':
        list.sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0));
        break;
      case 'popular':
        list.sort((a, b) => (b.popularScore || 0) - (a.popularScore || 0));
        break;
      case 'newest':
      default:
        list.sort((a, b) => Number(b.isNew) - Number(a.isNew));
        break;
    }

    return list;
  }, [
    dbCategoryItems,
    config.secondaryField,
    config.priceRanges,
    selectedSeries,
    selectedSecondary,
    selectedPriceRange,
    inStockOnly,
    sortBy,
  ]);

  const comparedItems = dbCategoryItems.filter((item) => compareSkus.includes(item.sku));

  return (
    <main id="content" className="inner-page" role="main">
      {/* Announcement Bar */}
      {showNotif && (
        <section className="notification-bar">
          <div className="pk-container notification-bar__inner">
            <p className="notification-bar__text">{SMARTPHONES_NOTIFICATION}</p>
            <button
              type="button"
              className="notification-bar__close"
              onClick={() => setShowNotif(false)}
              aria-label="Close announcement"
            >
              <CloseIcon className="icon" />
            </button>
          </div>
        </section>
      )}

      {/* Headline */}
      <section className="co77-text-block-home">
        <div className="pk-container">
          <h1 className="co77-text-block-home__headline">{config.headline}</h1>
        </div>
      </section>

      {/* Quick Filter Visual LNB Strip (nv18) */}
      <section className="nv18-quick-filter">
        <div className="pk-container">
          <div className="nv18-quick-filter__grid">
            {config.quickFilters.map((qf) => {
              const isActive =
                (qf.series && selectedSeries === qf.series) ||
                (qf.tag && selectedSecondary === qf.tag) ||
                (qf.sizeGroup && selectedSecondary === qf.sizeGroup);

              return (
                <button
                  key={qf.label}
                  type="button"
                  className={`nv18-quick-filter__card ${isActive ? 'is-active' : ''}`}
                  onClick={() => {
                    if (qf.action === 'compare') {
                      if (compareSkus.length < 2) {
                        setCompareSkus(config.compareDefaults || []);
                      }
                      setCompareModalOpen(true);
                    } else if (qf.series) {
                      handleSeriesSelect(qf.series);
                      setSelectedSecondary('');
                    } else if (qf.tag) {
                      handleSecondarySelect(qf.tag);
                    } else if (qf.sizeGroup) {
                      handleSecondarySelect(qf.sizeGroup);
                    }
                  }}
                >
                  <div className="nv18-quick-filter__image">
                    <img src={qf.img} alt={qf.label} loading="lazy" />
                  </div>
                  <p className="nv18-quick-filter__name">{qf.label}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Ecosystem Cross-Links (nv19) */}
      <section className="nv19-pd-category-main">
        <div className="pk-container nv19-bar-grid">
          {config.ecoBar.map((item) => (
            <SmartLink key={item.title} href={item.href} className="nv19-eco-item">
              <img src={item.img} alt={item.title} loading="lazy" />
              <div>
                <strong>{item.title}</strong>
                <span>{item.desc}</span>
              </div>
            </SmartLink>
          ))}
        </div>
      </section>

      {/* Product Finder Grid & Filters (pd21) */}
      <section className="pd21-product-finder">
        <div className="pk-container">
          <div className="pd21-top__header">
            <div className="pd21-top__left">
              <button
                type="button"
                className="pd21-mobile-filter-btn"
                onClick={() => setMobileFiltersOpen((prev) => !prev)}
              >
                {mobileFiltersOpen ? 'Hide Filters' : 'Filters'}
              </button>
              <span className="pd21-top__result-count">
                {filteredItems.length} {filteredItems.length === 1 ? 'Result' : 'Results'}
              </span>
            </div>

            <div className="pd21-sort-wrap">
              <label htmlFor={`pf-sort-${config.id}`} className="pd21-sort-label">
                Sort:
              </label>
              <select
                id={`pf-sort-${config.id}`}
                className="pd21-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Newest</option>
                <option value="popular">Recommended / Most Clicked</option>
                <option value="highest-rated">Highest Rated</option>
                <option value="most-reviewed">Most Reviewed</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="price-asc">Price: Low to High</option>
              </select>
            </div>
          </div>

          <div className="pd21-layout">
            {/* Sidebar Facets */}
            <aside className={`pd21-sidebar ${mobileFiltersOpen ? 'is-open' : ''}`}>
              <div className="pd21-sidebar__header">
                <h2>Filters</h2>
                <button type="button" className="pd21-clear-btn" onClick={clearFilters}>
                  Clear all
                </button>
              </div>

              <div className="pd21-filter-group">
                <h3>{config.primaryFilterLabel}</h3>
                {config.primaryOptions.map((opt) => (
                  <label key={opt} className="pd21-check-label">
                    <input
                      type="radio"
                      name={`pf-series-${config.id}`}
                      checked={selectedSeries === opt}
                      onChange={() => handleSeriesSelect(opt)}
                    />
                    <span>{opt === 'All' ? `All ${config.breadcrumbCurrent}` : opt}</span>
                  </label>
                ))}
              </div>

              {config.secondaryOptions?.length > 0 && (
                <div className="pd21-filter-group">
                  <h3>{config.secondaryFilterLabel}</h3>
                  <label className="pd21-check-label">
                    <input
                      type="radio"
                      name={`pf-sec-${config.id}`}
                      checked={selectedSecondary === ''}
                      onChange={() => setSelectedSecondary('')}
                    />
                    <span>All</span>
                  </label>
                  {config.secondaryOptions.map((opt) => (
                    <label key={opt.id} className="pd21-check-label">
                      <input
                        type="radio"
                        name={`pf-sec-${config.id}`}
                        checked={selectedSecondary === opt.id}
                        onChange={() => handleSecondarySelect(opt.id)}
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              )}

              <div className="pd21-filter-group">
                <h3>Price Range</h3>
                <label className="pd21-check-label">
                  <input
                    type="radio"
                    name={`pf-price-${config.id}`}
                    checked={selectedPriceRange === ''}
                    onChange={() => setSelectedPriceRange('')}
                  />
                  <span>All Prices</span>
                </label>
                {config.priceRanges.map((r) => (
                  <label key={r.id} className="pd21-check-label">
                    <input
                      type="radio"
                      name={`pf-price-${config.id}`}
                      checked={selectedPriceRange === r.id}
                      onChange={() => setSelectedPriceRange(r.id)}
                    />
                    <span>{r.label}</span>
                  </label>
                ))}
              </div>

              <div className="pd21-filter-group">
                <h3>Availability</h3>
                <label className="pd21-check-label">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                  />
                  <span>Online In Stock Only</span>
                </label>
              </div>

              {/* Buying Guide Promo Side Card */}
              {config.promoCard && (
                <div className="pd21-promo-side">
                  <img
                    src={config.promoCard.img}
                    alt={config.promoCard.title}
                    loading="lazy"
                  />
                  <div className="pd21-promo-side__overlay">
                    <p>{config.promoCard.title}</p>
                    <span>{config.promoCard.desc}</span>
                    <SmartLink
                      href={config.promoCard.ctaHref}
                      className="cta cta--outlined cta--white"
                    >
                      Learn more
                    </SmartLink>
                  </div>
                </div>
              )}
            </aside>

            {/* Product Results */}
            <div className="pd21-results">
              {filteredItems.length === 0 ? (
                <div className="pd21-no-results">
                  <h3>Sorry, no results were found.</h3>
                  <p>Choose other filter options to find a better match for you.</p>
                  <button
                    type="button"
                    className="cta cta--contained"
                    onClick={clearFilters}
                  >
                    Clear all filters
                  </button>
                </div>
              ) : (
                <div className="pd21-grid">
                  {filteredItems.map((item) => {
                    const isComparing = compareSkus.includes(item.sku);
                    const sp = Number(item.salePercent || 0);
                    const effPrice =
                      item.price != null && sp > 0
                        ? Math.round(item.price * (1 - sp / 100))
                        : item.price;
                    return (
                      <article key={item.sku} className="pd21-card">
                        <div className="pd21-card__top">
                          <label className="pd21-compare-toggle">
                            <input
                              type="checkbox"
                              checked={isComparing}
                              onChange={() => toggleCompare(item.sku)}
                            />
                            <span>Compare</span>
                          </label>
                          {sp > 0 ? (
                            <span className="pd21-badge pd21-badge--sale">{sp}% OFF</span>
                          ) : (
                            item.isNew && <span className="pd21-badge">New</span>
                          )}
                        </div>

                        <SmartLink href={item.learnMoreHref} className="pd21-card__image">
                          <img src={item.img} alt={item.name} loading="lazy" />
                        </SmartLink>

                        <div className="pd21-card__colors">
                          {(item.colors || []).map((c) => (
                            <span
                              key={c.name}
                              className="pd21-swatch"
                              style={{ backgroundColor: c.hex }}
                              title={c.name}
                            />
                          ))}
                        </div>

                        <h2 className="pd21-card__title">
                          <SmartLink href={item.learnMoreHref}>{item.name}</SmartLink>
                        </h2>

                        <div className="pd21-card__rating">
                          <StarIcon className="pd21-star" />
                          <span>{(item.rating || 4.5).toFixed(1)}</span>
                          <span className="pd21-reviews">({item.reviewCount || 1})</span>
                        </div>

                        <ul className="pd21-card__highlights">
                          {(item.highlights || []).map((h) => (
                            <li key={h}>{h}</li>
                          ))}
                        </ul>

                        {effPrice != null ? (
                          <p className="pd21-card__price">
                            {sp > 0 && (
                              <span className="pk-price-strike">{formatPKR(item.price)}</span>
                            )}
                            <span>{formatPKR(effPrice)}</span>
                          </p>
                        ) : (
                          <p className="pd21-card__price pd21-card__price--retail">
                            Where to buy
                          </p>
                        )}

                        <p className={`pd21-stock ${item.inStock ? 'in' : 'out'}`}>
                          {item.inStock
                            ? 'In Stock'
                            : item.retailOnly
                            ? 'Retail Availability Only'
                            : 'Out of Stock'}
                        </p>

                        <div className="pd21-card__actions">
                          {item.price != null ? (
                            <SmartLink href={item.buyHref} className="cta cta--contained">
                              {item.inStock ? 'Buy now' : 'View details'}
                            </SmartLink>
                          ) : (
                            <button
                              type="button"
                              className="cta cta--contained"
                              onClick={() => setStoreModalProduct(item.name)}
                            >
                              Where to buy
                            </button>
                          )}
                          <SmartLink
                            href={item.learnMoreHref}
                            className="cta cta--outlined cta--black"
                          >
                            Learn more
                          </SmartLink>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Compare Tray */}
      {compareSkus.length > 0 && (
        <div className="pd21-compare-tray">
          <div className="pk-container pd21-compare-tray__inner">
            <div className="pd21-compare-tray__items">
              {comparedItems.map((p) => (
                <div key={p.sku} className="pd21-compare-chip">
                  <img src={p.img} alt={p.name} />
                  <span>{p.name}</span>
                  <button
                    type="button"
                    onClick={() => toggleCompare(p.sku)}
                    aria-label={`Remove ${p.name} from compare`}
                  >
                    <CloseIcon className="icon" />
                  </button>
                </div>
              ))}
            </div>
            <div className="pd21-compare-tray__actions">
              <button
                type="button"
                className="cta cta--outlined cta--white"
                onClick={() => setCompareSkus([])}
              >
                Clear
              </button>
              <button
                type="button"
                className="cta cta--contained"
                disabled={comparedItems.length < 2}
                onClick={() => setCompareModalOpen(true)}
              >
                Compare ({comparedItems.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Compare Modal */}
      {compareModalOpen && (
        <div
          className="samsung-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setCompareModalOpen(false)}
        >
          <div className="compare-modal" onClick={(e) => e.stopPropagation()}>
            <div className="compare-modal__header">
              <h2>Compare {config.breadcrumbCurrent}</h2>
              <button
                type="button"
                onClick={() => setCompareModalOpen(false)}
                aria-label="Close compare"
              >
                <CloseIcon className="icon" />
              </button>
            </div>
            <div className="compare-modal__grid">
              {comparedItems.map((p) => (
                <div key={p.sku} className="compare-modal__col">
                  <img src={p.img} alt={p.name} />
                  <h3>{p.name}</h3>
                  <p className="compare-modal__price">
                    {p.price != null ? formatPKR(p.price) : 'Where to buy'}
                  </p>
                  <p className="compare-modal__spec">
                    <strong>Series:</strong> {p.series}
                  </p>
                  <p className="compare-modal__spec">
                    <strong>Rating:</strong> {(p.rating || 4.5).toFixed(1)} / 5 (
                    {p.reviewCount || 1})
                  </p>
                  <p className="compare-modal__spec">
                    <strong>Option:</strong> {(p.storageOptions || []).join(', ')}
                  </p>
                  <p className="compare-modal__spec">
                    <strong>Highlights:</strong> {(p.highlights || []).join(' · ')}
                  </p>
                  {p.price != null ? (
                    <button
                      type="button"
                      className="cta cta--contained"
                      onClick={() => {
                        addItem({
                          sku: p.sku,
                          name: p.name,
                          variant: `${p.colors?.[0]?.name || 'Standard'}, ${
                            p.storageOptions?.[0] || 'Official'
                          }`,
                          price: p.price,
                          img: p.img,
                          href: p.learnMoreHref,
                        });
                        setCompareModalOpen(false);
                      }}
                    >
                      Add to cart
                    </button>
                  ) : (
                    <SmartLink
                      href={p.learnMoreHref}
                      className="cta cta--outlined cta--black"
                      onClick={() => setCompareModalOpen(false)}
                    >
                      View Details
                    </SmartLink>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Breadcrumb */}
      <nav className="pk-breadcrumb" aria-label="Breadcrumb">
        <div className="pk-container">
          <SmartLink href="/">Home</SmartLink>
          <span>/</span>
          <SmartLink href={config.breadcrumbParent.href}>
            {config.breadcrumbParent.label}
          </SmartLink>
          <span>/</span>
          <span className="is-current">{config.breadcrumbCurrent}</span>
        </div>
      </nav>

      <StoreLocatorModal
        productName={storeModalProduct}
        onClose={() => setStoreModalProduct(null)}
      />
    </main>
  );
}

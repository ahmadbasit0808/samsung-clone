import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import SmartLink from '../components/SmartLink';
import {
  SMARTPHONES_NOTIFICATION,
  SMARTPHONES_QUICK_FILTERS,
  SMARTPHONES_ECOSYSTEM_BAR,
} from '../data/tier1Data';
import { CloseIcon, StarIcon } from '../components/Icons';
import { useCart, formatPKR } from '../context/CartContext';
import { useAdmin } from '../context/AdminContext';

const PRICE_RANGES = [
  { id: 'under-100k', label: 'Under Rs. 100,000', min: 0, max: 99999 },
  { id: '100k-250k', label: 'Rs. 100,000 - Rs. 250,000', min: 100000, max: 250000 },
  { id: 'above-250k', label: 'Above Rs. 250,000', min: 250001, max: Infinity },
];

export default function SmartphonesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSeries = searchParams.get('series') || 'All';

  const [showNotif, setShowNotif] = useState(true);
  const [selectedSeries, setSelectedSeries] = useState(initialSeries);
  const [selectedPriceRange, setSelectedPriceRange] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('newest');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [compareSkus, setCompareSkus] = useState([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);

  const { addItem } = useCart();
  const { catalog } = useAdmin();

  const dbSmartphones = useMemo(
    () => (catalog || []).filter((p) => p.category === 'smartphones'),
    [catalog]
  );

  useEffect(() => {
    const s = searchParams.get('series');
    if (s) setSelectedSeries(s);
    if (searchParams.get('compare') === '1') {
      setCompareSkus(['SM-S948BZVOPKD', 'SM-S741BLGGPKD', 'SM-A085FDBDPKD']);
      setCompareModalOpen(true);
    }
  }, [searchParams]);

  const handleSeriesSelect = (series) => {
    setSelectedSeries(series);
    if (series === 'All') {
      searchParams.delete('series');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ series });
    }
  };

  const toggleCompare = (sku) => {
    setCompareSkus((prev) => {
      if (prev.includes(sku)) return prev.filter((x) => x !== sku);
      if (prev.length >= 3) return [...prev.slice(1), sku];
      return [...prev, sku];
    });
  };

  const filteredPhones = useMemo(() => {
    let list = [...dbSmartphones];

    if (selectedSeries && selectedSeries !== 'All') {
      list = list.filter((p) => p.series === selectedSeries);
    }
    if (selectedPriceRange) {
      const range = PRICE_RANGES.find((r) => r.id === selectedPriceRange);
      if (range) {
        list = list.filter((p) => p.price >= range.min && p.price <= range.max);
      }
    }
    if (inStockOnly) {
      list = list.filter((p) => p.inStock);
    }

    switch (sortBy) {
      case 'price-asc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'highest-rated':
        list.sort((a, b) => b.rating - a.rating);
        break;
      case 'most-reviewed':
        list.sort((a, b) => b.reviewCount - a.reviewCount);
        break;
      case 'popular':
        list.sort((a, b) => b.popularScore - a.popularScore);
        break;
      case 'newest':
      default:
        list.sort((a, b) => Number(b.isNew) - Number(a.isNew));
        break;
    }

    return list;
  }, [dbSmartphones, selectedSeries, selectedPriceRange, inStockOnly, sortBy]);

  const comparedPhones = dbSmartphones.filter((p) => compareSkus.includes(p.sku));

  const clearFilters = () => {
    handleSeriesSelect('All');
    setSelectedPriceRange('');
    setInStockOnly(false);
  };

  return (
    <main id="content" className="inner-page" role="main">
      {/* Blessed Friday Announcement Bar */}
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
          <h1 className="co77-text-block-home__headline">Explore Galaxy Smartphones</h1>
        </div>
      </section>

      {/* Quick Filter Cards (nv18-quick-filter) */}
      <section className="nv18-quick-filter">
        <div className="pk-container">
          <div className="nv18-quick-filter__grid">
            {SMARTPHONES_QUICK_FILTERS.map((qf) => {
              const isActive = qf.series && selectedSeries === qf.series;
              if (qf.href) {
                return (
                  <SmartLink key={qf.label} href={qf.href} className="nv18-quick-filter__card">
                    <div className="nv18-quick-filter__image">
                      <img src={qf.img} alt={qf.label} loading="lazy" />
                    </div>
                    <p className="nv18-quick-filter__name">{qf.label}</p>
                  </SmartLink>
                );
              }
              return (
                <button
                  key={qf.label}
                  type="button"
                  className={`nv18-quick-filter__card ${isActive ? 'is-active' : ''}`}
                  onClick={() => {
                    if (qf.action === 'compare') {
                      if (compareSkus.length < 2) {
                        setCompareSkus(['SM-S948BZVOPKD', 'SM-S741BLGGPKD', 'SM-A085FDBDPKD']);
                      }
                      setCompareModalOpen(true);
                    } else if (qf.series) {
                      handleSeriesSelect(qf.series);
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

      {/* Ecosystem Sub-Navigation Bar (nv19) */}
      <section className="nv19-pd-category-main">
        <div className="pk-container nv19-bar-grid">
          {SMARTPHONES_ECOSYSTEM_BAR.map((item) => (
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

      {/* Product Finder (pd21-product-finder) */}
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
                {filteredPhones.length} {filteredPhones.length === 1 ? 'Result' : 'Results'}
              </span>
            </div>

            <div className="pd21-sort-wrap">
              <label htmlFor="pf-sort-select" className="pd21-sort-label">
                Sort:
              </label>
              <select
                id="pf-sort-select"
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
            {/* Filter Sidebar */}
            <aside className={`pd21-sidebar ${mobileFiltersOpen ? 'is-open' : ''}`}>
              <div className="pd21-sidebar__header">
                <h2>Filters</h2>
                <button type="button" className="pd21-clear-btn" onClick={clearFilters}>
                  Clear all
                </button>
              </div>

              <div className="pd21-filter-group">
                <h3>Series</h3>
                {['All', 'Galaxy S', 'Galaxy Z', 'Galaxy A'].map((s) => (
                  <label key={s} className="pd21-check-label">
                    <input
                      type="radio"
                      name="pf-series"
                      checked={selectedSeries === s}
                      onChange={() => handleSeriesSelect(s)}
                    />
                    <span>{s === 'All' ? 'All Galaxy Smartphones' : s}</span>
                  </label>
                ))}
              </div>

              <div className="pd21-filter-group">
                <h3>Price Range</h3>
                <label className="pd21-check-label">
                  <input
                    type="radio"
                    name="pf-price"
                    checked={selectedPriceRange === ''}
                    onChange={() => setSelectedPriceRange('')}
                  />
                  <span>All Prices</span>
                </label>
                {PRICE_RANGES.map((r) => (
                  <label key={r.id} className="pd21-check-label">
                    <input
                      type="radio"
                      name="pf-price"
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

              {/* Buying Guide Promo Card */}
              <div className="pd21-promo-side">
                <img
                  src="https://images.samsung.com/is/image/samsung/assets/pk/PF_Page_330x856_desktop.jpg?$ORIGIN_JPG$"
                  alt="Compare Galaxy Smartphones"
                  loading="lazy"
                />
                <div className="pd21-promo-side__overlay">
                  <p>Compare Galaxy Models</p>
                  <span>Discover the phone that’s best for you</span>
                  <button
                    type="button"
                    className="cta cta--outlined cta--white"
                    onClick={() => {
                      setCompareSkus(['SM-S948BZVOPKD', 'SM-S741BLGGPKD', 'SM-A085FDBDPKD']);
                      setCompareModalOpen(true);
                    }}
                  >
                    Compare now
                  </button>
                </div>
              </div>
            </aside>

            {/* Product Grid */}
            <div className="pd21-results">
              {filteredPhones.length === 0 ? (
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
                  {filteredPhones.map((phone) => {
                    const isComparing = compareSkus.includes(phone.sku);
                    const sp = Number(phone.salePercent || 0);
                    const effPrice =
                      phone.price != null && sp > 0
                        ? Math.round(phone.price * (1 - sp / 100))
                        : phone.price;
                    return (
                      <article key={phone.sku} className="pd21-card">
                        <div className="pd21-card__top">
                          <label className="pd21-compare-toggle">
                            <input
                              type="checkbox"
                              checked={isComparing}
                              onChange={() => toggleCompare(phone.sku)}
                            />
                            <span>Compare</span>
                          </label>
                          {sp > 0 ? (
                            <span className="pd21-badge pd21-badge--sale">{sp}% OFF</span>
                          ) : (
                            phone.isNew && <span className="pd21-badge">New</span>
                          )}
                        </div>

                        <SmartLink href={phone.learnMoreHref} className="pd21-card__image">
                          <img src={phone.img} alt={phone.name} loading="lazy" />
                        </SmartLink>

                        <div className="pd21-card__colors">
                          {phone.colors.map((c) => (
                            <span
                              key={c.name}
                              className="pd21-swatch"
                              style={{ backgroundColor: c.hex }}
                              title={c.name}
                            />
                          ))}
                        </div>

                        <h2 className="pd21-card__title">
                          <SmartLink href={phone.learnMoreHref}>{phone.name}</SmartLink>
                        </h2>

                        <div className="pd21-card__rating">
                          <StarIcon className="pd21-star" />
                          <span>{phone.rating.toFixed(1)}</span>
                          <span className="pd21-reviews">({phone.reviewCount})</span>
                        </div>

                        <ul className="pd21-card__highlights">
                          {phone.highlights.map((h) => (
                            <li key={h}>{h}</li>
                          ))}
                        </ul>

                        <p className="pd21-card__price">
                          {sp > 0 && phone.price != null && (
                            <span className="pk-price-strike">{formatPKR(phone.price)}</span>
                          )}
                          <span>{formatPKR(effPrice)}</span>
                        </p>
                        <p className={`pd21-stock ${phone.inStock ? 'in' : 'out'}`}>
                          {phone.inStock ? 'In Stock' : 'Out of Stock'}
                        </p>

                        <div className="pd21-card__actions">
                          <SmartLink
                            href={phone.buyHref}
                            className="cta cta--contained"
                          >
                            {phone.inStock ? 'Buy now' : 'View details'}
                          </SmartLink>
                          <SmartLink
                            href={phone.learnMoreHref}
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

      {/* Compare Sticky Tray */}
      {compareSkus.length > 0 && (
        <div className="pd21-compare-tray">
          <div className="pk-container pd21-compare-tray__inner">
            <div className="pd21-compare-tray__items">
              {comparedPhones.map((p) => (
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
                disabled={comparedPhones.length < 2}
                onClick={() => setCompareModalOpen(true)}
              >
                Compare ({comparedPhones.length})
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
          <div
            className="compare-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="compare-modal__header">
              <h2>Compare Models</h2>
              <button
                type="button"
                onClick={() => setCompareModalOpen(false)}
                aria-label="Close compare"
              >
                <CloseIcon className="icon" />
              </button>
            </div>
            <div className="compare-modal__grid">
              {comparedPhones.map((p) => (
                <div key={p.sku} className="compare-modal__col">
                  <img src={p.img} alt={p.name} />
                  <h3>{p.name}</h3>
                  <p className="compare-modal__price">{formatPKR(p.price)}</p>
                  <p className="compare-modal__spec"><strong>Series:</strong> {p.series}</p>
                  <p className="compare-modal__spec"><strong>Rating:</strong> {p.rating.toFixed(1)} / 5 ({p.reviewCount})</p>
                  <p className="compare-modal__spec"><strong>Storage:</strong> {p.storageOptions.join(', ')}</p>
                  <p className="compare-modal__spec"><strong>Highlights:</strong> {p.highlights.join(' · ')}</p>
                  <button
                    type="button"
                    className="cta cta--contained"
                    onClick={() => {
                      addItem({
                        sku: p.sku,
                        name: p.name,
                        variant: `${p.colors[0].name}, ${p.storageOptions[0]}`,
                        price: p.price,
                        img: p.img,
                        href: p.learnMoreHref,
                      });
                      setCompareModalOpen(false);
                    }}
                  >
                    Add to cart
                  </button>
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
          <SmartLink href="/pk/smartphones/all-smartphones/">Smartphones</SmartLink>
          <span>/</span>
          <span className="is-current">All smartphones</span>
        </div>
      </nav>
    </main>
  );
}

import React, { useState, useEffect, useRef, useMemo } from "react";
import SmartLink from "./SmartLink";
import { SearchIcon, CloseIcon } from "./Icons";
import { POPULAR_SEARCHES, FEATURE_GROUPS } from "../data/samsungData";
import { formatPKR } from "../context/CartContext";
import { useAdmin } from "../context/AdminContext";
import { getEffectivePrice } from "../utils/productLookup";

export default function SearchModal({ isOpen, onClose }) {
  const [query, setQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState([]);
  const inputRef = useRef(null);
  const { catalog } = useAdmin();

  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => inputRef.current?.focus(), 60);
      document.body.style.overflow = "hidden";
      return () => clearTimeout(t);
    }
    document.body.style.overflow = "";
    return undefined;
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  const searchableItems = useMemo(() => {
    const featureCards = FEATURE_GROUPS.flatMap((g) =>
      g.cards.map((c) => ({
        title: c.title,
        img: c.img,
        href: c.href,
        price: null,
      })),
    );
    const dbMapped = (catalog || []).map((p) => ({
      title: p.name,
      img: p.img,
      href: p.learnMoreHref || `/pk/product/${p.slug}?modelCode=${p.sku}`,
      price:
        p.price != null
          ? formatPKR(getEffectivePrice(p))
          : "Available at Samsung Stores",
    }));
    const seen = new Set();
    return [...dbMapped, ...featureCards].filter((item) => {
      if (seen.has(item.title)) return false;
      seen.add(item.title);
      return true;
    });
  }, [catalog]);

  const trimmed = query.trim().toLowerCase();
  const matchingProducts = useMemo(() => {
    if (!trimmed) {
      return (catalog || [])
        .slice()
        .sort((a, b) => (b.popularScore || 0) - (a.popularScore || 0))
        .slice(0, 4)
        .map((p) => ({
          modelCode: p.sku,
          fullName: p.name,
          displayName: p.name,
          img: p.img,
          href: p.learnMoreHref || `/pk/product/${p.slug}?modelCode=${p.sku}`,
          price:
            p.price != null
              ? formatPKR(getEffectivePrice(p))
              : "Available at Samsung Stores",
        }));
    }
    return searchableItems.filter((item) =>
      item.title.toLowerCase().includes(trimmed),
    );
  }, [trimmed, searchableItems, catalog]);

  const matchingTerms = useMemo(() => {
    if (!trimmed) return [];
    const pool = [
      ...new Set([...POPULAR_SEARCHES, ...searchableItems.map((i) => i.title)]),
    ];
    return pool.filter((t) => t.toLowerCase().includes(trimmed)).slice(0, 6);
  }, [trimmed, searchableItems]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const val = query.trim();
    if (!val) return;
    setRecentSearches((prev) =>
      [val, ...prev.filter((x) => x !== val)].slice(0, 5),
    );
  };

  if (!isOpen) return null;

  return (
    <section
      className="srd19-gnb-search"
      role="dialog"
      aria-label="search"
      aria-modal="true"
    >
      <div
        className="srd19-gnb-search__dimmed"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="srd19-gnb-search__contents">
        <button
          type="button"
          className="srd19-gnb-search__close"
          onClick={onClose}
          aria-label="Close Search"
        >
          <CloseIcon className="icon" />
        </button>

        <form
          className="srd19-gnb-search__form"
          role="search"
          onSubmit={handleSubmit}
        >
          <button
            type="submit"
            className="srd19-gnb-search__btn-search"
            aria-label="Search"
          >
            <SearchIcon className="icon" />
          </button>
          <input
            ref={inputRef}
            type="text"
            name="search"
            className="srd19-gnb-search__input"
            aria-label="Search"
            placeholder="Galaxy Z Fold7"
            maxLength={150}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button
              type="button"
              className="srd19-gnb-search__clear"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
            >
              Clear
            </button>
          )}
        </form>

        <div className="srd19-gnb-search__result-wrap">
          <div className="srd19-gnb-search__searches">
            {trimmed ? (
              <div className="srd19-gnb-search__list-wrap">
                <p className="srd19-gnb-search__list-title">
                  {matchingTerms.length > 0
                    ? "Suggested searches"
                    : "No suggestions"}
                </p>
                {matchingTerms.length > 0 && (
                  <ul className="srd19-gnb-search__list" role="list">
                    {matchingTerms.map((term) => (
                      <li key={term}>
                        <button
                          type="button"
                          className="srd19-gnb-search__tag"
                          onClick={() => setQuery(term)}
                        >
                          {term}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : (
              <>
                <div className="srd19-gnb-search__list-wrap">
                  <p className="srd19-gnb-search__list-title">
                    Popular searches
                  </p>
                  <ul className="srd19-gnb-search__list" role="list">
                    {POPULAR_SEARCHES.map((term) => (
                      <li key={term}>
                        <button
                          type="button"
                          className="srd19-gnb-search__tag"
                          onClick={() => setQuery(term)}
                        >
                          {term}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                {recentSearches.length > 0 && (
                  <div className="srd19-gnb-search__list-wrap">
                    <p className="srd19-gnb-search__list-title">
                      Recent searches
                    </p>
                    <ul className="srd19-gnb-search__list" role="list">
                      {recentSearches.map((term) => (
                        <li key={term}>
                          <button
                            type="button"
                            className="srd19-gnb-search__tag"
                            onClick={() => setQuery(term)}
                          >
                            {term}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="srd19-gnb-search__thumb">
            <p className="srd19-gnb-search__thumb-title">
              {trimmed ? "Related products" : "Recommended"}
            </p>
            {matchingProducts.length === 0 ? (
              <p className="srd19-gnb-search__empty">
                No matching Samsung products found for "{query}".
              </p>
            ) : (
              <ul className="srd19-gnb-search__thumb-list" role="list">
                {matchingProducts.slice(0, 4).map((item) => (
                  <li
                    key={item.fullName || item.title}
                    className="srd19-gnb-search__thumb-item"
                  >
                    <SmartLink
                      href={item.href}
                      className="srd19-gnb-search__thumb-card"
                      onClick={onClose}
                    >
                      <div className="srd19-gnb-search__thumb-img">
                        <img src={item.img} alt={item.fullName || item.title} />
                      </div>
                      <div className="srd19-gnb-search__thumb-info">
                        <span className="srd19-gnb-search__thumb-name">
                          {item.fullName || item.title}
                        </span>
                        {item.price && (
                          <span className="srd19-gnb-search__thumb-price">
                            {item.price}
                          </span>
                        )}
                      </div>
                    </SmartLink>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

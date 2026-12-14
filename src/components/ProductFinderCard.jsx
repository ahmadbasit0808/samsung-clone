import React, { useState } from "react";
import SmartLink from "./SmartLink";
import { formatPKR } from "../context/CartContext";

function FiveStars({ rating = 4.5 }) {
  const filled = Math.round(Number(rating) || 0);
  return (
    <span
      className="pf-stars"
      aria-label={`${Number(rating).toFixed(1)} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={`pf-star ${n <= filled ? "is-filled" : ""}`}>
          ★
        </span>
      ))}
    </span>
  );
}

export default function ProductFinderCard({
  product,
  isComparing = false,
  onToggleCompare,
  onStoreLocator,
}) {
  const colors =
    Array.isArray(product.colors) && product.colors.length > 0
      ? product.colors
      : [];
  const storages =
    Array.isArray(product.storageOptions) && product.storageOptions.length > 0
      ? product.storageOptions
      : product.sizeLabel
        ? [product.sizeLabel]
        : [];

  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedStorageIdx, setSelectedStorageIdx] = useState(0);

  const activeColor = colors[selectedColorIdx] || colors[0] || null;
  const sp = Number(product.salePercent || 0);
  const basePrice = product.price != null ? Number(product.price) : null;
  const effectivePrice =
    basePrice != null && sp > 0
      ? Math.round(basePrice * (1 - sp / 100))
      : basePrice;
  const isAvailable =
    product.inStock !== false && !product.retailOnly && effectivePrice != null;

  return (
    <article className="pf-card">
      {/* Subtle Top Row: Compare + Sale / New badge */}
      <div className="pf-card__top">
        {onToggleCompare ? (
          <label className="pf-compare">
            <input
              type="checkbox"
              checked={isComparing}
              onChange={() => onToggleCompare(product.sku)}
            />
            <span>Compare</span>
          </label>
        ) : (
          <span />
        )}

        {sp > 0 ? (
          <span className="pf-badge pf-badge--sale">{sp}% OFF</span>
        ) : product.isNew ? (
          <span className="pf-badge">New</span>
        ) : null}
      </div>

      {/* Product Image */}
      <SmartLink
        href={
          product.learnMoreHref ||
          `/pk/product/${product.slug}?modelCode=${product.sku}`
        }
        className="pf-card__img-wrap"
      >
        <img src={product.img} alt={product.name} loading="lazy" />
      </SmartLink>

      {/* Product Info Body */}
      <div className="pf-card__body">
        <h2 className="pf-card__title">
          <SmartLink
            href={
              product.learnMoreHref ||
              `/pk/product/${product.slug}?modelCode=${product.sku}`
            }
          >
            {product.name}
          </SmartLink>
        </h2>

        {/* 5-Star Rating Row */}
        {product.rating != null && (
          <div className="pf-card__rating">
            <FiveStars rating={product.rating} />
            <strong>{Number(product.rating).toFixed(1)}</strong>
            <span className="pf-card__reviews">
              ({product.reviewCount || 1})
            </span>
          </div>
        )}

        {/* Color Name + Swatches */}
        {colors.length > 0 && (
          <div className="pf-card__colors-block">
            <span className="pf-card__color-name">{activeColor?.name}</span>
            <div className="pf-card__swatches">
              {colors.map((c, idx) => (
                <button
                  key={`${c.name}-${idx}`}
                  type="button"
                  className={`pf-swatch ${idx === selectedColorIdx ? "is-active" : ""}`}
                  onClick={() => setSelectedColorIdx(idx)}
                  aria-label={`Select color ${c.name}`}
                  title={c.name}
                >
                  <span style={{ backgroundColor: c.hex }} />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Storage / Size Chips */}
        {storages.length > 0 && (
          <div className="pf-card__storages">
            {storages.map((st, idx) => (
              <button
                key={`${st}-${idx}`}
                type="button"
                className={`pf-storage-chip ${idx === selectedStorageIdx ? "is-active" : ""}`}
                onClick={() => setSelectedStorageIdx(idx)}
              >
                {st}
              </button>
            ))}
          </div>
        )}

        {/* Price */}
        <div className="pf-card__price-wrap">
          {effectivePrice != null ? (
            <>
              {sp > 0 && basePrice != null && (
                <span className="pf-card__price-old">
                  {formatPKR(basePrice)}
                </span>
              )}
              <p className="pf-card__price">{formatPKR(effectivePrice)}</p>
            </>
          ) : (
            <p className="pf-card__price pf-card__price--retail">
              Where to buy
            </p>
          )}
          {product.inStock === false && !product.retailOnly && (
            <span className="pf-card__oos">Out of stock</span>
          )}
        </div>

        {/* Stacked Full-Width Pill Actions: Buy + Learn more */}
        <div className="pf-card__actions">
          {isAvailable ? (
            <SmartLink
              href={
                product.buyHref ||
                `/pk/buy/${product.slug}?modelCode=${product.sku}`
              }
              className="pf-btn pf-btn--primary"
            >
              Buy
            </SmartLink>
          ) : onStoreLocator && product.retailOnly ? (
            <button
              type="button"
              className="pf-btn pf-btn--primary"
              onClick={() => onStoreLocator(product)}
            >
              Where to buy
            </button>
          ) : (
            <SmartLink
              href={
                product.buyHref ||
                `/pk/buy/${product.slug}?modelCode=${product.sku}`
              }
              className="pf-btn pf-btn--primary"
            >
              View options
            </SmartLink>
          )}

          <SmartLink
            href={
              product.learnMoreHref ||
              `/pk/product/${product.slug}?modelCode=${product.sku}`
            }
            className="pf-btn pf-btn--outlined"
          >
            Learn more
          </SmartLink>
        </div>
      </div>
    </article>
  );
}

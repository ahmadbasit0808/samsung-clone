import React from 'react';
import SmartLink from './SmartLink';
import { RECOMMENDED_PRODUCTS } from '../data/samsungData';
import { useHorizontalCarousel } from '../hooks/useHorizontalCarousel';
import { CarouselArrowIcon, PrevChevronIcon, NextChevronIcon } from './Icons';

export default function ProductCarousel() {
  const {
    trackRef,
    progress,
    canPrev,
    canNext,
    syncScrollState,
    scrollByStep,
  } = useHorizontalCarousel(RECOMMENDED_PRODUCTS.length);

  return (
    <section className="co78-recommended-product-carousel bg-white">
      <div className="co78-recommended-product-carousel__inner">
        <h2 className="co78-recommended-product-carousel__headline">
          Recommended for you
        </h2>

        <div className="co78-recommended-product-carousel__content">
          <div className="co78-carousel-viewport">
            <div
              ref={trackRef}
              className="co78-recommended-product-carousel__list-inner"
              role="list"
              onScroll={syncScrollState}
            >
              {RECOMMENDED_PRODUCTS.map((product) => (
                <article
                  key={product.modelCode}
                  className="co78-recommended-product-carousel__item"
                  role="listitem"
                >
                  <SmartLink
                    href={product.href}
                    className="co78-recommended-product-carousel__image-link"
                    aria-label={product.fullName}
                  >
                    <div className="co78-recommended-product-carousel__image">
                      <picture>
                        <source media="(max-width: 767px)" srcSet={product.mobileImg} />
                        <img
                          src={product.img}
                          alt={product.alt}
                          loading="lazy"
                        />
                      </picture>
                    </div>
                  </SmartLink>

                  <div className="co78-recommended-product-carousel__name-wrap">
                    <SmartLink
                      href={product.href}
                      className="co78-recommended-product-carousel__name"
                      title={product.fullName}
                    >
                      {product.displayName}
                    </SmartLink>
                  </div>

                  <div className="co78-recommended-product-carousel__price">
                    <strong>{product.price}</strong>
                  </div>
                </article>
              ))}
            </div>

            <div className="screen-indicator-wrap">
              <button
                type="button"
                className="screen-indicator screen-indicator--prev"
                disabled={!canPrev}
                onClick={() => scrollByStep('prev')}
                aria-label="Previous"
              >
                <PrevChevronIcon className="icon" />
              </button>
              <button
                type="button"
                className="screen-indicator screen-indicator--next"
                disabled={!canNext}
                onClick={() => scrollByStep('next')}
                aria-label="Next"
              >
                <NextChevronIcon className="icon" />
              </button>
            </div>
          </div>

          <div className="progressbar-indicator">
            <div className="progressbar-indicator__inner">
              <div className="progressbar-indicator__bar">
                <span
                  className="progressbar-indicator__bar-fill"
                  style={{ transform: `scaleX(${Math.max(0.14, progress)})` }}
                />
              </div>
              <div className="progressbar-indicator__arrow-wrap">
                <button
                  type="button"
                  className="progressbar-indicator__arrow"
                  disabled={!canPrev}
                  onClick={() => scrollByStep('prev')}
                  aria-label="Previous"
                >
                  <CarouselArrowIcon direction="prev" />
                </button>
                <button
                  type="button"
                  className="progressbar-indicator__arrow"
                  disabled={!canNext}
                  onClick={() => scrollByStep('next')}
                  aria-label="Next"
                >
                  <CarouselArrowIcon direction="next" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

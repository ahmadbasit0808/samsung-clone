import React, { useRef } from 'react';
import SmartLink from './SmartLink';
import { PrevChevronIcon, NextChevronIcon } from './Icons';

export default function FeatureCards({ category, cards }) {
  const listRef = useRef(null);

  const scrollCards = (dir) => {
    const el = listRef.current;
    if (!el) return;
    const step = Math.max(260, el.clientWidth * 0.78);
    el.scrollBy({ left: dir === 'next' ? step : -step, behavior: 'smooth' });
  };

  return (
    <section
      className="co73-feature-cards bg-white co73-feature-cards--column-4"
      data-pnz-value={category}
    >
      <div className="co73-feature-cards__wrap">
        <div className="co73-feature-cards__list" role="list" ref={listRef}>
          {cards.map((card) => (
            <div
              key={card.title}
              className="co73-feature-cards__item"
              role="listitem"
            >
              <SmartLink
                href={card.href}
                className="co73-feature-cards__link"
                aria-label={card.ariaLabel}
              >
                <div className="co73-feature-cards__image">
                  <img src={card.img} alt={card.title} loading="lazy" />
                </div>
                <div className="co73-feature-cards__text-wrap">
                  <p className="co73-feature-cards__headline">{card.title}</p>
                  <span className="cta cta--contained cta--black">
                    {card.ctaLabel}
                  </span>
                </div>
              </SmartLink>
            </div>
          ))}
        </div>

        <div className="screen-indicator-wrap co73-mobile-nav">
          <button
            type="button"
            className="screen-indicator screen-indicator--prev"
            onClick={() => scrollCards('prev')}
            aria-label="Previous"
          >
            <PrevChevronIcon className="icon" />
          </button>
          <button
            type="button"
            className="screen-indicator screen-indicator--next"
            onClick={() => scrollCards('next')}
            aria-label="Next"
          >
            <NextChevronIcon className="icon" />
          </button>
        </div>
      </div>
    </section>
  );
}

import React from "react";
import SmartLink from "./SmartLink";
import { EXPLORE_STORIES } from "../data/samsungData";
import { useHorizontalCarousel } from "../hooks/useHorizontalCarousel";
import { CarouselArrowIcon, PrevChevronIcon, NextChevronIcon } from "./Icons";

export default function ExploreCarousel() {
  const {
    trackRef,
    progress,
    canPrev,
    canNext,
    syncScrollState,
    scrollByStep,
  } = useHorizontalCarousel(EXPLORE_STORIES.length);

  return (
    <section className="co75-explore-carousel bg-white">
      <div className="co75-explore-carousel__inner">
        <h2 className="co75-explore-carousel__headline">Explore the Stories</h2>

        <div className="co75-explore-carousel__content">
          <div className="co75-carousel-viewport">
            <div
              ref={trackRef}
              className="co75-explore-carousel__list-inner"
              role="list"
              onScroll={syncScrollState}
            >
              {EXPLORE_STORIES.map((story) => (
                <div
                  key={story.name}
                  className="co75-explore-carousel__item"
                  role="listitem"
                >
                  <SmartLink
                    href={story.href}
                    className="co75-explore-carousel__image-link"
                    aria-label={story.ariaLabel}
                  >
                    <div className="co75-explore-carousel__image">
                      <picture>
                        <source
                          media="(max-width: 767px)"
                          srcSet={story.mobileImg}
                        />
                        <img src={story.img} alt={story.name} loading="lazy" />
                      </picture>
                    </div>
                  </SmartLink>
                  <SmartLink
                    href={story.href}
                    className="co75-explore-carousel__name-wrap"
                    aria-label={story.ariaLabel}
                  >
                    <p className="co75-explore-carousel__name">{story.name}</p>
                  </SmartLink>
                </div>
              ))}
            </div>

            <div className="screen-indicator-wrap">
              <button
                type="button"
                className="screen-indicator screen-indicator--prev"
                disabled={!canPrev}
                onClick={() => scrollByStep("prev")}
                aria-label="Previous"
              >
                <PrevChevronIcon className="icon" />
              </button>
              <button
                type="button"
                className="screen-indicator screen-indicator--next"
                disabled={!canNext}
                onClick={() => scrollByStep("next")}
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
                  style={{ transform: `scaleX(${Math.max(0.5, progress)})` }}
                />
              </div>
              <div className="progressbar-indicator__arrow-wrap">
                <button
                  type="button"
                  className="progressbar-indicator__arrow"
                  disabled={!canPrev}
                  onClick={() => scrollByStep("prev")}
                  aria-label="Previous"
                >
                  <CarouselArrowIcon direction="prev" />
                </button>
                <button
                  type="button"
                  className="progressbar-indicator__arrow"
                  disabled={!canNext}
                  onClick={() => scrollByStep("next")}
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

import React from "react";
import SmartLink from "./SmartLink";
import { HERO_DATA } from "../data/samsungData";

export default function HeroSection() {
  return (
    <section
      id="kv"
      className="hd08-hero-kv-home bg-white hd08-hero-kv-home--text-black"
    >
      <div className="hd08-hero-kv-home__inner">
        <div className="hd08-hero-kv-home__bg">
          <picture className="hd08-hero-kv-home__picture">
            <source media="(max-width: 767px)" srcSet={HERO_DATA.mobileImg} />
            <source media="(min-width: 768px)" srcSet={HERO_DATA.desktopImg} />
            <img
              src={HERO_DATA.desktopImg}
              alt={HERO_DATA.alt}
              fetchPriority="high"
            />
          </picture>
        </div>

        <div className="hd08-hero-kv-home__contents">
          <div className="hd08-hero-kv-home__text-wrap">
            <h2 className="hd08-hero-kv-home__headline">
              <span className="sr-only">{HERO_DATA.title}</span>
            </h2>
            <div className="hd08-hero-kv-home__cta-wrap">
              {HERO_DATA.ctas.map((cta) => (
                <SmartLink
                  key={cta.label}
                  className={`cta ${
                    cta.variant === "underline"
                      ? "cta--underline-v2"
                      : "cta--outlined"
                  } cta--black`}
                  href={cta.href}
                  aria-label={cta.label}
                >
                  {cta.label}
                </SmartLink>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

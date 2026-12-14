import React, { useRef, useState, useEffect } from "react";
import SmartLink from "./SmartLink";
import { PlayIcon, PauseIcon } from "./Icons";

export default function FeatureKV({ data }) {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const wasInViewRef = useRef(false);
  const userPausedRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth <= 767 : false,
  );

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const onChange = (e) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const videoSrc = isMobile ? data.mobileVideo : data.desktopVideo;

  // Play once completely each time the user scrolls into view (no continuous loop).
  useEffect(() => {
    if (!videoSrc || videoFailed) return;
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const inView = Boolean(entry?.isIntersecting);
        const justEntered = inView && !wasInViewRef.current;
        wasInViewRef.current = inView;

        const vid = videoRef.current;
        if (!vid) return;

        if (
          justEntered &&
          !userPausedRef.current &&
          (vid.paused || vid.ended)
        ) {
          if (vid.ended) {
            vid.currentTime = 0;
          }
          vid
            .play()
            .then(() => setIsPlaying(true))
            .catch(() => {});
        }
        // When scrolling out of view, do NOT pause: let the current play finish completely.
      },
      { threshold: 0.35 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [videoSrc, videoFailed]);

  const handleVideoEnded = () => {
    setIsPlaying(false);
  };

  const togglePlay = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused || vid.ended) {
      userPausedRef.current = false;
      if (vid.ended) {
        vid.currentTime = 0;
      }
      vid
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    } else {
      userPausedRef.current = true;
      vid.pause();
      setIsPlaying(false);
    }
  };

  const isWhite = data.theme === "white";
  const isRight = data.desktopAlign === "middle-right";
  const ctaThemeClass = isWhite ? "cta--white" : "cta--black";

  return (
    <section
      ref={sectionRef}
      className={`co76-feature-kv bg-white co76-feature-kv--text-${data.theme} co76-feature-kv--text-align-desktop-${data.desktopAlign}`}
      data-pnz-value={data.category}
    >
      <div className="co76-feature-kv__container">
        <div className="co76-feature-kv__inner">
          <SmartLink
            href={data.primaryHref}
            className="co76-feature-kv__bg-link"
            aria-label={data.headline || data.alt}
          />

          <div className="co76-feature-kv__background-media-wrap">
            {videoSrc && !videoFailed ? (
              <video
                key={videoSrc}
                ref={videoRef}
                className="co76-feature-kv__video"
                src={videoSrc}
                muted
                playsInline
                preload="auto"
                poster={isMobile ? data.mobileImg : data.desktopImg}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={handleVideoEnded}
                onError={() => setVideoFailed(true)}
              />
            ) : (
              <picture className="co76-feature-kv__picture">
                <source media="(max-width: 767px)" srcSet={data.mobileImg} />
                <source media="(min-width: 768px)" srcSet={data.desktopImg} />
                <img src={data.desktopImg} alt={data.alt} loading="lazy" />
              </picture>
            )}
          </div>

          <div
            className={`co76-feature-kv__text-wrap ${
              isRight ? "is-right" : "is-left"
            } ${data.bakedInHeadline ? "is-baked-headline" : ""}`}
          >
            {!data.bakedInHeadline && (
              <>
                <h2 className="co76-feature-kv__headline">{data.headline}</h2>
                {data.description && (
                  <p className="co76-feature-kv__desc">{data.description}</p>
                )}
              </>
            )}

            <div className="co76-feature-kv__cta-wrap">
              {data.ctas.map((cta) => (
                <SmartLink
                  key={cta.label}
                  className={`cta ${
                    cta.variant === "underline"
                      ? "cta--underline-v2"
                      : "cta--outlined"
                  } ${ctaThemeClass}`}
                  href={cta.href}
                  aria-label={cta.label}
                >
                  {cta.label}
                </SmartLink>
              ))}
            </div>
          </div>

          {data.desktopVideo && !videoFailed && (
            <button
              type="button"
              className="co76-feature-kv__video-toggle"
              onClick={togglePlay}
              aria-label={isPlaying ? "Pause video" : "Play video"}
            >
              {isPlaying ? (
                <PauseIcon className="icon" />
              ) : (
                <PlayIcon className="icon" />
              )}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

import React, { useState } from "react";
import SmartLink from "./SmartLink";
import {
  FOOTER_COLUMNS,
  FOOTER_LEGAL_LINKS,
  SOCIAL_LINKS,
} from "../data/samsungData";
import {
  OpenDownIcon,
  OutlinkIcon,
  FacebookIcon,
  TwitterIcon,
  InstagramIcon,
  YoutubeIcon,
  WhatsappIcon,
} from "./Icons";

const SOCIAL_ICON_MAP = {
  facebook: FacebookIcon,
  twitter: TwitterIcon,
  instagram: InstagramIcon,
  youtube: YoutubeIcon,
  whatsapp: WhatsappIcon,
};

export default function Footer() {
  const [openCategories, setOpenCategories] = useState({});

  const toggleCategory = (title) => {
    setOpenCategories((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  return (
    <footer className="footer">
      <div className="footer__container">
        <div className="footer-column">
          <h2 className="sr-only">Footer Navigation</h2>
          {FOOTER_COLUMNS.map((column, colIdx) => (
            <div key={colIdx} className="footer-column__item">
              {column.map((category) => {
                const isOpen = !!openCategories[category.title];
                return (
                  <div
                    key={category.title}
                    className={`footer-category ${isOpen ? "is-open" : ""}`}
                  >
                    <h3 className="footer-category__title">{category.title}</h3>
                    <button
                      type="button"
                      className="footer-category__anchor"
                      aria-expanded={isOpen}
                      aria-label={`Toggle ${category.title}`}
                      onClick={() => toggleCategory(category.title)}
                    >
                      <OpenDownIcon
                        className={`icon ${isOpen ? "is-rotated" : ""}`}
                      />
                    </button>

                    <div className="footer-category__list-wrap">
                      <ul className="footer-category__list" role="list">
                        {category.links.map((link) => (
                          <li
                            key={link.text}
                            className="footer-category__item"
                            role="listitem"
                          >
                            <SmartLink
                              className={`footer-category__link ${link.external ? "new-window" : ""}`}
                              href={link.href}
                              target={link.external ? "_blank" : undefined}
                              rel={
                                link.external
                                  ? "noreferrer noopener"
                                  : undefined
                              }
                            >
                              <span>{link.text}</span>
                              {link.external && (
                                <OutlinkIcon className="icon" />
                              )}
                            </SmartLink>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div className="footer-bottom">
          <div className="footer-copyright-wrap">
            <p className="footer-copyright">
              Copyright© 1995-2026 Samsung. All rights reserved.
            </p>
            <span className="footer-language__anchor footer-language--mobile">
              Pakistan/English
            </span>
          </div>

          <div className="footer-language-wrap">
            <div className="footer-bottom-left">
              <span className="footer-language__anchor footer-language--desktop">
                Pakistan/English
              </span>
              {FOOTER_LEGAL_LINKS.length > 0 && (
                <ul className="footer-terms__list" role="list">
                  {FOOTER_LEGAL_LINKS.map((item) => (
                    <li
                      key={item.text}
                      className="footer-terms__item"
                      role="listitem"
                    >
                      <SmartLink
                        className="footer-terms__link"
                        href={item.href}
                        target={item.external ? "_blank" : undefined}
                        rel={item.external ? "noreferrer noopener" : undefined}
                      >
                        {item.text}
                      </SmartLink>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="footer-sns">
              <span className="footer-sns__title">Stay in the Loop?</span>
              <ul className="footer-sns__list" role="list">
                {SOCIAL_LINKS.map((soc) => {
                  const IconComponent = SOCIAL_ICON_MAP[soc.id];
                  return (
                    <li
                      key={soc.id}
                      className="footer-sns__item"
                      role="listitem"
                    >
                      <a
                        className="footer-sns__link"
                        href={soc.href}
                        target="_blank"
                        rel="noreferrer noopener"
                        aria-label={`${soc.label} : Open in a New Window`}
                      >
                        <IconComponent className="icon" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

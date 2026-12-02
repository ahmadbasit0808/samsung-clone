import React, { useState, useEffect } from 'react';
import SmartLink from './SmartLink';
import { UpHighestIcon, LiveChatIcon, CloseIcon } from './Icons';

export default function FloatingWidgets() {
  const [showTopBtn, setShowTopBtn] = useState(false);
  const [chatVisible, setChatVisible] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTopBtn(window.scrollY > 320);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {showTopBtn && (
        <button
          type="button"
          className="fab"
          onClick={scrollToTop}
          title="Go to Top"
          aria-label="Go to Top"
        >
          <UpHighestIcon className="fab__icon" />
        </button>
      )}

      {chatVisible && (
        <div className="spr-chat-wrapper">
          {chatOpen && (
            <div className="spr-chat-popover" role="dialog" aria-label="Samsung Live Chat">
              <div className="spr-chat-popover__header">
                <div>
                  <p className="spr-chat-popover__title">Samsung Support</p>
                  <p className="spr-chat-popover__sub">How can we help you today?</p>
                </div>
                <button
                  type="button"
                  className="spr-chat-popover__close"
                  onClick={() => setChatOpen(false)}
                  aria-label="Close chat panel"
                >
                  <CloseIcon className="icon" />
                </button>
              </div>
              <div className="spr-chat-popover__body">
                <p className="spr-chat-popover__msg">
                  Welcome to Samsung Pakistan. Call our toll-free helpline at 0800 72678 or explore our latest deals.
                </p>
                <div className="spr-chat-popover__actions">
                  <SmartLink
                    href="/pk/support/"
                    className="cta cta--contained cta--black"
                    onClick={() => setChatOpen(false)}
                  >
                    Visit Support
                  </SmartLink>
                  <button
                    type="button"
                    className="cta cta--outlined cta--black"
                    onClick={() => setChatOpen(false)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="spr-chat__trigger-container">
            <button
              type="button"
              className="spr-chat__dismiss"
              onClick={() => {
                setChatOpen(false);
                setChatVisible(false);
              }}
              aria-label="Dismiss chat button"
            >
              <CloseIcon className="icon" />
            </button>
            <button
              type="button"
              id="spr-chat__trigger-button"
              className="spr-chat__trigger-button"
              onClick={() => setChatOpen((prev) => !prev)}
              aria-label="Open chat"
              aria-expanded={chatOpen}
            >
              <LiveChatIcon className="icon" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

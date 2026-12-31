import React, { useState, useMemo } from "react";
import SmartLink from "../components/SmartLink";
import { useAdmin } from "../context/AdminContext";
import {
  SUPPORT_POPULAR_SEARCHES,
  SUPPORT_CATEGORIES,
  SUPPORT_TOPICS,
  SUPPORT_EXPLORE_GUIDES,
  SUPPORT_CONTACT_CHANNELS,
} from "../data/s26AndSupportData";
import { SearchIcon, CloseIcon, OpenDownIcon } from "../components/Icons";

export default function SupportPage() {
  const { tickets, recordSupportTicket } = useAdmin();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategoryId, setActiveCategoryId] = useState("mobile");
  const [expandedTopicId, setExpandedTopicId] = useState("warranty");
  const [expandedGuideId, setExpandedGuideId] = useState("maintenance-mode");
  const [repairTicketInput, setRepairTicketInput] = useState("");
  const [repairStatusMsg, setRepairStatusMsg] = useState("");
  const [contactModalChannel, setContactModalChannel] = useState(null);
  const [emailSubmitted, setEmailSubmitted] = useState(false);
  const [submittedRef, setSubmittedRef] = useState("PK-SUP-84920");
  const [supportSubmitError, setSupportSubmitError] = useState("");
  const [isSubmittingSupport, setIsSubmittingSupport] = useState(false);
  const [supportForm, setSupportForm] = useState({
    name: "",
    email: "",
    modelCode: "",
    message: "",
  });

  const allSearchableItems = useMemo(() => {
    const topicItems = SUPPORT_TOPICS.map((t) => ({
      id: `topic-${t.id}`,
      type: "Topic",
      title: t.title,
      body: `${t.desc} ${t.details}`,
    }));
    const categoryFaqs = SUPPORT_CATEGORIES.flatMap((cat) =>
      cat.quickHelp.map((faq, idx) => ({
        id: `faq-${cat.id}-${idx}`,
        type: cat.title,
        title: faq.q,
        body: faq.a,
      })),
    );
    const guides = SUPPORT_EXPLORE_GUIDES.map((g) => ({
      id: `guide-${g.id}`,
      type: "How-to Guide",
      title: g.title,
      body: `${g.desc} ${g.steps}`,
    }));
    return [...topicItems, ...categoryFaqs, ...guides];
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return allSearchableItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.body.toLowerCase().includes(q) ||
          item.type.toLowerCase().includes(q),
      )
      .slice(0, 6);
  }, [searchQuery, allSearchableItems]);

  const activeCategory =
    SUPPORT_CATEGORIES.find((c) => c.id === activeCategoryId) ||
    SUPPORT_CATEGORIES[0];

  const handleTrackRepair = (e) => {
    e.preventDefault();
    const cleaned = repairTicketInput.trim().toUpperCase();
    if (!cleaned) {
      setRepairStatusMsg(
        "Enter a 10-digit Service Request / Job Number (e.g., PK42081930) to check status.",
      );
      return;
    }
    const found = (tickets || []).find((t) => t.id.toUpperCase() === cleaned);
    if (found) {
      setRepairStatusMsg(
        `Ticket ${found.id} (${found.status}): ${found.reply || found.subject} — ${found.city}`,
      );
      return;
    }
    setRepairStatusMsg(
      `Ticket ${cleaned}: Registered at Samsung Service Desk — For live escalation call 0800 72678.`,
    );
  };

  const handleSubmitEmailSupport = async (e) => {
    e.preventDefault();
    if (isSubmittingSupport) return;
    setIsSubmittingSupport(true);
    setSupportSubmitError("");
    try {
      const created = await recordSupportTicket({
        type: "Online Support",
        customer: supportForm.name.trim() || "Website Visitor",
        email: supportForm.email.trim(),
        modelCode: supportForm.modelCode.trim() || "General",
        city: "Pakistan Online Portal",
        subject: supportForm.modelCode
          ? `Support Inquiry (${supportForm.modelCode})`
          : "General Online Inquiry",
        message: supportForm.message.trim(),
      });
      setSubmittedRef(created.id);
      setEmailSubmitted(true);
    } catch (error) {
      setSupportSubmitError(
        error.message || "We could not save your request. Please try again.",
      );
    } finally {
      setIsSubmittingSupport(false);
    }
  };

  return (
    <main id="content" className="inner-page support-page" role="main">
      {/* SU07 Search KV Hero */}
      <section className="su07-hero">
        <div className="pk-container su07-hero__inner">
          <div className="su07-hero__content">
            <p className="su07-hero__eyebrow">We&apos;re here for you</p>
            <h1 className="su07-hero__title">Welcome to Samsung Support</h1>

            <div className="su07-search-box">
              <div className="su07-search-box__input-wrap">
                <SearchIcon className="su07-search-box__icon" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Samsung Support (e.g. Warranty, Smart View, S26, Software update)"
                  aria-label="Search Samsung Support"
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="su07-search-box__clear"
                    aria-label="Clear search"
                    onClick={() => setSearchQuery("")}
                  >
                    <CloseIcon className="icon" />
                  </button>
                )}
              </div>

              {searchQuery.trim() && (
                <div
                  className="su07-search-results"
                  role="region"
                  aria-label="Support search results"
                >
                  {searchResults.length > 0 ? (
                    searchResults.map((res) => (
                      <div key={res.id} className="su07-search-results__item">
                        <span className="su07-search-results__badge">
                          {res.type}
                        </span>
                        <div>
                          <strong>{res.title}</strong>
                          <p>{res.body}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="su07-search-results__empty">
                      No exact match found for &ldquo;{searchQuery}&rdquo;. Try
                      searching &ldquo;Warranty&rdquo;, &ldquo;Battery&rdquo;,
                      or call <strong>0800 72678</strong>.
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="su07-popular">
              <span className="su07-popular__label">Popular Searches:</span>
              <div className="su07-popular__pills">
                {SUPPORT_POPULAR_SEARCHES.map((q) => (
                  <button
                    key={q}
                    type="button"
                    className="su07-popular__pill"
                    onClick={() =>
                      setSearchQuery(
                        q.split(" ")[0] === "Check" ? "Warranty" : q,
                      )
                    }
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="su07-hero__visual">
            <img
              src="/assets/support/home-kv.webp"
              alt="Samsung Support Pakistan"
            />
          </div>
        </div>
      </section>

      {/* Product Support Selector */}
      <section className="support-section">
        <div className="pk-container">
          <header className="support-section__head">
            <h2>Product Support</h2>
            <p>
              Get help, find answers, download software updates, and check model
              care guides.
            </p>
          </header>

          <div
            className="support-cat-grid"
            role="tablist"
            aria-label="Product Support Categories"
          >
            {SUPPORT_CATEGORIES.map((cat) => {
              const active = cat.id === activeCategoryId;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`support-cat-card ${active ? "is-active" : ""}`}
                  onClick={() => setActiveCategoryId(cat.id)}
                >
                  <img
                    src={cat.icon}
                    alt={cat.title}
                    className="support-cat-card__icon"
                  />
                  <div className="support-cat-card__text">
                    <strong>{cat.title}</strong>
                    <span>{cat.subtitle}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="support-cat-detail" role="tabpanel">
            <div className="support-cat-detail__top">
              <div>
                <h3>{activeCategory.title} Help &amp; Guides</h3>
                <p>
                  Common models:{" "}
                  {activeCategory.sampleModels.map((m, idx) => (
                    <span key={m} className="support-model-chip">
                      {m}
                      {idx < activeCategory.sampleModels.length - 1 ? "" : ""}
                    </span>
                  ))}
                </p>
              </div>
              <SmartLink
                href={activeCategory.browseHref}
                className="cta cta--outlined cta--black cta--sm"
              >
                Browse {activeCategory.title}
              </SmartLink>
            </div>

            <div className="support-faq-grid">
              {activeCategory.quickHelp.map((item) => (
                <article key={item.q} className="support-mini-card">
                  <h4>{item.q}</h4>
                  <p>{item.a}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Topics / Find Additional Info */}
      <section className="support-section support-section--alt">
        <div className="pk-container">
          <header className="support-section__head">
            <h2>Topics</h2>
            <p>
              It may be quicker to check for a solution here — select any topic
              for official details.
            </p>
          </header>

          <div className="support-topics-grid">
            {SUPPORT_TOPICS.map((topic) => {
              const isOpen = expandedTopicId === topic.id;
              return (
                <div
                  key={topic.id}
                  className={`support-topic-card ${isOpen ? "is-open" : ""}`}
                >
                  <button
                    type="button"
                    className="support-topic-card__trigger"
                    aria-expanded={isOpen}
                    onClick={() => setExpandedTopicId(isOpen ? null : topic.id)}
                  >
                    <div>
                      <span className="support-topic-card__badge">
                        {topic.badge}
                      </span>
                      <h3>{topic.title}</h3>
                      <p>{topic.desc}</p>
                    </div>
                    <OpenDownIcon className="pdp-chevron" />
                  </button>
                  {isOpen && (
                    <div className="support-topic-card__body">
                      <p>{topic.details}</p>
                      {topic.id === "track-services" && (
                        <form
                          className="support-track-form"
                          onSubmit={handleTrackRepair}
                        >
                          <input
                            type="text"
                            placeholder="Enter Service Ticket (e.g. PK42081930)"
                            value={repairTicketInput}
                            onChange={(e) =>
                              setRepairTicketInput(e.target.value)
                            }
                          />
                          <button
                            type="submit"
                            className="cta cta--contained cta--black cta--sm"
                          >
                            Check Status
                          </button>
                        </form>
                      )}
                      {topic.id === "track-services" && repairStatusMsg && (
                        <p className="support-track-msg">{repairStatusMsg}</p>
                      )}
                      {topic.id === "account-security" && (
                        <SmartLink
                          href="/pk/signin"
                          className="cta cta--underline cta--black"
                        >
                          Go to Samsung Account Sign In
                        </SmartLink>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Explore How-To Guides */}
      <section className="support-section">
        <div className="pk-container">
          <header className="support-section__head">
            <h2>Explore</h2>
            <p>
              How-to guides that help you do more securely with your Samsung
              Galaxy &amp; TV devices.
            </p>
          </header>

          <div className="support-explore-grid">
            {SUPPORT_EXPLORE_GUIDES.map((guide) => {
              const open = expandedGuideId === guide.id;
              return (
                <article key={guide.id} className="support-explore-card">
                  <h3>{guide.title}</h3>
                  <p>{guide.desc}</p>
                  {open && (
                    <p className="support-explore-card__steps">{guide.steps}</p>
                  )}
                  <button
                    type="button"
                    className="cta cta--underline cta--black"
                    onClick={() => setExpandedGuideId(open ? null : guide.id)}
                  >
                    {open ? "Hide steps" : "Learn more"}
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact Info */}
      <section className="support-section support-section--alt">
        <div className="pk-container">
          <header className="support-section__head">
            <h2>Contact Info</h2>
            <p>
              Need personalized assistance in Pakistan? Choose how you want to
              reach us.
            </p>
          </header>

          <div className="support-contact-grid">
            {SUPPORT_CONTACT_CHANNELS.map((ch) => (
              <div key={ch.id} className="support-contact-card">
                <span className="support-contact-card__badge">{ch.badge}</span>
                <h3>{ch.title}</h3>
                <p>{ch.desc}</p>
                <p className="support-contact-card__info">{ch.info}</p>
                <button
                  type="button"
                  className="cta cta--contained cta--black cta--sm"
                  onClick={() => {
                    setEmailSubmitted(false);
                    setContactModalChannel(ch);
                  }}
                >
                  {ch.primaryAction}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Support Channel Detail / Email Modal */}
      {contactModalChannel && (
        <div
          className="samsung-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={contactModalChannel.title}
          onClick={() => setContactModalChannel(null)}
        >
          <div className="layer-popup" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="layer-popup__close"
              aria-label="Close modal"
              onClick={() => setContactModalChannel(null)}
            >
              <CloseIcon className="icon" />
            </button>
            <p className="layer-popup__title">{contactModalChannel.title}</p>
            <p className="layer-popup__desc">{contactModalChannel.info}</p>

            {contactModalChannel.id === "online" ? (
              emailSubmitted ? (
                <div className="support-modal-success">
                  <p>
                    Thank you! Your Samsung Pakistan Support inquiry has been
                    logged under{" "}
                    <strong>{supportForm.email || "your account"}</strong>.
                    Reference ID: <strong>{submittedRef}</strong>.
                  </p>
                  <button
                    type="button"
                    className="cta cta--contained cta--black"
                    onClick={() => setContactModalChannel(null)}
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form
                  className="support-modal-form"
                  onSubmit={handleSubmitEmailSupport}
                >
                  <input
                    type="text"
                    required
                    placeholder="Full Name"
                    value={supportForm.name}
                    onChange={(e) =>
                      setSupportForm((f) => ({ ...f, name: e.target.value }))
                    }
                  />
                  <input
                    type="email"
                    required
                    placeholder="Email Address"
                    value={supportForm.email}
                    onChange={(e) =>
                      setSupportForm((f) => ({ ...f, email: e.target.value }))
                    }
                  />
                  <input
                    type="text"
                    placeholder="Product Model Code (e.g. SM-S948B)"
                    value={supportForm.modelCode}
                    onChange={(e) =>
                      setSupportForm((f) => ({
                        ...f,
                        modelCode: e.target.value,
                      }))
                    }
                  />
                  <textarea
                    rows="3"
                    required
                    placeholder="How can Samsung Support assist you?"
                    value={supportForm.message}
                    onChange={(e) =>
                      setSupportForm((f) => ({ ...f, message: e.target.value }))
                    }
                  />
                  {supportSubmitError && (
                    <p className="cart-voucher-error" role="alert">
                      {supportSubmitError}
                    </p>
                  )}
                  <div className="layer-popup__cta-wrap">
                    <button
                      type="submit"
                      className="cta cta--contained cta--black"
                      disabled={isSubmittingSupport}
                    >
                      {isSubmittingSupport ? "Sending..." : "Send Email Request"}
                    </button>
                    <button
                      type="button"
                      className="cta cta--outlined cta--black"
                      onClick={() => setContactModalChannel(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )
            ) : (
              <div className="layer-popup__cta-wrap">
                {contactModalChannel.id === "call" ? (
                  <a
                    href="tel:080072678"
                    className="cta cta--contained cta--black"
                  >
                    Call 0800 72678 Now
                  </a>
                ) : null}
                <button
                  type="button"
                  className="cta cta--outlined cta--black"
                  onClick={() => setContactModalChannel(null)}
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

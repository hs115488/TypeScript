import { useEffect, useMemo, useState } from "react";
import "./App.css";
import {
  generateListingKit,
  PRICING,
  PROPERTY_TYPES,
  SAMPLE_INPUT,
  SUCCESS_STORIES,
  VIBE_PRESETS,
  type ListingInput,
  type ListingKit,
} from "./data";

const HERO_IMG =
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2000&q=80";
const CTA_IMG =
  "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1800&q=80";

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden>
      <svg viewBox="0 0 24 24" fill="none">
        <path
          d="M5 18V9.2L12 5l7 4.2V18H5z"
          stroke="#E8C47A"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M10 18v-4h4v4"
          stroke="#E8C47A"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function App() {
  const [input, setInput] = useState<ListingInput>(SAMPLE_INPUT);
  const [kit, setKit] = useState<ListingKit | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  const canGenerate = useMemo(
    () => input.city.trim().length > 1 && input.propertyName.trim().length > 1,
    [input.city, input.propertyName],
  );

  function update<K extends keyof ListingInput>(key: K, value: ListingInput[K]) {
    setInput((prev) => ({ ...prev, [key]: value }));
  }

  async function runGenerate() {
    if (!canGenerate || busy) return;
    setBusy(true);
    setKit(null);
    document.getElementById("studio-result")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    // Simulate model latency so the studio feels like a real product pass.
    await new Promise((r) => setTimeout(r, 1600));
    setKit(generateListingKit(input));
    setBusy(false);
  }

  function loadSample() {
    setInput(SAMPLE_INPUT);
    setBusy(true);
    setKit(null);
    window.setTimeout(() => {
      setKit(generateListingKit(SAMPLE_INPUT));
      setBusy(false);
    }, 700);
  }

  function checkout(plan: string) {
    setToast(`${plan} checkout is wired for Stripe next — kit export is ready in the studio.`);
  }

  function copyText(label: string, text: string) {
    void navigator.clipboard.writeText(text).then(() => {
      setToast(`${label} copied`);
    });
  }

  return (
    <div className="shell">
      <header className="nav">
        <a className="brand" href="#top">
          <BrandMark />
          Lodgewright
        </a>
        <nav className="nav-links">
          <a href="#patterns">Playbook</a>
          <a href="#why">Why it wins</a>
          <a href="#studio">Studio</a>
          <a href="#pricing">Pricing</a>
          <a className="btn btn-primary" href="#studio">
            Open studio
          </a>
        </nav>
      </header>

      <main id="top">
        <section className="hero" aria-label="Lodgewright hero">
          <div className="hero-media">
            <img
              src={HERO_IMG}
              alt="Sunlit short-term rental living room with warm wood and linen"
            />
            <div className="hero-veil" />
          </div>
          <div className="hero-copy">
            <h1 className="hero-brand">Lodgewright</h1>
            <p className="hero-line">
              Turn rough phone photos into a guest-ready listing — enhanced shots,
              booking copy, and pricing in one pass.
            </p>
            <div className="hero-actions">
              <a className="btn btn-amber" href="#studio">
                Build a listing kit
              </a>
              <button className="btn btn-ghost" type="button" onClick={loadSample}>
                See a sample kit
              </button>
            </div>
          </div>
        </section>

        <section className="section" id="patterns">
          <div className="section-narrow">
            <span className="section-kicker">Millionaire builder pattern</span>
            <h2>What the winners actually shipped</h2>
            <p className="section-lead">
              The clearest seven-figure indie products replace an expensive
              professional with niche AI, charge credits, and make results
              shareable. Lodgewright follows that exact wedge for short-term
              rental hosts.
            </p>
            <div className="pattern-grid">
              {SUCCESS_STORIES.map((story) => (
                <article className="pattern-item" key={story.founder}>
                  <h3>{story.founder}</h3>
                  <p>{story.products}</p>
                  <span className="rev">{story.revenue}</span>
                  <p style={{ marginTop: "0.65rem" }}>{story.lesson}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="why">
          <div className="section-narrow why-grid">
            <div className="why-copy">
              <span className="section-kicker">The opportunity</span>
              <h2>Same playbook. Less crowded buyer.</h2>
              <p className="section-lead">
                Pro Airbnb photography runs $150–$500 per shoot. AI photo tools
                already sell for $25–$60 a listing — and hosts still pay writers
                and guess at pricing. Lodgewright sells the full kit: compliant
                photo passes, listing copy, welcome note, and rate guidance.
              </p>
              <p className="section-lead" style={{ marginBottom: 0 }}>
                Differentiator vs HeadshotPro/PhotoAI: B2B-ish recurring use
                (portfolio hosts refresh seasonally), policy-safe edits, and a
                deliverable hosts paste straight into Airbnb/Vrbo.
              </p>
            </div>
            <div className="stat-stack">
              <div className="stat">
                <strong>5.5M+</strong>
                <span>Airbnb hosts in the addressable market</span>
              </div>
              <div className="stat">
                <strong>$4.2B</strong>
                <span>Vacation rental photography market (2025)</span>
              </div>
              <div className="stat">
                <strong>10×</strong>
                <span>Cheaper than a typical pro shoot — with copy included</span>
              </div>
            </div>
          </div>
        </section>

        <section className="section studio" id="studio">
          <div className="section-narrow">
            <span className="section-kicker">Studio</span>
            <h2>Generate a listing kit</h2>
            <p className="section-lead">
              Demo mode uses an on-device listing engine with sample photo
              treatments. Wire a vision model + Stripe to go live — the product
              surface is already here.
            </p>

            <div className="studio-layout">
              <form
                className="panel form-grid"
                onSubmit={(e) => {
                  e.preventDefault();
                  void runGenerate();
                }}
              >
                <label>
                  Property name
                  <input
                    value={input.propertyName}
                    onChange={(e) => update("propertyName", e.target.value)}
                    placeholder="Cedar & Clay Loft"
                  />
                </label>
                <label>
                  City
                  <input
                    value={input.city}
                    onChange={(e) => update("city", e.target.value)}
                    placeholder="Asheville, NC"
                  />
                </label>
                <label>
                  Property type
                  <select
                    value={input.propertyType}
                    onChange={(e) =>
                      update("propertyType", e.target.value as ListingInput["propertyType"])
                    }
                  >
                    {PROPERTY_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="row-2">
                  <label>
                    Bedrooms
                    <input
                      type="number"
                      min={0}
                      max={12}
                      value={input.bedrooms}
                      onChange={(e) => update("bedrooms", Number(e.target.value))}
                    />
                  </label>
                  <label>
                    Bathrooms
                    <input
                      type="number"
                      min={1}
                      max={12}
                      step={0.5}
                      value={input.bathrooms}
                      onChange={(e) => update("bathrooms", Number(e.target.value))}
                    />
                  </label>
                </div>
                <div className="row-2">
                  <label>
                    Max guests
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={input.maxGuests}
                      onChange={(e) => update("maxGuests", Number(e.target.value))}
                    />
                  </label>
                  <label>
                    Nightly goal ($)
                    <input
                      type="number"
                      min={40}
                      max={2000}
                      value={input.nightlyGoal}
                      onChange={(e) => update("nightlyGoal", Number(e.target.value))}
                    />
                  </label>
                </div>
                <label>
                  Vibe
                  <input
                    value={input.vibe}
                    onChange={(e) => update("vibe", e.target.value)}
                    placeholder="Quiet design retreat"
                  />
                </label>
                <div className="chip-row" aria-label="Vibe presets">
                  {VIBE_PRESETS.map((v) => (
                    <button
                      key={v}
                      type="button"
                      className={`chip${input.vibe === v ? " active" : ""}`}
                      onClick={() => update("vibe", v)}
                    >
                      {v.split(" ").slice(0, 3).join(" ")}…
                    </button>
                  ))}
                </div>
                <label>
                  Highlights guests should feel
                  <textarea
                    rows={3}
                    value={input.highlights}
                    onChange={(e) => update("highlights", e.target.value)}
                    placeholder="Light, walkability, kitchen…"
                  />
                </label>
                <div className="form-actions">
                  <button className="btn btn-amber" type="submit" disabled={!canGenerate || busy}>
                    {busy ? "Crafting kit…" : "Generate listing kit"}
                  </button>
                  <button className="btn btn-ghost" type="button" onClick={loadSample}>
                    Load sample property
                  </button>
                </div>
              </form>

              <div className="panel panel-light" id="studio-result">
                {busy && (
                  <div className="generating" role="status" aria-live="polite">
                    <div className="pulse" aria-hidden />
                    <div>Enhancing photos · drafting copy · tuning rates</div>
                  </div>
                )}

                {!busy && !kit && (
                  <div className="empty-result">
                    <div>
                      <strong>Your kit lands here</strong>
                      Photo plan, Airbnb-ready copy, welcome note, and pricing —
                      ready to paste.
                    </div>
                  </div>
                )}

                {!busy && kit && (
                  <div>
                    <div className="result-head">
                      <div>
                        <h3>{kit.title}</h3>
                        <p>{kit.subtitle}</p>
                      </div>
                      <div className="score-pill" title="Listing readiness score">
                        <strong>{kit.score}</strong>
                        <span>Ready</span>
                      </div>
                    </div>

                    <div className="photo-grid">
                      {kit.photos.map((photo) => (
                        <article className="photo-card" key={photo.room}>
                          <img src={photo.image} alt={photo.room} loading="lazy" />
                          <div className="photo-meta">
                            <strong>{photo.room}</strong>
                            <p>{photo.afterNote}</p>
                            <p style={{ marginTop: "0.35rem" }}>{photo.compliance}</p>
                          </div>
                        </article>
                      ))}
                    </div>

                    <div className="copy-block">
                      <article>
                        <h4>Listing description</h4>
                        <p>{kit.description}</p>
                        <div style={{ marginTop: "0.75rem" }}>
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => copyText("Description", kit.description)}
                          >
                            Copy description
                          </button>
                        </div>
                      </article>
                      <article>
                        <h4>Bullets</h4>
                        <ul>
                          {kit.bullets.map((b) => (
                            <li key={b}>{b}</li>
                          ))}
                        </ul>
                      </article>
                      <article>
                        <h4>Pricing guidance</h4>
                        <p>{kit.pricing.rationale}</p>
                        <div className="price-inline">
                          <span>${kit.pricing.suggestedNightly}/night</span>
                          <span>+${kit.pricing.weekendBump} weekends</span>
                          <span>{kit.pricing.weeklyDiscount}% weekly</span>
                        </div>
                      </article>
                      <article>
                        <h4>Welcome note</h4>
                        <p>{kit.welcomeNote}</p>
                      </article>
                      <article>
                        <h4>SEO tags</h4>
                        <div className="price-inline">
                          {kit.seoTags.map((tag) => (
                            <span key={tag}>{tag}</span>
                          ))}
                        </div>
                      </article>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="pricing">
          <div className="section-narrow">
            <span className="section-kicker">Pricing</span>
            <h2>Credits, not complexity</h2>
            <p className="section-lead">
              Mirror the PhotoAI / HeadshotPro model: pay per listing kit, upsell
              portfolios. High margin once vision inference is batched.
            </p>
            <div className="pricing-grid">
              {PRICING.map((plan) => (
                <article
                  key={plan.name}
                  className={`price-card${plan.featured ? " featured" : ""}`}
                >
                  <h3>{plan.name}</h3>
                  <div className="amount">
                    ${plan.price}
                    <small> / {plan.credits} kit{plan.credits > 1 ? "s" : ""}</small>
                  </div>
                  <p>{plan.detail}</p>
                  <button
                    type="button"
                    className={`btn ${plan.featured ? "btn-amber" : "btn-primary"}`}
                    onClick={() => checkout(plan.name)}
                  >
                    {plan.cta}
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="cta-band" aria-label="Call to action">
          <img src={CTA_IMG} alt="" />
          <div className="veil" />
          <div className="inner">
            <h2>Ship the listing. Book the weekend.</h2>
            <p>
              One painful spend for hosts. One clear deliverable. The same shape
              as the indie products that crossed seven figures — aimed at a market
              still paying photographers hundreds per shoot.
            </p>
            <a className="btn btn-amber" href="#studio">
              Open the studio
            </a>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="brand">
          <BrandMark />
          Lodgewright
        </div>
        <div>Demo product · sample photo engine · built to monetize with credits</div>
      </footer>

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;

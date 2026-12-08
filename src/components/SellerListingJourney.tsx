import { useEffect, useRef } from "react";
import digitalVideo from "@/assets/marketing-digital.mp4.asset.json";
import digitalPoster from "@/assets/marketing-digital-poster.webp.asset.json";
import printImage from "@/assets/gg-magazine-editorial.webp.asset.json";
import localImage from "@/assets/local-presence-sold-sign.webp.asset.json";

const pillars = [
  {
    title: "Digital Experience",
    image: digitalPoster.url,
    description: "Your home, seen through film, photography, and a tailored digital campaign.",
    highlight: 0,
    stats: [["1.6B", "Monthly Media Impressions"], ["5.7M", "Monthly Search Impressions"], ["7.3M", "Monthly Property Views"], ["21,000", "Monthly Online Client Inquiries"]],
    source: "Sources: Multiple media sources. Engel & Völkers Americas 2025-2026 data.",
  },
  {
    title: "Print & Editorial",
    image: printImage.url,
    description: "Editorial storytelling. Beautiful print. A lasting impression.",
    highlight: 0,
    stats: [["275K", "Readers Per Issue"], ["4", "Issues Per Year"], ["30+", "Countries In Print"], ["5", "Language Editions"]],
    source: "Sources: GG Magazine editorial data, 2026.",
  },
  {
    title: "Local Presence",
    image: localImage.url,
    description: "Austin knowledge and personal relationships, working for your sale.",
    highlight: 3,
    stats: [["50", "Austin Neighborhood Guides"], ["145+", "Market Intelligence Reports"], ["21+", "Years in Austin"], ["200+", "Transactions Closed"]],
    source: "Sources: Echelon Property Group market library and transaction record, 2026.",
  },
];

export default function SellerListingJourney() {
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const update = () => {
      if (visible && !motion.matches) void video.play().catch(() => {});
      else video.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }, { threshold: 0.2 });
    observer.observe(video);
    motion.addEventListener("change", update);
    return () => { observer.disconnect(); motion.removeEventListener("change", update); video.pause(); };
  }, []);

  return (
    <section className="ev-section ev-journey" aria-labelledby="listing-journey-title">
      <div className="ev-container">
        <header className="ev-journey-heading">
          <p className="ev-label">The Journey of a Listing</p>
          <h2 id="listing-journey-title">Three Pillars of Premium Presentation</h2>
        </header>
        <div className="ev-journey-grid">
          {pillars.map((pillar, index) => (
            <article key={pillar.title}>
              <div className="ev-journey-media">
                {index === 0 ? <video ref={videoRef} src={digitalVideo.url} poster={pillar.image} muted loop playsInline controls preload="none" aria-label="Digital Experience listing film" /> : pillar.title === "Print & Editorial" ? <a href="https://www.engelvoelkers.com/gg-magazine/en" target="_blank" rel="noopener noreferrer" aria-label="Read GG Magazine (opens in a new tab)" className="block h-full"><img src={pillar.image} alt="Engel & Völkers GG Magazine editorial presentation" loading="lazy" decoding="async" width={800} height={600} sizes="(max-width: 767px) 100vw, 33vw" /></a> : <a href="https://www.evrealestate.com/en/shops/austin" target="_blank" rel="noopener noreferrer" aria-label="Visit Engel & Völkers Austin (opens in a new tab)" className="block h-full"><img src={pillar.image} alt="Engel & Völkers sold sign outside an Austin home" loading="lazy" decoding="async" width={800} height={600} sizes="(max-width: 767px) 100vw, 33vw" /></a>}
              </div>
              <h3>{pillar.title}</h3>
              <p className="ev-body ev-journey-description">{pillar.description}</p>
              <dl className="ev-journey-highlight">{pillar.stats.filter((_, statIndex) => statIndex === pillar.highlight).map(([value, label]) => <div key={label}><dt className="ev-label">{label}</dt><dd className="ev-serif">{value}</dd></div>)}</dl>
              <details className="ev-journey-details">
                <summary>Explore the reach <span aria-hidden="true">+</span></summary>
                <dl className="ev-journey-stats">{pillar.stats.filter((_, statIndex) => statIndex !== pillar.highlight).map(([value, label]) => <div key={label}><dt className="ev-label">{label}</dt><dd className="ev-serif">{value}</dd></div>)}</dl>
                <p className="ev-footnote">{pillar.source}</p>
              </details>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
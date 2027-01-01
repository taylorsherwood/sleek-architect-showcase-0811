import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Navigation from "@/components/Navigation";
import OptimizedImage from "@/components/OptimizedImage";
import SEOHead from "@/components/SEOHead";
import SchemaMarkup, { createFAQSchema, createBreadcrumbSchema } from "@/components/SchemaMarkup";
import { testimonials } from "@/components/Testimonials";
import taylorAboutHeadshot from "@/assets/taylor-about-headshot.jpg.asset.json";
import heatherAboutHeadshot from "@/assets/heather-rupert-headshot.webp.asset.json";
import crissaAboutHeadshot from "@/assets/crissa-youngblood-headshot.webp.asset.json";
import lakeBandVideo from "@/assets/about-lake-band.mp4.asset.json";
import lakeBandPoster from "@/assets/about-lake-band-poster.jpg.asset.json";
import heroPhoto from "@/assets/about-hero-dusk-house.webp";
import homePhoto from "@/assets/luxury-homes-austin-kitchen.webp";
import landPhoto from "@/assets/community-hill-country.jpg";
import "./About.css";

const Footer = lazy(() => import("@/components/Footer"));

const services = [
  { num: "01", label: "Buying", title: "We find it before Zillow does. Then we tell you what we'd do.", copy: "Private inventory, real due diligence, and an honest read on whether the house is worth the number. Sometimes the best advice is \"keep looking.\"", link: "/buy", cta: "Buying in Austin" },
  { num: "02", label: "Selling", title: "Pricing backed by comps, not compliments.", copy: "We'll tell you what the market will pay, not what you want to hear. Then we put your home in front of buyers who don't scroll listing sites, on MLS or off it.", link: "/sell", cta: "Our selling approach" },
  { num: "03", label: "Investing", title: "Multifamily, land, commercial. Underwritten, not guessed.", copy: "Rent rolls, cap rates, and highest and best use, run before you fall in love with the brochure. If the numbers don't work, you'll hear it first from us.", link: "/invest", cta: "Investment advisory" },
];

const principles = [
  ["01", "Straight answers.", "If the price is wrong, you'll hear it from us before you hear it from the market."],
  ["02", "One phone number.", "Taylor runs the strategy, the team runs the details, and you always know exactly who to call."],
  ["03", "Quiet when it counts.", "Private sales stay private. Your move is not our next Instagram post."],
  ["04", "Local, with reach.", "We know Westlake from West Lake Hills, and Engel & Völkers puts your property in front of buyers far beyond Texas."],
];

const neighborhoods = [
  ["Barton Creek", "barton-creek"], ["West Lake Hills", "westlake-hills"],
  ["Lake Austin", "lake-austin"], ["Tarrytown", "tarrytown"],
  ["Rollingwood", "rollingwood"], ["Spanish Oaks", "spanish-oaks"],
];

const clientQuote = testimonials.find((t) => t.name === "Cameron Miller") ?? testimonials[0];

const LakeBand = () => {
  const ref = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!visible || !video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const attemptPlay = () => { video.play().catch(() => {}); };
    if (video.readyState >= 2) {
      attemptPlay();
    } else {
      video.addEventListener("canplay", attemptPlay, { once: true });
      video.load();
      return () => video.removeEventListener("canplay", attemptPlay);
    }
  }, [visible]);

  return (
    <div className="ev-photo-band" ref={ref}>
      <video
        ref={videoRef}
        className="ev-band-video"
        poster={lakeBandPoster.url}
        muted
        loop
        playsInline
        preload="none"
        aria-label="Aerial film of Lake Austin winding through the hills"
      >
        {visible && <source src={lakeBandVideo.url} type="video/mp4" />}
      </video>
    </div>
  );
};

const About = () => (
  <div className="min-h-screen bg-white">
    <SEOHead fullTitle="About Echelon Property Group | Austin Real Estate Advisory" description="Meet Echelon Property Group, a Taylor Sherwood-led Austin real estate team at Engel & Völkers Austin. Off-market access, straight answers, and advisory for buyers, sellers, and investors." canonical="/about" />
    <SchemaMarkup schema={createBreadcrumbSchema([
      { name: "Home", url: "https://www.echelonpropertygroup.com/" },
      { name: "About", url: "https://www.echelonpropertygroup.com/about" },
    ])} />
    <SchemaMarkup schema={createFAQSchema([
      { question: "Who leads Echelon Property Group?", answer: "Echelon Property Group was founded by Taylor Sherwood, who leads the Austin real estate team and sets the strategy on every client engagement for buyers, sellers, and investors." },
      { question: "Where does Echelon Property Group work?", answer: "Echelon Property Group serves Austin and the Texas Hill Country across Travis, Williamson, and Hays counties, including Barton Creek, West Lake Hills, Lake Austin, Tarrytown, Rollingwood, and Spanish Oaks." },
      { question: "What services does Echelon Property Group offer?", answer: "The team provides buyer representation, seller advisory, off-market property sourcing, investment acquisitions, multifamily and commercial representation, and land brokerage." },
      { question: "Which brokerage supports Echelon Property Group?", answer: "Echelon Property Group is brokered by Engel & Völkers Austin, pairing local advisory with a global real estate network." },
    ])} />
    <Navigation />
    <main className="ev-about">
      <section className="ev-hero" aria-labelledby="about-title">
        <OptimizedImage src={heroPhoto} alt="A modern Austin home at dusk with a lit glass facade and pool" width={1920} height={1279} priority sizes="100vw" className="ev-hero-media" />
        <div className="ev-hero-scrim" aria-hidden="true" />
        <div className="ev-wrap ev-hero-inner">
          <div className="ev-hero-head">
            <p className="ev-kicker">About Echelon Property Group</p>
            <h1 id="about-title">The best houses in Austin don't get listed. <em>They get introduced.</em></h1>
          </div>
          <div className="ev-hero-side">
            <p className="ev-lede">Echelon Property Group is a founder-led team at Engel &amp; Völkers Austin. We work the part of the market you can't search for, and we tell you the truth about the part you can.</p>
            <Link to="/contact" className="ev-btn ev-btn-light">Start a conversation</Link>
          </div>
        </div>
      </section>

      <section className="ev-wrap ev-section" aria-labelledby="about-services-title">
        <div className="ev-split-head">
          <h2 id="about-services-title">Three jobs. All of them done like it's our money.</h2>
          <p className="ev-muted">{"\n"}</p>
        </div>
        <div className="ev-services">
          {services.map((s) => (
            <article key={s.link}>
              <div className="ev-redline" aria-hidden="true" />
              <p className="ev-kicker">{s.num} {s.label}</p>
              <h3>{s.title}</h3>
              <p className="ev-muted">{s.copy}</p>
              <Link to={s.link} className="ev-link">{s.cta}</Link>
            </article>
          ))}
        </div>
      </section>

      <LakeBand />

      <section id="team" className="ev-panel" aria-labelledby="about-founder-title">
        <div className="ev-wrap ev-section ev-founder">
          <OptimizedImage src={taylorAboutHeadshot.url} alt="Taylor Sherwood, founder of Echelon Property Group" width={800} height={1000} />
          <div>
            <p className="ev-kicker">Taylor Sherwood, Founder</p>
            <h2 id="about-founder-title">The hat is real. So is the spreadsheet.</h2>
            <p className="ev-body">Taylor has spent more than a decade in Austin real estate across luxury homes, multifamily, land, fix-and-flips, and commercial deals. That range matters. It means the person pricing your Westlake home also knows what a developer would pay for the lot.</p>
            <p className="ev-body ev-muted">Most of the biggest deals he's closed never touched the MLS. That isn't a sales line. It's how the top of this market works: quietly, between people who trust each other. Taylor sets the strategy on every deal. The team makes sure nothing gets dropped.</p>
            <Link to="/taylor-sherwood" className="ev-link">Meet Taylor Sherwood</Link>
          </div>
        </div>
        <div className="ev-wrap"><div className="ev-team-rule" aria-hidden="true" /></div>
        <div className="ev-wrap ev-section ev-founder ev-founder-second">
          <div>
            <p className="ev-kicker">Heather Rupert, Advisor</p>
            <h2 id="about-heather-title">She spent a decade inside the builder's playbook.</h2>
            <p className="ev-body">Heather joined Echelon Property Group after more than a decade selling new construction across Austin. She has walked hundreds of model homes and learned which upgrades hold value and which ones are just marketing.</p>
            <p className="ev-body ev-muted">That background is the point. She knows how a builder prices a lot, where a contract gives ground, and what a punch list is supposed to catch. She reads the fine print before you sign it.</p>
            <Link to="/contact" className="ev-link">Work with Heather</Link>
          </div>
          <OptimizedImage src={heatherAboutHeadshot.url} alt="Heather Rupert, advisor at Echelon Property Group" width={1188} height={1370} />
        </div>
        <div className="ev-wrap"><div className="ev-team-rule" aria-hidden="true" /></div>
        <div className="ev-wrap ev-section ev-founder ev-founder-third">
          <OptimizedImage src={crissaAboutHeadshot.url} alt="Crissa Youngblood, Marketing Director at Engel & Völkers Austin" width={516} height={516} />
          <div>
            <p className="ev-kicker">Crissa Youngblood, Marketing Director, Engel &amp; Völkers Austin</p>
            <h2 id="about-crissa-title">The story behind every listing.</h2>
            <p className="ev-body">As Marketing Director at Engel &amp; Völkers Austin, Crissa shapes how Echelon Property Group listings reach the market, from photography and film to print and digital campaigns.</p>
            <p className="ev-body ev-muted">She connects each home to the brand's global reach, so every launch looks considered and lands with the right buyers.</p>
            <Link to="/contact" className="ev-link">Talk with our team</Link>
          </div>
        </div>
      </section>

      <section className="ev-wrap ev-section" aria-labelledby="about-principles-title">
        <h2 id="about-principles-title" className="ev-h2-gap">How we work, in four sentences.</h2>
        <div className="ev-principles">
          {principles.map(([n, t, c]) => (
            <div key={n} className="ev-principle">
              <p className="ev-num">{n}</p>
              <div><h3>{t}</h3><p className="ev-muted">{c}</p></div>
            </div>
          ))}
        </div>
      </section>

      <section className="ev-rules" aria-label="Client review">
        <figure className="ev-quote">
          <blockquote><span style={{ color: "#303030" }}>"</span>{clientQuote.quote}<span style={{ color: "#303030" }}>"</span></blockquote>
          <figcaption className="ev-kicker">{clientQuote.name}, {clientQuote.context.replace(/^Sold/, "sold")}</figcaption>
          <Link to="/reviews" className="ev-link">More client reviews</Link>
        </figure>
      </section>

      <section className="ev-wrap ev-section ev-place" aria-labelledby="about-place-title">
        <div>
          <h2 id="about-place-title">From Tarrytown bungalows to Hill Country acreage.</h2>
          <p className="ev-body ev-muted">Travis, Williamson, and Hays counties. Every pocket has its own rules, its own buyers, and at least one street that sells for more than it should. We know which one.</p>
          <ul className="ev-hoods">
            {neighborhoods.map(([name, slug]) => (
              <li key={slug}><Link to={`/communities/${slug}`}>{name}</Link></li>
            ))}
          </ul>
          <Link to="/off-market-real-estate-austin" className="ev-link">Explore private opportunities</Link>
        </div>
        <div className="ev-place-photos">
          <OptimizedImage src={homePhoto} alt="Thoughtfully designed Austin luxury home interior" width={1200} height={800} />
          <OptimizedImage src={landPhoto} alt="Texas Hill Country land at sunset" width={1024} height={1024} />
        </div>
      </section>

      <section className="ev-panel">
        <div className="ev-wrap ev-cta">
          <h2>Got a real estate question? Ask it.</h2>
          <p className="ev-body ev-muted">You'll get a straight answer, even if the answer is "don't sell yet."</p>
          <div className="ev-cta-row">
            <Link to="/contact" className="ev-btn">Connect with our team</Link>
            <a href="tel:+15126613843" className="ev-btn ev-btn-outline">Call 512.661.3843</a>
          </div>
        </div>
      </section>
    </main>
    <Suspense fallback={<div className="min-h-[100px]" />}><Footer /></Suspense>
  </div>
);
export default About;

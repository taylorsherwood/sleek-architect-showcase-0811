import FormConsent from "@/components/FormConsent";
import { useState, useEffect, useRef, lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import Navigation from "@/components/Navigation";
import OptimizedImage from "@/components/OptimizedImage";
import MortgageCalculator from "@/components/MortgageCalculator";
import guideCover from "@/assets/guide-opening-01-v4.webp.asset.json";
import SEOHead from "@/components/SEOHead";
import SchemaMarkup, { realEstateAgentSchema, createFAQSchema, createBreadcrumbSchema } from "@/components/SchemaMarkup";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { formatPhoneNumber, submitLeadToZapier } from "@/lib/formUtils";
import SmsConsent from "@/components/SmsConsent";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import MarketBalanceGauge from "@/components/market-intel/MarketBalanceGauge";
import { testimonials } from "@/components/Testimonials";
import { sellerProof } from "@/config/sellerProof";
import listing2 from "@/assets/listing-2.jpg";
import listing3 from "@/assets/listing-3.webp";
import buyHeroVideo from "@/assets/buy-hero-video-v3.mp4.asset.json";
import buyHeroPoster from "@/assets/buy-hero-poster-v3.webp.asset.json";
import buyerConsultationBg from "@/assets/buyer-consultation-bg.jpg.asset.json";
import bartonCreekImg from "@/assets/community-barton-creek.jpg";
import westlakeImg from "@/assets/community-westlake-hills.webp";
import lakeAustinImg from "@/assets/community-lake-austin.jpg";
import downtownImg from "@/assets/community-downtown.jpg";
import sellerPortrait from "@/assets/sell-taylor-portrait.webp.asset.json";
import "./Sell.css";
const Footer = lazy(() => import("@/components/Footer"));
const taylorPortrait = sellerPortrait.url;

const faqs = [
  { question: "What is it like buying a home in Austin Texas?", answer: "Austin offers a dynamic real estate market with diverse neighborhoods ranging from waterfront estates on Lake Austin to walkable urban homes in Tarrytown. Buyers benefit from no state income tax, a thriving tech economy, and exceptional lifestyle amenities." },
  { question: "What is the average home price in Austin?", answer: "Austin's median home price varies by neighborhood. Entry-level luxury begins around $1 million, with pricing determined by neighborhood, lot, and property condition." },
  { question: "Are there luxury homes available in Austin?", answer: "Yes. Austin features some of Texas's finest luxury properties including Hill Country estates, waterfront mansions, contemporary masterpieces, and gated community homes across West Lake Hills, Barton Creek, Lake Austin, and Spanish Oaks." },
  { question: "Is Austin a good place to invest in real estate?", answer: "Austin consistently ranks among the top U.S. metros for real estate investment, driven by tech-sector growth, population in-migration, no state income tax, and limited premium inventory in supply-constrained neighborhoods." },
  { question: "How do I find off-market homes for sale in Austin?", answer: "Working with an experienced luxury agent is essential. Echelon Property Group maintains access to private and whisper listings across Austin's most prestigious neighborhoods through our brokerage network and direct relationships." },
  { question: "What are the best neighborhoods to buy a luxury home in Austin?", answer: "West Lake Hills, Barton Creek, and Lake Austin are Austin's top luxury neighborhoods. Westlake offers top-rated Eanes ISD schools, Barton Creek provides gated country club living, and Lake Austin delivers waterfront estates with private docks." },
];
const buyerFacts = [
  ["Entry to Luxury", "Austin's luxury market begins near $1 million, with value set by neighborhood, lot, and condition."],
  ["No State Income Tax", "A meaningful annual advantage for buyers relocating from California, New York, or Illinois."],
  ["Private Inventory", "Many of Austin's finest homes trade quietly through private broker networks. Access to those channels matters."],
  ["Top-Rated Schools", "Eanes ISD, serving West Lake Hills, Barton Creek, and Rollingwood, consistently ranks among the best in Texas."],
  ["Durable Demand", "Apple, Tesla, Google, Meta, and Oracle anchor an economy that supports long-term value."],
];
const buyingSteps = [
  ["Consultation & Strategy", "We learn your goals, timeline, and lifestyle priorities, then build a search strategy around them."],
  ["Private Search & Showings", "MLS, off-market, and private network sourcing, curated into a shortlist and shown privately."],
  ["Offer & Negotiation", "A competitive offer built on real-time data, negotiated for price, terms, and protection."],
  ["Due Diligence", "Inspections, appraisal, title, and survey coordinated by a trusted network, so nothing is missed."],
  ["Closing & Beyond", "From final walkthrough to keys, and a resource for contractors and future investments after."],
];
const brandAdvantages = [
  ["Brand recognition", "Sellers and agents worldwide take your offer seriously."],
  ["Collaborative global network", "Referrals and private listings from advisors in 30+ countries."],
  ["Relocation support", "Guidance for buyers moving to Austin from anywhere in the world."],
  ["Luxury lifestyle brand", "A search built around the way you want to live."],
  ["Iconic shop experience", "Our Austin shop on Bee Caves Road, a home base for your search."],
  ["Culture of service", "Founder-led, with a dedicated team from start to close."],
];
const neighborhoods = [
  { name: "Barton Creek", slug: "barton-creek", image: bartonCreekImg, description: "Gated living with world-class golf, resort amenities, and homes ranging from $1M to $10M+. One of Austin's most prestigious addresses for families and executives." },
  { name: "West Lake Hills", slug: "westlake-hills", image: westlakeImg, description: "Renowned for Eanes ISD schools, Hill Country views, and refined estates. Westlake consistently ranks among the best neighborhoods in Austin." },
  { name: "Lake Austin & Lake Travis", slug: "lake-austin", image: lakeAustinImg, description: "Waterfront estates on Lake Austin and Lake Travis offer private docks, panoramic water views, and a resort lifestyle minutes from downtown." },
  { name: "Central Austin & Downtown", slug: "downtown-austin", image: downtownImg, description: "From high-rises to historic bungalows, Central Austin delivers walkability, culture, and some of the city's most dynamic neighborhoods." },
];
const communities = [["Barton Creek", "barton-creek"], ["Bee Cave", "bee-cave"], ["Dripping Springs", "dripping-springs"], ["Lake Austin", "lake-austin"], ["Pemberton Heights", "pemberton-heights"], ["Rob Roy", "rob-roy"], ["Rollingwood", "rollingwood"], ["Spanish Oaks", "spanish-oaks"], ["Tarrytown", "tarrytown"], ["West Lake Hills", "westlake-hills"]];
const buyerSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Please enter a valid email").max(255),
  phone: z.string().trim().min(1, "Phone is required").max(20),
  message: z.string().trim().max(2000).optional()
});
const scrollToId = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });

const Buy = () => {
  const { toast } = useToast();
  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const [heroVideoPlaying, setHeroVideoPlaying] = useState(false);
  const [activeReview, setActiveReview] = useState(0);
  const moveReview = (direction: number) => setActiveReview(current => (current + direction + testimonials.length) % testimonials.length);
  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(min-width: 768px)");
    const update = () => {
      setHeroVideoPlaying(false);
      if (motion.matches || !desktop.matches) { video.pause(); video.removeAttribute("src"); video.load(); }
      else {
        video.muted = true;
        if (!video.getAttribute("src")) { video.src = buyHeroVideo.url; video.load(); }
        void video.play().catch(() => setHeroVideoPlaying(false));
      }
    };
    update();
    motion.addEventListener("change", update); desktop.addEventListener("change", update);
    return () => { motion.removeEventListener("change", update); desktop.removeEventListener("change", update); };
  }, []);
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: name === "phone" ? formatPhoneNumber(value) : value });
    if (errors[name]) setErrors({ ...errors, [name]: "" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = buyerSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => { if (err.path[0]) fieldErrors[String(err.path[0])] = err.message; });
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    const res = await submitLeadToZapier({
      name: form.name,
      email: form.email,
      phone: form.phone,
      message: form.message || "Buyer consultation request from Buy page.",
      source: "Buy Page",
      extra: { interest: "Buying a Home" },
    });
    if (res.ok) {
      toast({ title: "Request Sent", description: "Thank you, we'll be in touch shortly to schedule your consultation." });
      setForm({ name: "", email: "", phone: "", message: "" });
    } else {
      toast({ title: "Submission Failed", description: res.error || "Something went wrong. Please try again or call us directly.", variant: "destructive" });
    }
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Buy Luxury Homes in Austin"
        description="Expert buyer representation for Austin luxury homes and investment properties. Off-market access, private showings, and strategic guidance."
        canonical="https://www.echelonpropertygroup.com/buy" />
      <SchemaMarkup schema={realEstateAgentSchema} />
      <SchemaMarkup schema={createBreadcrumbSchema([
        { name: "Home", url: "https://www.echelonpropertygroup.com/" },
        { name: "Buy", url: "https://www.echelonpropertygroup.com/buy" }
      ])} />
      <SchemaMarkup schema={createFAQSchema(faqs)} />
      <Navigation editorialHome openingSectionSelector=".ev-hero-buy" />
      <div className="ev-sell">
        <section className="ev-hero ev-photo ev-hero-buy" aria-labelledby="buy-title">
          <OptimizedImage src={buyHeroPoster.url} alt="An equestrian estate with fenced paddocks, a riding arena, and a horse on the grounds" width={1920} height={1080} priority className="ev-photo-media" sizes="100vw" />
          <video ref={heroVideoRef} poster={buyHeroPoster.url} muted playsInline loop preload="metadata" onPlaying={() => setHeroVideoPlaying(true)} onPause={() => setHeroVideoPlaying(false)} onWaiting={() => setHeroVideoPlaying(false)} onError={() => setHeroVideoPlaying(false)} aria-hidden="true" className={`ev-photo-media hidden md:block ${heroVideoPlaying ? "ev-hero-video-playing" : "ev-hero-video-pending"}`} width={1920} height={1080} />
          <div className="ev-container">
            <p className="ev-label">ECHELON PROPERTY GROUP</p>
            <h1 id="buy-title">The Art of Finding<br className="hidden md:block" /> Exceptional Homes.</h1>
            <p className="ev-body">Founder-led buyer representation across Austin's most coveted neighborhoods.&nbsp;</p>
            <div className="ev-actions">
              <Button asChild variant="outline" className="ev-button"><a href="#buyer-consultation" onClick={event => { event.preventDefault(); scrollToId("buyer-consultation"); }}>Request a Buyer Consultation</a></Button>
              <Button asChild variant="outline" className="ev-button"><Link to="/private-opportunities">View Private Opportunities</Link></Button>
            </div>
          </div>
        </section>
        <section className="ev-proof" aria-label="Buyer representation results">
          <div className="ev-container ev-proof-grid">
            <div><p className="ev-serif ev-proof-number">95%</p><p className="ev-label">OF $2M+ CLOSINGS OFF-MARKET</p></div>
            <div><p className="ev-serif ev-proof-number">${sellerProof.careerSalesMillions}M+</p><p className="ev-label">CAREER SALES</p></div>
            <div><p className="ev-serif ev-proof-number">{sellerProof.transactions}+</p><p className="ev-label">TRANSACTIONS CLOSED</p></div>
            <div><p className="ev-serif ev-proof-number">11+</p><p className="ev-label">YEARS IN AUSTIN REAL ESTATE</p></div>
          </div>
        </section>
        <section className="ev-section ev-meet" aria-labelledby="meet-taylor-title">
          <div className="ev-container">
            <div className="ev-meet-grid">
              <OptimizedImage src={taylorPortrait} alt="Taylor Sherwood, Founder, Echelon Property Group" width={800} height={1000} className="ev-taylor-portrait" sizes="(max-width: 767px) 100vw, 45vw" />
              <div><p className="ev-label">FOUNDER, ECHELON PROPERTY GROUP</p><h2 id="meet-taylor-title">A founder's access.<br />A team's precision.</h2><div className="ev-body"><p>For more than eleven years, Taylor Sherwood has represented buyers across Travis, Williamson, and Hays counties. The overwhelming majority of his career has been built on private, relationship-driven, and off-market transactions.</p><p>That network is now yours. Taylor sets the search strategy, and the Echelon Property Group team handles every showing, document, and deadline so nothing is missed.</p></div><p className="mt-10"><Link to="/taylor-sherwood" className="ev-link">About Taylor →</Link></p>
                <div className="ev-actions"><Button asChild variant="outline" className="ev-button"><Link to="/buyer-questionnaire">Complete the Buyer Questionnaire</Link></Button></div>
                <p className="ev-footnote">Share your priorities, budget and timing. Your information is always private to Echelon Property Group.</p>
              </div>
            </div>
            <figure className="ev-statement-panel ev-taylor-statement"><blockquote className="ev-serif">The right home, <em>often before it is listed.</em></blockquote></figure>
          </div>
        </section>
        <section className="ev-section ev-standard">
          <div className="ev-container ev-standard-grid">
            <OptimizedImage src={listing3} alt="Hill Country estate outside Austin" width={1280} height={1920} className="ev-standard-image" sizes="(max-width: 767px) 100vw, 45vw" />
            <div><p className="ev-label">THE AUSTIN MARKET</p><h2>What Every Buyer Should Know About Austin</h2>
              <ol>{buyerFacts.map(([title, description], index) => <li key={title}><span className="ev-label">{String(index + 1).padStart(2, "0")}</span><div><h3>{title}</h3><p className="ev-body">{description}</p></div></li>)}</ol>
            </div>
          </div>
          <div className="ev-container ev-split ev-guide-band" style={{ marginTop: "clamp(4rem, 8vw, 7rem)", alignItems: "center" }}>
            <Link to="/austin-relocation-guide" aria-label="Open the Austin Relocation Guide"><img src={guideCover.url} alt="Cover of the Austin Relocation Guide 2026-2027 Edition" width={1082} height={1400} loading="lazy" style={{ width: "100%", maxWidth: "22rem", height: "auto", display: "block" }} /></Link>
            <div>
              <p className="ev-label">The Austin Relocation Guide, 2026 to 2027 Edition</p>
              <h2>Moving to Austin, in one curated edition.</h2>
              <p className="ev-body">Neighborhoods, schools, property taxes and the details that shape a move, from Echelon Property Group.</p>
              <div className="ev-actions"><Button asChild variant="outline" className="ev-button"><Link to="/austin-relocation-guide">Read the Guide</Link></Button></div>
            </div>
          </div>
        </section>
        <section className="ev-section ev-off-market" aria-labelledby="off-market-title">
          <div className="ev-container ev-split">
            <div><p className="ev-label">PRIVATE NETWORK</p><h2 id="off-market-title">Many of Austin's best homes trade quietly.</h2></div>
            <div><p className="ev-body">Through private buyer and seller relationships, broker networks, and the Engel &amp; Völkers network, we surface opportunities in West Lake Hills, Rollingwood, Barton Creek, Lake Austin, and beyond, often before they reach the MLS.</p><p className="mt-8"><Link to="/off-market-real-estate-austin" className="ev-link">Explore off-market homes →</Link></p></div>
          </div>
        </section>
        <section className="ev-section ev-private ev-photo">
          <OptimizedImage src={listing2} alt="West Lake Hills estate at dusk" width={1920} height={1280} className="ev-photo-media" sizes="100vw" />
          <div className="ev-container"><p className="ev-label">Discretion</p><h2>Some homes are never publicly listed.</h2><p className="ev-body">Our clients see private market opportunities first, from West Lake Hills estates to Hill Country acreage, with quiet showings and no public competition.</p><div className="ev-actions"><Button asChild variant="outline" className="ev-button"><Link to="/private-opportunities">View Private Opportunities</Link></Button><Button asChild variant="outline" className="ev-button"><Link to="/listings">Current Listings</Link></Button></div></div>
        </section>
        <section className="ev-section ev-reviews" aria-labelledby="buyer-perspectives">
          <div className="ev-container"><p className="ev-label">WHAT OUR CLIENTS SAY</p><h2 id="buyer-perspectives" className="sr-only">Client perspectives</h2>
            <div role="region" aria-roledescription="carousel" aria-label="Client perspectives" tabIndex={0} onKeyDown={event => { if (event.key === "ArrowLeft" || event.key === "ArrowRight") { event.preventDefault(); moveReview(event.key === "ArrowLeft" ? -1 : 1); } }}>
              {testimonials.map((review, index) => <figure key={review.name} className="ev-review" hidden={index !== activeReview} aria-label={`${index + 1} of ${testimonials.length}`}><blockquote><span className="ev-quote-mark">“</span>{review.quote.replace(/[—–]/g, ",")}<span className="ev-quote-mark">”</span></blockquote><figcaption>{review.name}<br />{review.type} · {review.context}</figcaption></figure>)}
              <div className="ev-review-controls"><Button variant="ghost" className="ev-text-button" onClick={() => moveReview(-1)} aria-label="Previous client review">Previous</Button><span className="ev-label !m-0" aria-live="polite">{String(activeReview + 1).padStart(2, "0")} / {String(testimonials.length).padStart(2, "0")}</span><Button variant="ghost" className="ev-text-button" onClick={() => moveReview(1)} aria-label="Next client review">Next</Button></div>
            </div>
            <Link to="/reviews" className="ev-link">Read more reviews</Link>
          </div>
        </section>
        <section className="ev-section" aria-labelledby="neighborhoods-title">
          <div className="ev-container">
            <p className="ev-label">NEIGHBORHOODS</p><h2 id="neighborhoods-title">Where Austin's Buyers Are Looking</h2>
            <div className="grid gap-12 md:grid-cols-2">
              {neighborhoods.map(n => <Link key={n.slug} to={`/communities/${n.slug}`}><OptimizedImage src={n.image} alt={`${n.name}, Austin`} width={1600} height={900} loading="lazy" className="aspect-video w-full object-cover" sizes="(max-width: 767px) 100vw, 50vw" /><h3 style={{ marginTop: "1.75rem" }}>{n.name}</h3><p className="ev-body" style={{ marginTop: "0.75rem" }}>{n.description}</p></Link>)}
            </div>
            <p className="mt-10"><Link to="/communities" className="ev-link">Explore all communities →</Link></p>
          </div>
        </section>
        <section className="ev-section" aria-labelledby="calculator-title">
          <div className="ev-container"><p className="ev-label">PLAN AHEAD</p><h2 id="calculator-title">Estimate Your Monthly Payment</h2><MortgageCalculator /></div>
        </section>
        <section className="ev-section ev-market-intel" aria-label="Market conditions and expert insight">
          <div className="ev-container">
            <div className="ev-market ev-reference-block"><h2 className="sr-only">Austin market intelligence</h2><MarketBalanceGauge communityName="Greater Austin Metro" marketName="Austin Metro" eyebrow="Greater Austin Metro · Market Intelligence" /></div>
            <article className="ev-reference-block ev-insight"><div><p className="ev-label">Expert Insight</p><h2>Is Now a Good Time to Buy in Austin?</h2></div>
              <div className="ev-body">
                <p>Based on current Austin market data, buyers in supply-constrained neighborhoods like <Link to="/communities/westlake-hills" className="ev-link">West Lake Hills</Link>, <Link to="/communities/barton-creek" className="ev-link">Barton Creek</Link>, and <Link to="/communities/lake-austin" className="ev-link">Lake Austin</Link> are seeing a stabilized pricing environment after the post-2022 correction. Interest rate adjustments have improved purchasing power compared to 2023 to 2024, and inventory in premium locations remains limited.</p>
                <p>For buyers with a 5+ year horizon, the strongest opportunity exists in acquiring quality properties in premium locations before the next appreciation cycle. Austin's tech-driven economy, no state income tax, and sustained in-migration from coastal states provide a durable demand foundation that supports long-term value. Learn more in our <Link to="/blog/austin-luxury-market-trends" className="ev-link">Austin luxury market trends analysis</Link>.</p>
                <p>From recent transactions in the area, we're seeing particularly strong buyer activity in the $2M to $5M range across West Lake Hills and Barton Creek. <Link to="/off-market-real-estate-austin" className="ev-link">Off-market sourcing</Link> has become increasingly important, as many of the best properties never reach the public MLS. For those <Link to="/moving-to-austin-texas" className="ev-link">relocating to Austin</Link>, understanding neighborhood dynamics is essential.</p>
              </div>
            </article>
          </div>
        </section>
        <section className="ev-section"><div className="ev-container"><p className="ev-label">The Process</p><h2>A clear path, personally guided.</h2><ol className="ev-process-grid">{buyingSteps.map(([title, description], index) => <li key={title}><span className="ev-label">{String(index + 1).padStart(2, "0")}</span><h3>{title}</h3><p className="ev-body">{description}</p></li>)}</ol></div></section>
        <section className="ev-section ev-platform" aria-labelledby="platform-title">
          <div className="ev-container">
            <p className="ev-label">BACKED BY ENGEL &amp; VÖLKERS</p><h2 id="platform-title">A global platform behind a local team.</h2>
            <ul className="ev-advantage-grid">{brandAdvantages.map(([label, benefit]) => <li key={label}><h3>{label}</h3><p className="ev-body">{benefit}</p></li>)}</ul>
            <div className="ev-partners" aria-label="Media partners">{["Robb Report", "Mansion Global", "The Wall Street Journal", "Barron's", "JamesEdition", "Unique Homes", "LuxuryEstate"].map(name => <span className="ev-label" key={name}>{name}</span>)}</div>
            <div className="ev-reach-stats">{[["1.6B", "Monthly Media Impressions"], ["7.3M", "Property Views"], ["30+", "Countries"], ["5", "Language Editions"]].map(([value, label]) => <div key={label}><p className="ev-serif">{value}</p><p className="ev-label">{label}</p></div>)}</div>
            <figure className="ev-brand-statement ev-statement-panel">
              <blockquote className="ev-serif"><span>We link together the aspirations of people around the world.</span><span><em>With total passion.</em></span></blockquote>
              <div className="ev-brand-rule" aria-hidden="true" />
              <figcaption className="ev-label">ENGEL &amp; VÖLKERS</figcaption>
            </figure>
          </div>
        </section>
        <figure className="ev-lifestyle-interior"><OptimizedImage src={buyerConsultationBg.url} alt="Refined Austin living room interior" width={1920} height={1280} sizes="100vw" /></figure>
        <section id="buyer-consultation" className="ev-section">
          <div className="ev-container">
            <div className="ev-split">
              <div><p className="ev-label">Private Consultation</p><h2>Begin with a conversation.</h2><div className="ev-consult-advisor"><OptimizedImage src={taylorPortrait} alt="Taylor Sherwood" width={80} height={100} className="ev-consult-headshot" sizes="80px" /><p className="ev-serif ev-signature">Taylor Sherwood, Founder, Echelon Property Group</p></div><p className="ev-body">Share a few details about your search and a member of our team will reach out within one business day, with Taylor personally involved in every buyer strategy. Every inquiry is confidential.</p><p className="mt-8"><a className="ev-link" href="tel:+15126613843">Call (512) 661-3843 →</a></p></div>
              <form onSubmit={handleSubmit} noValidate className="ev-form" aria-label="Request a buyer consultation">
                <div><label htmlFor="buy-name" className="ev-label">Full name</label><input id="buy-name" name="name" type="text" autoComplete="name" maxLength={100} placeholder="Your full name" value={form.name} onChange={handleChange} aria-invalid={!!errors.name} aria-describedby={errors.name ? "buy-name-error" : undefined} />{errors.name && <p id="buy-name-error" role="alert" className="ev-form-error">{errors.name}</p>}</div>
                <div><label htmlFor="buy-email" className="ev-label">Email</label><input id="buy-email" name="email" type="email" autoComplete="email" maxLength={255} placeholder="Your email address" value={form.email} onChange={handleChange} aria-invalid={!!errors.email} aria-describedby={errors.email ? "buy-email-error" : undefined} />{errors.email && <p id="buy-email-error" role="alert" className="ev-form-error">{errors.email}</p>}</div>
                <div><label htmlFor="buy-phone" className="ev-label">Phone</label><input id="buy-phone" name="phone" type="tel" autoComplete="tel" placeholder="Your phone number" value={form.phone} onChange={handleChange} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "buy-phone-error" : undefined} />{errors.phone && <p id="buy-phone-error" role="alert" className="ev-form-error">{errors.phone}</p>}</div>
                <div><label htmlFor="buy-message" className="ev-label">About your search</label><textarea id="buy-message" name="message" rows={3} maxLength={1000} placeholder="Neighborhoods, price range, timing (optional)" value={form.message} onChange={handleChange} aria-invalid={!!errors.message} />{errors.message && <p className="ev-form-error">{errors.message}</p>}</div>
                <SmsConsent align="left" />
                <div><Button type="submit" disabled={submitting} className="ev-button w-full">{submitting ? "Sending…" : "Request a Consultation"}</Button><FormConsent /><p className="ev-footnote">Confidential. No obligation.</p></div>
              </form>
            </div>
            <p className="ev-footnote ev-disclosure">Engel &amp; Völkers Austin. Each Engel &amp; Völkers brokerage is independently owned and operated.</p>
          </div>
        </section>
        <section className="ev-section ev-reference" aria-label="Austin buyer resources">
          <div className="ev-container">
            <div className="ev-reference-block"><p className="ev-label">Buyer Questions</p><h2>Frequently Asked Questions About Buying in Austin</h2><Accordion type="single" collapsible className="ev-faq">{faqs.map((faq, index) => <AccordionItem value={`faq-${index}`} key={faq.question}><AccordionTrigger>{faq.question}</AccordionTrigger><AccordionContent><p className="ev-body">{faq.answer}</p></AccordionContent></AccordionItem>)}</Accordion></div>
            <div className="ev-reference-block"><p className="ev-label">Featured Austin Communities</p><h2 className="sr-only">Explore Austin's premier neighborhoods</h2><nav aria-label="Featured Austin communities" className="ev-text-links">{communities.map(([name, slug]) => <Link className="ev-link" key={slug} to={`/communities/${slug}`}>{name}</Link>)}<Link className="ev-link" to="/communities">View all communities →</Link></nav></div>
            <div className="ev-reference-block"><p className="ev-label">Land &amp; Acreage Advisory</p><h2 className="sr-only">Land and development advisory</h2><div className="ev-text-links"><Link to="/land-ranch" className="ev-link">Texas Hill Country Ranches &amp; Acreage →</Link><Link to="/land-development" className="ev-link">Central Texas Development &amp; Strategic Acreage →</Link></div></div>
            <div className="ev-reference-block"><p className="ev-label">Explore More</p><h2 className="sr-only">Explore More Austin Real Estate</h2><nav className="ev-text-links" aria-label="More Austin real estate resources">
              <Link to="/sell" className="ev-link">→ SELLING YOUR AUSTIN HOME</Link>
              <Link to="/best-neighborhoods-in-austin-texas" className="ev-link">→ BEST NEIGHBORHOODS IN AUSTIN</Link>
              <Link to="/off-market-real-estate-austin" className="ev-link">→ OFF-MARKET HOMES IN AUSTIN</Link>
              <Link to="/moving-to-austin-texas" className="ev-link">→ MOVING TO AUSTIN GUIDE</Link>
              <Link to="/luxury-real-estate-austin" className="ev-link">→ AUSTIN LUXURY REAL ESTATE</Link>
              <Link to="/communities" className="ev-link">→ EXPLORE ALL COMMUNITIES</Link>
              <Link to="/private-opportunities" className="ev-link">→ PRIVATE OPPORTUNITIES</Link>
              <Link to="/blog" className="ev-link">→ BLOG & MARKET INSIGHTS</Link>
              <Link to="/listings" className="ev-link">→ CURRENT LISTINGS</Link>
              <Link to="/why-billionaires-are-moving-to-austin" className="ev-link">→ WHY BILLIONAIRES ARE MOVING TO AUSTIN</Link>
            </nav></div>
          </div>
        </section>
      </div>
      <div className="ev-sell-footer"><Suspense fallback={<div className="min-h-[100px]" />}><Footer /></Suspense></div>
    </div>
  );
};
export default Buy;

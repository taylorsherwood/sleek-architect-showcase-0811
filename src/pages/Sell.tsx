import FormConsent from "@/components/FormConsent";
import { useState, useEffect, useRef, lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import Navigation from "@/components/Navigation";
import OptimizedImage from "@/components/OptimizedImage";
import SEOHead from "@/components/SEOHead";
import SchemaMarkup, { realEstateAgentSchema, createFAQSchema, createBreadcrumbSchema } from "@/components/SchemaMarkup";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { formatPhoneNumber, submitLeadToZapier } from "@/lib/formUtils";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import MarketBalanceGauge from "@/components/market-intel/MarketBalanceGauge";
import { testimonials } from "@/components/Testimonials";
import { sellerProof } from "@/config/sellerProof";
import SellerMarketingMotion from "@/components/SellerMarketingMotion";
import SellerListingJourney from "@/components/SellerListingJourney";
import sellHeroVideo from "@/assets/sell-hero-video.mp4";
import sellHeroVideoPoster from "@/assets/sell-hero-video-poster.webp";
import mobileHero from "@/assets/sell-hero-luxury-home.webp";
import standardImage from "@/assets/seller-standard-marble-kitchen.webp.asset.json";
import privateImage from "@/assets/seller-discretion-pool-home.webp.asset.json";
import lakeLifestyle from "@/assets/testimonial-split-lake-austin.webp";
import missionSkyline from "@/assets/sell-mission-austin-sunset-bridge.webp.asset.json";
import sellerPortrait from "@/assets/sell-taylor-portrait.webp.asset.json";
const taylorPortrait = sellerPortrait.url;
import "./Sell.css";
const Footer = lazy(() => import("@/components/Footer"));
const valuationUrl = "https://taylorsherwood.lofty.me/propertyvalue";
const faqs = [
      { question: "How long does it take to sell a luxury home in Austin?", answer: "Well-priced luxury homes in Austin typically sell within 30 to 90 days depending on neighborhood, price point, and condition. Homes in West Lake Hills, Barton Creek, and Tarrytown that are move-in ready and strategically priced often sell faster." },
      { question: "What does it cost to sell a home in Austin Texas?", answer: "Typical seller costs include agent commissions, title insurance, property taxes prorated to closing, and any repairs or staging. In Texas, sellers also provide a survey and pay for an owner's title policy." },
      { question: "Should I sell my Austin home off-market?", answer: "Off-market sales offer privacy and the ability to test pricing without public days-on-market accumulation. They're ideal for high-profile sellers or unique luxury properties. Echelon Property Group helps sellers evaluate which approach best serves their goals." },
      { question: "How should I prepare my Austin home for sale?", answer: "Key preparation steps include professional staging, decluttering, addressing deferred maintenance, fresh paint, and landscaping. For luxury homes, professional photography, cinematic video, drone footage, and a custom property website are essential." },
      { question: "What marketing does Echelon Property Group provide for listings?", answer: "Every listing receives professional HDR photography, cinematic video, drone footage, 3-D virtual tours, a custom property website, targeted digital advertising, and syndication to 500+ listing platforms. Luxury listings also receive private broker previews and global network exposure through the Engel & Völkers network." },
      { question: "Is now a good time to sell a luxury home in Austin?", answer: "Austin's luxury inventory remains limited in top neighborhoods, creating favorable conditions for well-positioned sellers. Based on current market data, properly priced homes in West Lake Hills, Barton Creek, and Lake Austin are achieving strong results with motivated buyers." },
];
const standards = [
  ["Positioning", "Pricing strategy built from MLS, off-market, and private sale data."],
  ["Presentation", "Staging direction, architectural photography, cinematic film, aerial, and 3D tours."],
  ["Private Audience", "Broker previews, curated buyer outreach, and select off-market networks before and alongside public launch."],
  ["Global Exposure", "Engel & Völkers reach, deployed with an Echelon Property Group strategy."],
  ["Negotiation", "Disciplined representation through inspection, appraisal, and close."],
];
const brandAdvantages = [
  ["Brand recognition", "Buyers and agents worldwide already trust the name on your sign."],
  ["Collaborative global network", "Referrals from Engel & Völkers advisors in 30+ countries."],
  ["Distinctive marketing", "Editorial presentation, never a template listing."],
  ["Luxury lifestyle brand", "Your home positioned for buyers who buy a way of life."],
  ["Iconic shop experience", "Our Austin shop on Bee Caves Road, a home for your sale."],
  ["Culture of service", "Founder-led, with a dedicated team from start to close."],
];
const sellingSteps = [
  ["Listing Preparation", "We assess your home's condition and market position, then guide staging and preparation before launch."],
  ["Strategic Pricing", "MLS data, private sale comparisons, and neighborhood trends inform a precise pricing strategy."],
  ["Luxury Marketing & Exposure", "Architectural photography, cinematic film, and a tailored campaign bring your home to a qualified audience."],
  ["Showings & Buyer Engagement", "Private previews and curated outreach connect your home with buyers whose priorities align with it."],
  ["Negotiation & Closing", "We protect your interests from the first offer through inspection, appraisal, and final settlement."],
];
const communities = [["Barton Creek", "barton-creek"], ["Bee Cave", "bee-cave"], ["Dripping Springs", "dripping-springs"], ["Lake Austin", "lake-austin"], ["Pemberton Heights", "pemberton-heights"], ["Rob Roy", "rob-roy"], ["Rollingwood", "rollingwood"], ["Spanish Oaks", "spanish-oaks"], ["Tarrytown", "tarrytown"], ["West Lake Hills", "westlake-hills"]];
const consultSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Please enter a valid email").max(255),
  phone: z.string().trim().min(1, "Phone is required").max(20),
  message: z.string().trim().max(2000).optional()
});


const Sell = () => {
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
        if (!video.getAttribute("src")) { video.src = sellHeroVideo; video.load(); }
        void video.play().catch(() => setHeroVideoPlaying(false));
      }
    };
    update();
    motion.addEventListener("change", update); desktop.addEventListener("change", update);
    return () => { motion.removeEventListener("change", update); desktop.removeEventListener("change", update); };
  }, []);
  /* Consult form */
  const [conForm, setConForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [conErrors, setConErrors] = useState<Record<string, string>>({});
  const [conSubmitting, setConSubmitting] = useState(false);


  const handleConChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setConForm({ ...conForm, [name]: name === "phone" ? formatPhoneNumber(value) : value });
    if (conErrors[name]) setConErrors({ ...conErrors, [name]: "" });
  };

  const submitForm = async (
    data: { name: string; email: string; phone?: string; message?: string; source: string; extra?: Record<string, string> },
    setSubmitting: (v: boolean) => void,
    resetForm: () => void,
    successMsg: string
  ) => {
    setSubmitting(true);
    const res = await submitLeadToZapier(data);
    if (res.ok) {
      toast({ title: "Request Sent", description: successMsg });
      resetForm();
    } else {
      toast({
        title: "Submission Failed",
        description: res.error || "Something went wrong. Please try again or call us directly.",
        variant: "destructive",
      });
    }
    setSubmitting(false);
  };


  const handleConSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = consultSchema.safeParse(conForm);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {if (err.path[0]) fieldErrors[String(err.path[0])] = err.message;});
      setConErrors(fieldErrors);
      return;
    }
    setConErrors({});
    await submitForm(
      {
        name: conForm.name,
        email: conForm.email,
        phone: conForm.phone,
        message: conForm.message || "Listing consultation request from Sell page.",
        source: "Sell Page, Consultation Form",
        extra: { interest: "Selling My Home" },
      },
      setConSubmitting,
      () => setConForm({ name: "", email: "", phone: "", message: "" }),
      "Thank you, we'll be in touch shortly to schedule your listing consultation."
    );
  };


  return (
    <div className="min-h-screen bg-background">
      <SEOHead title="Sell Your Austin Home" description="Founder-led luxury home selling in Austin with Taylor Sherwood of Echelon Property Group. Private and public sale strategies, off-market expertise, and Engel & Völkers global reach." canonical="https://www.echelonpropertygroup.com/sell" />
      <SchemaMarkup schema={realEstateAgentSchema} />
      <SchemaMarkup schema={createBreadcrumbSchema([{ name: "Home", url: "https://www.echelonpropertygroup.com/" }, { name: "Sell Your Home", url: "https://www.echelonpropertygroup.com/sell" }])} />
      <SchemaMarkup schema={createFAQSchema(faqs)} />
      <Navigation editorialHome openingSectionSelector="[aria-labelledby='sell-title']" />
      <div className="ev-sell">
        <section className="ev-hero ev-photo" aria-labelledby="sell-title">
          <OptimizedImage src={mobileHero} alt="An exceptional Austin home overlooking the pool and grounds" width={1920} height={1080} priority className="ev-photo-media md:hidden" sizes="100vw" />
          <OptimizedImage src={sellHeroVideoPoster} alt="Austin skyline overlooking Lady Bird Lake" width={1920} height={1080} priority className="ev-photo-media hidden md:block" sizes="100vw" />
          <video ref={heroVideoRef} poster={sellHeroVideoPoster} muted playsInline loop preload="metadata" onPlaying={() => setHeroVideoPlaying(true)} onPause={() => setHeroVideoPlaying(false)} onWaiting={() => setHeroVideoPlaying(false)} onError={() => setHeroVideoPlaying(false)} aria-hidden="true" className={`ev-photo-media hidden md:block ${heroVideoPlaying ? "ev-hero-video-playing" : "ev-hero-video-pending"}`} width={1920} height={1080} />
          <div className="ev-container">
            <p className="ev-label">ECHELON PROPERTY GROUP</p>
            <h1 id="sell-title">The Art of Selling<br className="hidden md:block" /> Exceptional Homes.</h1>
            <p className="ev-body">Founder-led representation for Austin's finest homes. Every sale is guided by <Link to="/taylor-sherwood" className="ev-link">Taylor Sherwood</Link> and the Echelon Property Group team, from first walkthrough to closing table.</p>
            <div className="ev-actions">
              <Button asChild variant="outline" className="ev-button"><a href="#consultation" onClick={event => { event.preventDefault(); document.getElementById("consultation")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }}>Request a Private Consultation</a></Button>
              <Button asChild variant="outline" className="ev-button"><a href={valuationUrl}>Discover Your Home's Value</a></Button>
            </div>
          </div>
        </section>
        <section className="ev-proof" aria-label="Seller representation results">
          <div className="ev-container ev-proof-grid">
            <div><p className="ev-serif ev-proof-number">{sellerProof.listToSalePercent}%</p><p className="ev-label">List to Sale Price</p></div>
            <div><p className="ev-serif ev-proof-number">{sellerProof.averageDaysOnMarket}</p><p className="ev-label">Average Days on Market</p></div>
            <div><p className="ev-serif ev-proof-number">${sellerProof.careerSalesMillions}M+</p><p className="ev-label">Career Sales</p></div>
            <div><p className="ev-serif ev-proof-number">{sellerProof.transactions}+</p><p className="ev-label">TRANSACTIONS CLOSED</p></div>
          </div>
        </section>
        <section className="ev-section ev-meet" aria-labelledby="meet-taylor-title">
          <div className="ev-container">
            <div className="ev-meet-grid">
              <OptimizedImage src={taylorPortrait} alt="Taylor Sherwood, Founder, Echelon Property Group" width={800} height={1000} className="ev-taylor-portrait" sizes="(max-width: 767px) 100vw, 45vw" />
              <div><p className="ev-label">FOUNDER, ECHELON PROPERTY GROUP</p><h2 id="meet-taylor-title">A founder's standard.<br />A team's precision.</h2><div className="ev-body"><p>For more than eleven years, Taylor Sherwood has represented Austin's most discerning sellers across Travis, Williamson, and Hays counties, with much of his career built on private and off-market transactions.</p><p>Today he leads Echelon Property Group, a boutique team that brings the same bespoke strategy, discretion, and care to every client. Taylor oversees every listing. The team makes sure nothing is missed.</p></div><p className="mt-10"><Link to="/taylor-sherwood" className="ev-link">About Taylor →</Link></p></div>
            </div>
            <figure className="ev-statement-panel ev-taylor-statement"><blockquote className="ev-serif">Personal attention, <em>at every stage.</em></blockquote></figure>
          </div>
        </section>
        <section className="ev-section ev-philosophy">
          <div className="ev-container ev-split">
            <div><p className="ev-label">Our Approach</p><h2>Fewer clients.<br />Deeper attention.</h2></div>
            <div className="ev-body"><p>Echelon Property Group intentionally limits the number of homes we represent at any one time.</p><p>Taylor sets the strategy for every listing, and our team carries it through with precision, from first walkthrough to closing table. The result is a sale that is positioned, not simply listed.</p></div>
          </div>
          <figure className="ev-lifestyle-lake"><OptimizedImage src={lakeLifestyle} alt="Lake Austin outdoor living with an infinity pool, shaded terraces, and Hill Country views" width={1536} height={1024} sizes="100vw" /></figure>
        </section>
        <section className="ev-section ev-standard">
          <div className="ev-container ev-standard-grid">
            <OptimizedImage src={standardImage.url} alt="Kitchen detail with veined marble, wood cabinetry, a brass wall light, and a professional range" width={1280} height={1920} className="ev-standard-image" sizes="(max-width: 767px) 100vw, 45vw" />
            <div><p className="ev-label">A Considered Standard</p><h2>The Echelon Property Group Standard</h2>
              <ol>{standards.map(([title, description], index) => <li key={title}><span className="ev-label">{String(index + 1).padStart(2, "0")}</span><div><h3>{title}</h3><p className="ev-body">{description}</p></div></li>)}</ol>
            </div>
          </div>
        </section>
        <SellerMarketingMotion />
        <section className="ev-section ev-reviews" aria-labelledby="seller-perspectives">
          <div className="ev-container"><p className="ev-label">WHAT OUR CLIENTS SAY</p><h2 id="seller-perspectives" className="sr-only">Client perspectives</h2>
            <div role="region" aria-roledescription="carousel" aria-label="Client perspectives" tabIndex={0} onKeyDown={event => { if (event.key === "ArrowLeft" || event.key === "ArrowRight") { event.preventDefault(); moveReview(event.key === "ArrowLeft" ? -1 : 1); } }}>
              {testimonials.map((review, index) => <figure key={review.name} className="ev-review" hidden={index !== activeReview} aria-label={`${index + 1} of ${testimonials.length}`}><blockquote><span className="ev-quote-mark">“</span>{review.quote.replace(/[—–]/g, ",")}<span className="ev-quote-mark">”</span></blockquote><figcaption>{review.name}<br />{review.type} · {review.context}</figcaption></figure>)}
              <div className="ev-review-controls"><Button variant="ghost" className="ev-text-button" onClick={() => moveReview(-1)} aria-label="Previous client review">Previous</Button><span className="ev-label !m-0" aria-live="polite">{String(activeReview + 1).padStart(2, "0")} / {String(testimonials.length).padStart(2, "0")}</span><Button variant="ghost" className="ev-text-button" onClick={() => moveReview(1)} aria-label="Next client review">Next</Button></div>
            </div>
            <Link to="/reviews" className="ev-link">Read more reviews</Link>
          </div>
        </section>
        <SellerListingJourney />
        <section className="ev-section ev-off-market" aria-labelledby="off-market-advantage-title">
          <div className="ev-container ev-split">
            <div><p className="ev-label">PRIVATE NETWORK</p><h2 id="off-market-advantage-title">Many of Austin's best homes trade quietly.</h2></div>
            <div><p className="ev-body">Our private buyer relationships, broker networks, and investor contacts give your home an audience before it ever reaches the MLS, and an option to never reach it at all.</p><p className="mt-8"><a href="#private-sale" className="ev-link" onClick={event => { event.preventDefault(); document.getElementById("private-sale")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }}>Explore the private sale approach →</a></p></div>
          </div>
        </section>
        <section id="private-sale" className="ev-section ev-private ev-photo">
          <OptimizedImage src={privateImage.url} alt="Modern poolside home at dusk with illuminated interiors and a covered terrace" width={1920} height={1280} className="ev-photo-media" sizes="100vw" />
          <div className="ev-container"><p className="ev-label">Discretion</p><h2>Some homes are never publicly listed.</h2><p className="ev-body">For clients who value privacy, we offer a quiet sale to a qualified audience of buyers and agents, with no open houses, no public photography, and no days on market.</p><div className="ev-actions"><Button asChild variant="outline" className="ev-button"><Link to="/sell-private">Explore Private Sale</Link></Button></div></div>
        </section>
        <section className="ev-section ev-market-intel" aria-label="Market conditions and expert insight">
          <div className="ev-container">
            <div className="ev-market ev-reference-block"><h2 className="sr-only">Austin market intelligence</h2><MarketBalanceGauge communityName="Greater Austin Metro" marketName="Austin Metro" eyebrow="Greater Austin Metro · Market Intelligence" /></div>
            <article className="ev-reference-block ev-insight"><div><p className="ev-label">Expert Insight</p><h2>Austin Seller Market Conditions in 2026</h2></div>
            <div className="ev-body">
              <p>
                Based on current Austin market data, sellers in premium neighborhoods are benefiting from limited inventory and sustained buyer demand. Homes in <Link to="/communities/westlake-hills" className="ev-link">West Lake Hills</Link>, <Link to="/communities/barton-creek" className="ev-link">Barton Creek</Link>, and <Link to="/communities/lake-austin" className="ev-link">Lake Austin</Link> that are properly staged and strategically priced continue to achieve strong results.
              </p>
              <p>
                From recent transactions in the area, we're seeing the strongest outcomes for sellers who invest in professional marketing, including cinematic video, HDR photography, and custom property websites. The difference between a standard listing and a premium-marketed listing is measurable in both days on market and final sale price. Review our <Link to="/austin-luxury-market-report" className="ev-link">Austin luxury market report</Link> for current data.
              </p>
              <p>
                Off-market selling has become an increasingly viable strategy for high-net-worth homeowners who value discretion. Echelon Property Group helps sellers evaluate whether a public or <Link to="/off-market-real-estate-austin" className="ev-link">private approach</Link> best serves their goals, based on the property's profile and the current competitive landscape. <Link to="/home-value-austin" className="ev-link">Get a free home valuation</Link> to understand where your property stands.
              </p>
            </div>

            </article>
          </div>
        </section>
        <section className="ev-section"><div className="ev-container"><p className="ev-label">The Process</p><h2>A clear path, personally guided.</h2><ol className="ev-process-grid">{sellingSteps.map(([title, description], index) => <li key={title}><span className="ev-label">{String(index + 1).padStart(2, "0")}</span><h3>{title}</h3><p className="ev-body">{description}</p></li>)}</ol></div></section>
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
        <figure className="ev-lifestyle-interior"><OptimizedImage src={missionSkyline.url} alt="Silhouetted paddlers on Lady Bird Lake beneath an arched bridge at sunset in Austin" width={1920} height={1376} sizes="100vw" /></figure>
        <section id="consultation" className="ev-section">
          <div className="ev-container">
            <div className="ev-split">
              <div><p className="ev-label">Private Consultation</p><h2>Begin with a conversation.</h2><div className="ev-consult-advisor"><OptimizedImage src={taylorPortrait} alt="Taylor Sherwood" width={80} height={100} className="ev-consult-headshot" sizes="80px" /><p className="ev-serif ev-signature">Taylor Sherwood, Founder, Echelon Property Group</p></div><p className="ev-body">Share a few details and a member of our team will reach out within one business day, with Taylor personally involved in every listing strategy. Every inquiry is confidential.</p><p className="mt-8"><a className="ev-link" href={valuationUrl}>Discover your home's value →</a></p></div>
              <form onSubmit={handleConSubmit} noValidate className="ev-form" aria-label="Request a listing consultation">
                <div><label htmlFor="con-name" className="ev-label">Full name</label><input id="con-name" name="name" type="text" autoComplete="name" maxLength={100} placeholder="Your full name" value={conForm.name} onChange={handleConChange} aria-invalid={!!conErrors.name} aria-describedby={conErrors.name ? "con-name-error" : undefined} />{conErrors.name && <p id="con-name-error" role="alert" className="ev-form-error">{conErrors.name}</p>}</div>
                <div><label htmlFor="con-email" className="ev-label">Email</label><input id="con-email" name="email" type="email" autoComplete="email" maxLength={255} placeholder="Your email address" value={conForm.email} onChange={handleConChange} aria-invalid={!!conErrors.email} aria-describedby={conErrors.email ? "con-email-error" : undefined} />{conErrors.email && <p id="con-email-error" role="alert" className="ev-form-error">{conErrors.email}</p>}</div>
                <div><label htmlFor="con-phone" className="ev-label">Phone</label><input id="con-phone" name="phone" type="tel" autoComplete="tel" placeholder="Your phone number" value={conForm.phone} onChange={handleConChange} aria-invalid={!!conErrors.phone} aria-describedby={conErrors.phone ? "con-phone-error" : undefined} />{conErrors.phone && <p id="con-phone-error" role="alert" className="ev-form-error">{conErrors.phone}</p>}</div>
                <div><label htmlFor="con-message" className="ev-label">About your property</label><textarea id="con-message" name="message" rows={3} maxLength={1000} placeholder="Property address and timing (optional)" value={conForm.message} onChange={handleConChange} aria-invalid={!!conErrors.message} />{conErrors.message && <p className="ev-form-error">{conErrors.message}</p>}</div>
                <div><Button type="submit" disabled={conSubmitting} className="ev-button w-full">{conSubmitting ? "Sending…" : "Request a Consultation"}</Button><FormConsent /><p className="ev-footnote">Confidential. No obligation.</p></div>
              </form>
            </div>
            <p className="ev-footnote ev-disclosure">Engel &amp; Völkers Austin. Each Engel &amp; Völkers brokerage is independently owned and operated.</p>
          </div>
        </section>
        <section className="ev-section ev-reference" aria-label="Austin seller resources">
          <div className="ev-container">
            <div className="ev-reference-block"><p className="ev-label">Seller Questions</p><h2>Frequently Asked Questions About Selling in Austin</h2><Accordion type="single" collapsible className="ev-faq">{faqs.map((faq, index) => <AccordionItem value={`faq-${index}`} key={faq.question}><AccordionTrigger>{faq.question}</AccordionTrigger><AccordionContent><p className="ev-body">{faq.answer}</p></AccordionContent></AccordionItem>)}</Accordion></div>
            <div className="ev-reference-block"><p className="ev-label">Featured Austin Communities</p><h2 className="sr-only">Explore Austin's premier neighborhoods</h2><nav aria-label="Featured Austin communities" className="ev-text-links">{communities.map(([name, slug]) => <Link className="ev-link" key={slug} to={`/communities/${slug}`}>{name}</Link>)}<Link className="ev-link" to="/communities">View all communities →</Link></nav></div>
            <div className="ev-reference-block"><p className="ev-label">Land &amp; Acreage Advisory</p><h2 className="sr-only">Land and development advisory</h2><div className="ev-text-links"><Link to="/land-ranch" className="ev-link">Texas Hill Country Ranches &amp; Acreage →</Link><Link to="/land-development" className="ev-link">Central Texas Development &amp; Strategic Acreage →</Link></div></div>
            <div className="ev-reference-block"><p className="ev-label">Explore More</p><h2 className="sr-only">Explore More Austin Real Estate</h2><nav className="ev-text-links" aria-label="More Austin real estate resources">
              <Link to="/buy" className="ev-link">→ BUYING A HOME IN AUSTIN</Link>
              <Link to="/best-neighborhoods-in-austin-texas" className="ev-link">→ BEST NEIGHBORHOODS IN AUSTIN</Link>
              <Link to="/home-value-austin" className="ev-link">→ FREE HOME VALUATION</Link>
              <Link to="/past-transactions" className="ev-link">→ PAST TRANSACTIONS</Link>
              <Link to="/about" className="ev-link">→ ABOUT TAYLOR SHERWOOD</Link>
              <Link to="/communities" className="ev-link">→ EXPLORE ALL COMMUNITIES</Link>
              <Link to="/sell" className="ev-link">→ SELLER GUIDE</Link>
              <Link to="/private-opportunities" className="ev-link">→ PRIVATE OPPORTUNITIES</Link>
              <Link to="/blog" className="ev-link">→ BLOG & MARKET INSIGHTS</Link>
              <Link to="/listings" className="ev-link">→ CURRENT LISTINGS</Link>

              <Link to="/austin-commercial-real-estate" className="ev-link">Commercial property</Link><Link to="/austin-luxury-homes-for-sale" className="ev-link">Luxury homes in Austin</Link><Link to="/austin-multifamily-report-2026" className="ev-link">Multifamily acquisitions</Link><Link to="/land-for-sale-austin" className="ev-link">Land brokerage</Link><Link to="/invest" className="ev-link">Investor advisory</Link><Link to="/about-austin-real-estate-advisory" className="ev-link">Austin real estate advisors</Link>
            </nav></div>
          </div>
        </section>
      </div>
      <div className="ev-sell-footer"><Suspense fallback={<div className="min-h-[100px]" />}><Footer /></Suspense></div>
    </div>
  );
};
export default Sell;

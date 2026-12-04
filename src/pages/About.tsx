import { lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Navigation from "@/components/Navigation";
import OptimizedImage from "@/components/OptimizedImage";
import SEOHead from "@/components/SEOHead";
import SchemaMarkup, { createFAQSchema, createBreadcrumbSchema } from "@/components/SchemaMarkup";
import { Button } from "@/components/ui/button";
import { testimonials } from "@/components/Testimonials";
import taylorAboutHeadshot from "@/assets/taylor-about-headshot.jpg.asset.json";
import heroPhoto from "@/assets/hero-luxury-austin.webp";
import lakePhoto from "@/assets/testimonial-split-lake-austin.webp";
import architecturePhoto from "@/assets/luxury-homes-austin-kitchen.webp";
import skylinePhoto from "@/assets/austin-skyline-parallax.webp";
import "./About.css";

const Footer = lazy(() => import("@/components/Footer"));
const services = [
  { title: "A considered purchase.", copy: "Neighborhood insight, careful due diligence, and access to opportunities beyond the public search. A clear view of what fits, and what does not.", link: "/buy", label: "Buying in Austin" },
  { title: "A purposeful sale.", copy: "Positioning, presentation, and negotiation built around your property. Taylor guides the strategy; the team carries it through with care.", link: "/sell", label: "Our selling approach" },
  { title: "An informed investment.", copy: "Acquisition guidance across residential, commercial, and land. We look beyond the asking price to the fundamentals that shape long-term value.", link: "/invest", label: "Investment advisory" },
];
const neighborhoods = [
  ["Barton Creek", "barton-creek"], ["West Lake Hills", "westlake-hills"],
  ["Lake Austin", "lake-austin"], ["Tarrytown", "tarrytown"],
  ["Rollingwood", "rollingwood"], ["Spanish Oaks", "spanish-oaks"],
];
const clientQuote = testimonials[2];
const Spacer = () => <div className="h-12 md:h-20" aria-hidden="true" />;

const About = () => (
  <div className="min-h-screen">
    <SEOHead fullTitle="About Echelon Property Group | Austin Real Estate Advisory" description="Meet Echelon Property Group, a Taylor Sherwood-led Austin real estate team bringing considered strategy, local insight, and personal attention to buyers, sellers, and investors." canonical="/about" />
    <SchemaMarkup schema={createBreadcrumbSchema([
      { name: "Home", url: "https://www.echelonpropertygroup.com/" },
      { name: "About", url: "https://www.echelonpropertygroup.com/about" },
    ])} />
    <SchemaMarkup schema={createFAQSchema([
      { question: "Who leads Echelon Property Group?", answer: "Echelon Property Group was founded by Taylor Sherwood, who leads the Austin real estate team and oversees its advisory strategy for buyers, sellers, and investors." },
      { question: "Where does Echelon Property Group work?", answer: "Echelon Property Group serves Austin and the Texas Hill Country, including Barton Creek, West Lake Hills, Lake Austin, Tarrytown, Rollingwood, and Spanish Oaks." },
      { question: "What services does Echelon Property Group offer?", answer: "The team provides buyer representation, seller advisory, off-market property sourcing, investment acquisitions, commercial representation, and land brokerage." },
      { question: "Which brokerage supports Echelon Property Group?", answer: "Echelon Property Group is brokered by Engel & Völkers Austin, pairing local advisory with a global real estate network." },
    ])} />
    <Navigation />
    <main className="about-story">
      <div className="h-12 md:h-20" aria-hidden="true" />
      <section className="about-hero" aria-labelledby="about-title">
        <OptimizedImage src={heroPhoto} alt="Contemporary Hill Country home overlooking the water" width={1366} height={768} priority />
        <div className="about-hero-copy flex h-full items-center pb-16 md:pb-24 lg:pb-32">
          <div className="container mx-auto px-6">
            <p className="about-kicker">OUR STORY</p>
            <h1 id="about-title" className="font-display font-normal">Echelon<br />Property Group</h1>
            <p className="mt-6 text-base md:text-lg">Rooted in Austin. Led by Taylor Sherwood.<br />Built around the people we represent.</p>
          </div>
        </div>
      </section>
      <Spacer />
      <section className="container mx-auto px-6" aria-labelledby="about-story-title">
        <div className="about-intro">
          <div><p className="about-kicker">THE IDEA BEHIND THE TEAM</p><h2 id="about-story-title" className="font-display">Personal by design.<br /><span className="italic">Considered at every step.</span></h2></div>
          <div className="about-body"><p>Taylor Sherwood founded Echelon Property Group to bring thoughtful strategy and personal attention to Austin real estate. Not a one-size-fits-all process, but advice shaped by the person, the property, and what comes next.</p><p>Today, that idea is carried forward by a growing, founder-led team. Taylor sets the direction. The team keeps the details moving. Our clients have a clear point of contact and a shared commitment behind every decision.</p></div>
        </div>
      </section>
      <Spacer />
      <div className="container mx-auto px-6 about-photo-spread">
        <figure><OptimizedImage src={lakePhoto} alt="Waterfront homes and tree-lined shores on Lake Austin" width={1200} height={900} /><figcaption>Austin, from a different perspective.</figcaption></figure>
        <figure><OptimizedImage src={architecturePhoto} alt="Thoughtfully designed kitchen in an Austin home" width={900} height={675} /><figcaption>The details that make a place your own.</figcaption></figure>
      </div>
      <Spacer />
      <section className="container mx-auto px-6 about-founder" aria-labelledby="about-founder-title">
        <figure><OptimizedImage src={taylorAboutHeadshot.url} alt="Taylor Sherwood, founder of Echelon Property Group" width={800} height={1000} /><figcaption>Taylor Sherwood · Founder</figcaption></figure>
        <div><p className="about-kicker">FOUNDER-LED. TEAM-DELIVERED.</p><h2 id="about-founder-title" className="font-display">The standard starts<br /><span className="italic">with Taylor.</span></h2><p className="text-xs text-muted-foreground">REALTOR® · CLHMS · ABR · GRI</p><div className="about-body"><p>More than a decade of residential, commercial, land, and off-market experience informs Taylor's approach: listen carefully, understand the market, and give clients a clear reason behind every recommendation.</p><p className="mt-6">As founder, he stays close to the strategy and the relationships. Echelon Property Group brings a team's coordination to that personal standard, from the first conversation through the closing table.</p></div><Link to="/taylor-sherwood" className="about-link mt-8">Meet Taylor Sherwood <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></div>
      </section>
      <Spacer />
      <section className="bg-secondary py-12 md:py-20" aria-labelledby="about-services-title"><div className="container mx-auto px-6"><p className="about-kicker">ONE TEAM. YOUR NEXT CHAPTER.</p><h2 id="about-services-title" className="font-display">Different goals.<br /><span className="italic">The same care.</span></h2><div className="about-services">{services.map((service, index) => <article key={service.link}><p className="text-xs text-gold">0{index + 1}</p><h3 className="font-display">{service.title}</h3><p className="about-body">{service.copy}</p><Link to={service.link} className="about-link">{service.label} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></article>)}</div></div></section>
      <Spacer />
      <section className="container mx-auto px-6" aria-labelledby="about-place-title"><OptimizedImage src={skylinePhoto} alt="Austin skyline beside Lady Bird Lake" width={1600} height={900} className="about-place-photo" /><div className="about-place-copy"><div><p className="about-kicker">OUR PLACE IN AUSTIN</p><h2 id="about-place-title" className="font-display">A city of neighborhoods.<br /><span className="italic">A network of relationships.</span></h2></div><div><p className="about-body">A waterfront address, a quiet central street, a stretch of Hill Country land. Each comes with its own questions. Our local relationships and neighborhood knowledge help clients see beyond the listing and understand the place.</p><nav className="about-neighborhoods" aria-label="Explore Austin neighborhoods">{neighborhoods.map(([name, slug]) => <Link key={slug} to={`/communities/${slug}`}>{name}</Link>)}</nav><Link to="/off-market-real-estate-austin" className="about-link mt-8">Explore private opportunities <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></div></div></section>
      <Spacer />
      <section className="bg-secondary py-12 md:py-20" aria-labelledby="about-platform-title"><div className="container mx-auto px-6 about-intro"><div><p className="about-kicker">LOCAL ADVISORY. GLOBAL CONNECTION.</p><h2 id="about-platform-title" className="font-display">Our team.<br /><span className="italic">A wider reach.</span></h2></div><div><p className="about-body">Echelon Property Group is brokered by Engel & Völkers Austin. Our clients work with a local team that knows their goals, supported by an international network that connects properties and people beyond Austin.</p><Link to="/why-engel-volkers" className="about-link mt-8">Our brokerage platform <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></div></div></section>
      <Spacer />
      <section className="container mx-auto px-6 about-quote" aria-labelledby="about-clients-title"><p className="about-kicker">THE RELATIONSHIPS BEHIND THE WORK</p><h2 id="about-clients-title" className="font-display">In our clients' words.</h2>{clientQuote && <figure><blockquote className="font-light">“{clientQuote.quote}”</blockquote><figcaption><cite>{clientQuote.name} · {clientQuote.context}</cite></figcaption></figure>}<Link to="/reviews" className="about-link mt-8">More client experiences <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></section>
      <Spacer />
      <section className="about-closing bg-secondary py-12 md:py-20"><div className="container mx-auto px-6"><p className="about-kicker">YOUR NEXT CHAPTER</p><h2 className="font-display">It starts with a conversation.</h2><p className="about-body">Tell us what you're considering. We'll listen, ask the right questions, and help you see the next step clearly.</p><Button asChild variant="outline" className="rounded-none"><Link to="/contact">Connect with our team <ArrowRight className="ml-3 h-4 w-4" aria-hidden="true" /></Link></Button></div></section>
    </main>
    <Suspense fallback={<div className="min-h-[100px]" />}><Footer /></Suspense>
  </div>
);
export default About;

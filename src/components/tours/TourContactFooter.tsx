import { Link } from "react-router-dom";
import { Phone, Mail, Instagram, Linkedin, ArrowUpRight } from "lucide-react";
import taylorPortrait from "@/assets/sell-taylor-portrait.webp.asset.json";
import evVilla from "@/assets/ev-villa-white.png.asset.json";
import { AGENT_PHONE, AGENT_PHONE_DISPLAY } from "@/lib/tours";

export default function TourContactFooter() {
  return <footer className="tour-contact-footer" role="contentinfo" aria-label="Taylor Sherwood contact">
    <div className="tour-contact-grid">
      <div className="tour-contact-portrait"><img src={taylorPortrait.url} alt="Taylor Sherwood, founder of Echelon Property Group" loading="lazy" /></div>
      <div className="tour-contact-copy">
        <p className="tour-eyebrow">Your advisor, every step of the way</p>
        <h2>Taylor Sherwood</h2>
        <p className="tour-contact-title">Founder, Echelon Property Group | Engel and Völkers Austin</p>
        <div className="tour-contact-links">
          <a href={`tel:${AGENT_PHONE}`}><Phone size={17} />{AGENT_PHONE_DISPLAY}</a>
          <a href="mailto:info@echelonpropertygroup.com"><Mail size={17} />info@echelonpropertygroup.com</a>
        </div>
        <div className="tour-contact-actions"><a href={`tel:${AGENT_PHONE}`} className="tour-button tour-button-light">Call Taylor <ArrowUpRight size={16} /></a><a href={`sms:${AGENT_PHONE}`} className="tour-button tour-button-outline-light">Text Taylor</a></div>
        <address>Engel &amp; Völkers Austin<br />3700 Bee Caves Rd, Ste 102<br />Austin, TX 78746</address>
        <div className="tour-contact-social"><a href="https://www.instagram.com/theinvestorbroker" target="_blank" rel="noopener noreferrer"><Instagram size={17} />@theinvestorbroker</a><a href="https://www.linkedin.com/in/taylorsherwood/" target="_blank" rel="noopener noreferrer"><Linkedin size={17} />Taylor Sherwood</a></div>
      </div>
    </div>
    <div className="tour-contact-legal">
      <Link to="/" aria-label="Echelon Property Group home" className="tour-contact-villa"><img src={evVilla.url} alt="Engel & Völkers" title="Brokered by Engel & Völkers Austin" loading="lazy" decoding="async" /></Link>
      <div><a href="https://www.dropbox.com/scl/fi/ism1gkeqt0bol9srh3b0a/IABS-1-2.pdf?rlkey=l05zn9bqqmg8e1ru4qjzsnd1o&dl=0" target="_blank" rel="noopener noreferrer">Information About Brokerage Services (IABS)</a><a href="https://tinyurl.com/3mcfufa8" target="_blank" rel="noopener noreferrer">TREC Consumer Protection Notice</a><p>© {new Date().getFullYear()} Echelon Property Group</p></div>
    </div>
  </footer>;
}
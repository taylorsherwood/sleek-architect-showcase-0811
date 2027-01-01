import { Link } from "react-router-dom";
import { Phone, Mail, Instagram, Linkedin, ArrowUpRight } from "lucide-react";
import taylorPortrait from "@/assets/sell-taylor-portrait.webp.asset.json";
import evVilla from "@/assets/ev-villa-white.png.asset.json";
import { DEFAULT_TOUR_AGENT, agentFirstName, agentPhoneHref, tourAgentName, type TourAgent } from "@/lib/tourAgent";

export default function TourContactFooter({ agent }: { agent?: TourAgent | null }) {
  const advisor = agent ?? DEFAULT_TOUR_AGENT;
  const name = tourAgentName(agent);
  const firstName = agentFirstName(name);
  const phone = advisor.phone?.trim() || "";
  const phoneHref = agentPhoneHref(phone);
  const portrait = agent ? agent.headshot_url : taylorPortrait.url;
  const initials = name.split(/\s+/).map(part => part.charAt(0)).slice(0, 2).join("");
  const title = advisor.title ? `${advisor.title}, Echelon Property Group` : "Echelon Property Group";

  return <footer className="tour-contact-footer" role="contentinfo" aria-label={`${name} contact`}>
    <div className="tour-contact-grid">
      <div className="tour-contact-portrait">{portrait ? <img src={portrait} alt={`${name}, ${advisor.title || "advisor"} at Echelon Property Group`} loading="lazy" /> : <div className="tour-contact-portrait-empty" aria-hidden="true">{initials}</div>}</div>
      <div className="tour-contact-copy">
        <p className="tour-eyebrow">Your advisor, every step of the way</p>
        <h2>{name}</h2>
        <p className="tour-contact-title">{title} | Engel &amp; Völkers Austin</p>
        <div className="tour-contact-links">
          {phoneHref && <a href={`tel:${phoneHref}`}><Phone size={17} />{phone}</a>}
          <a href={`mailto:${advisor.email}`}><Mail size={17} />{advisor.email}</a>
        </div>
        <div className="tour-contact-actions">{phoneHref ? <><a href={`tel:${phoneHref}`} className="tour-button tour-button-light">Call {firstName} <ArrowUpRight size={16} /></a><a href={`sms:${phoneHref}`} className="tour-button tour-button-outline-light">Text {firstName}</a></> : <a href={`mailto:${advisor.email}`} className="tour-button tour-button-light">Email {firstName} <ArrowUpRight size={16} /></a>}</div>
        <address>Engel &amp; Völkers Austin<br />3700 Bee Caves Rd, Ste 102<br />Austin, TX 78746</address>
        {(advisor.instagram_url || advisor.linkedin_url) && <div className="tour-contact-social">{advisor.instagram_url && <a href={advisor.instagram_url} target="_blank" rel="noopener noreferrer"><Instagram size={17} />Instagram</a>}{advisor.linkedin_url && <a href={advisor.linkedin_url} target="_blank" rel="noopener noreferrer"><Linkedin size={17} />LinkedIn</a>}</div>}
      </div>
    </div>
    <div className="tour-contact-legal">
      <Link to="/" aria-label="Echelon Property Group home" className="tour-contact-villa"><img src={evVilla.url} alt="Engel & Völkers" title="Brokered by Engel & Völkers Austin" loading="lazy" decoding="async" /></Link>
      <div><a href="https://www.dropbox.com/scl/fi/ism1gkeqt0bol9srh3b0a/IABS-1-2.pdf?rlkey=l05zn9bqqmg8e1ru4qjzsnd1o&dl=0" target="_blank" rel="noopener noreferrer">Information About Brokerage Services (IABS)</a><a href="https://tinyurl.com/3mcfufa8" target="_blank" rel="noopener noreferrer">TREC Consumer Protection Notice</a><p>Each brokerage is independently owned and operated.</p></div>
    </div>
  </footer>;
}

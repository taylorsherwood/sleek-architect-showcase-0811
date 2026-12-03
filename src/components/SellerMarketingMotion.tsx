import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import marketingAerial from "@/assets/sell/marketing-aerial.webp.asset.json";
const marketingVideo = "https://res.cloudinary.com/dp4xn1jto/video/upload/q_90,br_8m,f_mp4/My_Movie_4_gxjr7u";
const marketingPoster = marketingAerial.url;

export default function SellerMarketingMotion() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(min-width: 768px)");
    let inView = false;
    const play = () => {
      if (inView && desktop.matches && !motion.matches) void video.play().catch(() => {});
    };
    const update = () => {
      if (!desktop.matches || motion.matches) {
        video.pause();
        if (video.hasAttribute("src")) { video.removeAttribute("src"); video.load(); }
      } else if (inView) {
        if (!video.hasAttribute("src")) { video.src = marketingVideo; video.load(); }
        play();
      } else video.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    }, { threshold: 0.1 });
    observer.observe(section);
    video.addEventListener("canplay", play);
    motion.addEventListener("change", update);
    desktop.addEventListener("change", update);
    return () => {
      observer.disconnect();
      video.removeEventListener("canplay", play);
      motion.removeEventListener("change", update);
      desktop.removeEventListener("change", update);
      video.pause();
    };
  }, []);

  return (
    <section ref={sectionRef} className="ev-photo ev-marketing-motion" aria-labelledby="marketing-motion-title">
      <video ref={videoRef} poster={marketingPoster} muted loop playsInline preload="none" aria-hidden="true" className="ev-photo-media" width={1920} height={1080} />
      <div className="ev-container">
        <p className="ev-label">IMAGE IN MOTION</p>
        <h2 id="marketing-motion-title">Marketing in motion.<br /><span>That <em>Moves</em> Buyers.</span></h2>
        <p className="ev-motion-position">Most agents list. We position.</p>
        <p className="ev-body">Cinematic presentation is part of how we position exceptional homes to stand apart, attract attention, and drive stronger perceived value.</p>
        <div className="ev-actions"><Button asChild variant="link" className="ev-motion-link"><Link to="/contact">See how your property would be positioned <ArrowRight size={16} aria-hidden="true" /></Link></Button></div>
      </div>
    </section>
  );
}
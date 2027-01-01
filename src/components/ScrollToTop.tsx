import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      return;
    }

    // Lazy pages render after the route change, so wait for the target to exist.
    const id = decodeURIComponent(hash.slice(1));
    const deadline = Date.now() + 3000;
    let frame = 0;

    const place = () => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: "instant", block: "start" });
        return;
      }
      if (Date.now() < deadline) {
        frame = requestAnimationFrame(place);
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      }
    };

    frame = requestAnimationFrame(place);
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash]);

  return null;
};

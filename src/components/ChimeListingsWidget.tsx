import { useEffect, useRef, useState } from "react";

// The widget lays out its cards at the frame's full width, so shrinking the
// frame itself leaves empty space. Scaling the frame keeps its composition
// and renders the whole block smaller.
const SCALE = 0.9;
// Only the embedded listings frame may resize this block, within sane bounds.
const WIDGET_ORIGINS = ["https://www.austinareahomesearch.com", "https://austinareahomesearch.com"];
const MIN_HEIGHT = 200;
const MAX_HEIGHT = 6000;

const ChimeListingsWidget = () => {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(800);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (!WIDGET_ORIGINS.includes(e.origin) || !ref.current || e.source !== ref.current.contentWindow) return;
      try {
        const data = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
        if (data?.from === "chimeSite" && data?.event === "updateBodyRect") {
          const next = Number(data?.data?.height);
          if (Number.isFinite(next) && next > 0) setHeight(Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, Math.round(next))));
        }
      } catch {
        /* ignore unrelated messages */
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return (
    <section className="pt-4 md:pt-6 pb-4 md:pb-6 bg-background">
      <div className="container mx-auto px-6">
        <div style={{ height: Math.round(height * SCALE), overflow: "hidden" }}>
          <iframe
            ref={ref}
            id="chimeWidget"
            title="Featured listings"
            src="https://www.austinareahomesearch.com/api-site/widget/95207"
            style={{
              width: "100%",
              height: `${height}px`,
              border: 0,
              display: "block",
              transform: `scale(${SCALE})`,
              transformOrigin: "top center",
            }}
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
};

export default ChimeListingsWidget;

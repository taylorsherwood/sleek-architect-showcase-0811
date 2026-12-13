import { useEffect, useRef } from "react";

const ChimeListingsWidget = () => {
  const ref = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      try {
        const data = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
        if (data?.from === "chimeSite" && data?.event === "updateBodyRect" && ref.current) {
          ref.current.style.height = `${data.data.height}px`;
        }
      } catch {
        /* ignore unrelated messages */
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);
  return (
    <section className="pt-12 md:pt-16 pb-4 md:pb-6 bg-background">
      <div className="container mx-auto px-6">
        <iframe
          ref={ref}
          id="chimeWidget"
          title="Featured listings"
          src="https://www.austinareahomesearch.com/api-site/widget/95207"
          style={{ width: "100%", height: "800px", border: 0 }}
          loading="lazy"
        />
      </div>
    </section>
  );
};

export default ChimeListingsWidget;

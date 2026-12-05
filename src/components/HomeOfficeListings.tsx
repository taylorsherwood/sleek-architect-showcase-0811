import { useEffect, useRef } from "react";

type HomeOfficeListingsProps = {
  /** Spacing above the section heading, so each page can match its own rhythm. */
  topSpacing?: string;
};

const HomeOfficeListings = ({ topSpacing = "pt-4 md:pt-8" }: HomeOfficeListingsProps) => {
  const frameRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (!frameRef.current || e.source !== frameRef.current.contentWindow) return;
      try {
        const data = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
        if (data?.from === "chimeSite" && data.event === "updateBodyRect" && data.data?.height) {
          frameRef.current.style.height = `${data.data.height}px`;
        }
      } catch {
        /* ignore unrelated messages */
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return () => window.removeEventListener("message", onMessage);
  }, []);

  return () => {
      if (widget.parentNode === widgetRef.current) {
        widgetRef.current.removeChild(widget);
      }
    };
  }, []);

  return (
    <section aria-label="Current Austin property listings" className={`bg-secondary ${topSpacing} pb-20 md:pb-28`}>
      <div className="container mx-auto px-6 mb-12">
        <div className="max-w-[1200px] mx-auto">
          <p className="text-minimal text-gold mb-4 font-extrabold">FROM THE SHOP</p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-normal text-architectural">
            Featured Austin Luxury Properties
          </h2>
        </div>
      </div>
      <div className="container mx-auto px-6">
        <div className="max-w-[1200px] mx-auto">
          <iframe
            ref={frameRef}
            id="chimeWidget"
            title="Featured Austin listings"
            src="https://www.austinareahomesearch.com/api-site/widget/94998"
            loading="lazy"
            className="block w-full border-0"
            style={{ height: 720 }}
          />
          <noscript>
            <p className="text-center text-muted-foreground">
              View current listings in{" "}
              <a href="https://www.austinareahomesearch.com/" className="underline">
                our property search portal
              </a>
              .
            </p>
          </noscript>
        </div>
      </div>
    </section>
  );
};

export default HomeOfficeListings;

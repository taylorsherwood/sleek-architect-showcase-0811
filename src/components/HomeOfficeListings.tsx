import { useEffect, useRef, useState } from "react";

type HomeOfficeListingsProps = {
  /** Spacing above the section heading, so each page can match its own rhythm. */
  topSpacing?: string;
};

const HomeOfficeListings = ({ topSpacing = "pt-4 md:pt-8" }: HomeOfficeListingsProps) => {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const cropRef = useRef<HTMLDivElement>(null);
  const [cropHeight, setCropHeight] = useState(1983);
  const [headerHeight, setHeaderHeight] = useState(243);
  const [reportedHeight, setReportedHeight] = useState(0);

  useEffect(() => {
    const crop = cropRef.current;
    if (!crop) return;
    // The cross-origin widget uses 420px cards with 20px row gaps on
    // desktop/tablet, and 0.64-width images plus 171px details on phones.
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      // The widget can hide its filters independently of the iframe width.
      // Its full height includes 440px row pitches and 70px trailing space;
      // retain the actual header remainder instead of assuming filter height.
      const desktopHeight = reportedHeight > 2000
        ? (reportedHeight % 440) + 4 * 440 - 70
        : width <= 960 ? 1803 : 1983;
      const topCrop = width < 640 ? 63 : desktopHeight - 1740;
      setHeaderHeight(topCrop);
      setCropHeight(width < 640 ? Math.floor(4 * (width * 0.64 + 171)) : 1740);
    });
    observer.observe(crop);
    return () => observer.disconnect();
  }, [reportedHeight]);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (!frameRef.current || e.source !== frameRef.current.contentWindow) return;
      try {
        const data = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
        if (data?.from === "chimeSite" && data.event === "updateBodyRect" && data.data?.height) {
          frameRef.current.style.height = `${data.data.height}px`;
          setReportedHeight(Number(data.data.height));
        }
      } catch {
        /* ignore unrelated messages */
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return (
    <section aria-label="Current Austin property listings" className={`home-white-band ${topSpacing} pb-20 md:pb-28`}>
      <div className="container mx-auto px-6 mb-12">
        <div className="max-w-[1200px] mx-auto">
          <p className="text-minimal text-gold mb-4 font-extrabold">{"\n\nFROM THE SHOP"}</p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-normal text-architectural">
            Featured Austin Luxury Properties
          </h2>
        </div>
      </div>
      <div className="container mx-auto px-6">
        <div
          ref={cropRef}
          className="max-w-[1200px] mx-auto overflow-clip"
          style={{ height: cropHeight }}
        >
          <iframe
            ref={frameRef}
            id="chimeWidget"
            title="Featured Austin listings"
            src="https://www.austinareahomesearch.com/api-site/widget/95237"
            loading="lazy"
            scrolling="no"
            className="block w-full border-0"
            style={{ height: 720, transform: `translateY(-${headerHeight}px)` }}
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

import { createElement } from "react";

type HomeOfficeListingsProps = {
  /** Spacing above the section heading, so each page can match its own rhythm. */
  topSpacing?: string;
};

const HomeOfficeListings = ({ topSpacing = "pt-4 md:pt-8" }: HomeOfficeListingsProps) => {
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
        <div className="max-w-[1200px] mx-auto">
          {createElement("realscout-office-listings", {
            "agent-encoded-id": "QWdlbnQtMjg5NDU2",
            "sort-order": "PRICE_HIGH",
            "listing-status": "For Sale",
            style: { "--rs-listing-divider-color": "#404040", width: "100%", display: "block" },
          })}
          <noscript>
            <p className="text-center text-muted-foreground">
              View current listings in{" "}
              <a href="https://taylorsherwood.realscout.com/" className="underline">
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

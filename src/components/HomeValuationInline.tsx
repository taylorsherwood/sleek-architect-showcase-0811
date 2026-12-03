const LOFTY_VALUATION_URL = "https://taylorsherwood.lofty.me/propertyvalue";

const HomeValuationInline = () => (
  <section
    id="home-valuation"
    className="py-20 md:py-24"
    style={{ background: "#f6f4f0", scrollMarginTop: "6rem" }}
  >
    <div className="mx-auto px-6" style={{ maxWidth: "980px" }}>
      <div className="flex items-center justify-center gap-3 mb-9 md:mb-10" aria-hidden="true">
        <span className="block h-px w-16 md:w-20" style={{ background: "linear-gradient(to right, transparent, #b9a06c)" }} />
        <span className="block h-1.5 w-1.5 rotate-45" style={{ background: "#b9a06c" }} />
        <span className="block h-px w-6" style={{ background: "#b9a06c" }} />
        <span className="block h-2 w-2 rotate-45 border" style={{ borderColor: "#b9a06c" }} />
        <span className="block h-px w-6" style={{ background: "#b9a06c" }} />
        <span className="block h-1.5 w-1.5 rotate-45" style={{ background: "#b9a06c" }} />
        <span className="block h-px w-16 md:w-20" style={{ background: "linear-gradient(to left, transparent, #b9a06c)" }} />
      </div>

      <div className="max-w-[780px] mx-auto text-center mb-10 md:mb-12">
        <p className="text-minimal text-gold mb-4">COMPLIMENTARY VALUATION</p>
        <h2 className="text-4xl md:text-5xl lg:text-6xl font-display font-normal text-primary leading-[1.1] mb-4 text-balance">
          What's Your Property Worth?
        </h2>
        <p className="text-foreground/65 leading-relaxed max-w-2xl mx-auto text-base md:text-lg text-balance">
          Get a complimentary estimate of your home's value.
        </p>
      </div>

      <a
        href={LOFTY_VALUATION_URL}
        className="flex w-full items-center justify-center gap-2 bg-primary text-primary-foreground px-8 py-5 text-sm tracking-[0.18em] uppercase transition-colors duration-300 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
        style={{ maxWidth: "940px", marginInline: "auto" }}
      >
        View Home Value <span aria-hidden="true">→</span>
      </a>

      <p className="text-center text-[11px] tracking-wide text-foreground/40 mt-4 max-w-md mx-auto">
        Your information is kept strictly confidential.
      </p>
    </div>
  </section>
);

export default HomeValuationInline;

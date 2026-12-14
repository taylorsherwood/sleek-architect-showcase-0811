import { useState, useEffect, useRef, useLayoutEffect, type CSSProperties, type MouseEvent as ReactMouseEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight, Menu, Minus, Plus, X } from "lucide-react";
import evWordmarkAsset from "@/assets/engel-voelkers-wordmark.png.asset.json";
import evCombinedAsset from "@/assets/engel-volkers-echelon-logo.png.asset.json";
import openingMark from "@/assets/echelon-opening-mark.webp";

const logoMobile = "/images/echelon-property-group-header.webp";
const evWordmark = evWordmarkAsset.url;
const evCombined = evCombinedAsset.url;

const BRONZE = "#303030";
const IVORY = "#F4F4F4";
const CHARCOAL = "#303030";

interface NavChild {
  href: string;
  label: string;
  external?: boolean;
}

interface NavLink {
  href: string;
  label: string;
  external?: boolean;
  children?: NavChild[];
}

const DESKTOP_BP = "min-[1280px]";

const Navigation = ({ editorialHome = false, openingSectionSelector }: { editorialHome?: boolean; openingSectionSelector?: string }) => {
  const [pastHero, setPastHero] = useState(false);
  useEffect(() => {
    if (!editorialHome) return;
    const openingSection = openingSectionSelector ? document.querySelector(openingSectionSelector) : null;
    const update = () => setPastHero(openingSection ? openingSection.getBoundingClientRect().bottom <= 0 : window.scrollY > 80);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const observer = openingSection ? new ResizeObserver(update) : null;
    if (openingSection) observer?.observe(openingSection);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      observer?.disconnect();
    };
  }, [editorialHome, openingSectionSelector]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const closeTimer = useRef<number | null>(null);
  const location = useLocation();
  const { isAdmin } = useAuth();

  const cancelClose = () => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };
  const openNow = (key: string) => {
    cancelClose();
    setOpenDropdown(key);
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => {
      setOpenDropdown(null);
      closeTimer.current = null;
    }, 200);
  };

  useEffect(() => {
    cancelClose();
    setOpenDropdown(null);
    setIsMenuOpen(false);
  }, [location.pathname]);


  const links: NavLink[] = [
    {
      href: "/search",
      label: "Search",
      children: [
        { href: "/search", label: "Echelon Listings" },
        { href: "/austin-luxury-homes-for-sale", label: "Austin Luxury Homes" },
        { href: "/listings/commercial-investment-austin", label: "Commercial & Investment" },
        { href: "/land-ranch", label: "Land & Ranch" },
        { href: "/land-development", label: "Land Development" },
        { href: "/past-transactions", label: "Past Transactions" },
      ],
    },
    { href: "/buy", label: "Buy" },
    { href: "/sell", label: "Sell" },
    { href: "/invest", label: "Invest" },
    { href: "/communities", label: "Communities" },
    { href: "/developments", label: "Developments" },
    { href: "/off-market-real-estate-austin", label: "Private Access" },
    {
      href: "/blog",
      label: "Insights",
      children: [
        { href: "/blog", label: "Blog & Press" },
        { href: "/market-intelligence", label: "Market Intelligence" },
        { href: "/austin-relocation-guide", label: "Buyer Relocation Guide" },
      ],
    },
    {
      href: "/about",
      label: "About",
      children: [
        { href: "/about", label: "Meet the Team" },
        { href: "/why-engel-volkers", label: "Why Engel & Völkers" },
        { href: "/reviews", label: "What our Clients are Saying" },
      ],
    },
  ];

  const isActive = (link: NavLink) =>
    location.pathname === link.href ||
    link.children?.some((c) => location.pathname === c.href);

  // Desktop nav item typography
  const desktopLinkStyle: React.CSSProperties = {
    fontFamily: '"Engel Voelkers Text", sans-serif',
    fontSize: "14.5px",
    letterSpacing: "0.04em",
    fontWeight: 500,
    lineHeight: 1,
    color: CHARCOAL,
    whiteSpace: "nowrap",
    textTransform: "none",
    display: "inline-flex",
    alignItems: "center",
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 h-32 md:h-28 lg:h-[6.5rem] ${editorialHome ? `home-editorial-nav ${pastHero ? "is-scrolled" : ""}` : ""}`}
      style={{
        overflow: "visible",
        borderBottom: "1px solid #D6D6D6",
        WebkitBackdropFilter: "blur(6px)",
        backdropFilter: "blur(6px)",
      }}
    >
      <div className="nav-surface absolute inset-0 pointer-events-none" style={{ background: "rgba(255, 255, 255, 0.96)" }} />

      <div
        className={`relative w-full h-full flex items-center px-4 md:px-6 min-[1280px]:px-5 justify-center min-[1280px]:justify-between pb-3 min-[1280px]:pb-0 min-[1280px]:max-w-[1288px] min-[1280px]:mx-auto`}
        style={{ overflow: "visible" }}
      >
        {/* Logo - LEFT */}
        <Link
          to="/"
          onClick={() => {
            if (location.pathname === "/") window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="nav-brand flex items-center shrink-0"
          style={{ height: "100%" }}
        >
          {editorialHome && (
            <img
              src={openingMark}
              alt="Echelon Property Group"
              className="home-opening-mark hidden h-auto object-contain"
              width={1037}
              height={1454}
              loading="eager"
              decoding="async"
            />
          )}
          <span className="nav-normal-brand flex min-[1280px]:hidden items-center">
            <img
              src={evWordmark}
              alt="Engel & Völkers"
              title="Brokered by Engel & Völkers Austin"
              className="h-[17px] max-[350px]:h-[15px] w-auto object-contain shrink-0 mr-6"
              loading="eager"
              decoding="async"
              width={1066}
              height={137}
            />
            <span aria-hidden="true" className="w-px h-16 md:h-14 bg-gold shrink-0" />
            <img
              src={logoMobile}
              alt="Echelon Property Group"
              title="Echelon Property Group, Austin Luxury Real Estate"
              className="w-auto h-[84px] md:h-[76px] lg:h-[72px] shrink-0 object-contain ml-[22px] -translate-y-1"
              loading="eager"
              decoding="async"
              fetchPriority="high"
              width={161}
              height={150}
            />
          </span>
          <img
            src={evCombined}
            alt="Brokered by Engel & Völkers Austin"
            title="Brokered by Engel & Völkers Austin"
            className="nav-normal-brand hidden min-[1280px]:block w-auto max-w-none shrink-0 object-contain"
            style={{ height: "30px", maxWidth: "none", aspectRatio: "1916 / 398", transform: "translate(28px, -3px)" }}
            loading="eager"
            decoding="async"
            width={1916}
            height={398}
          />
        </Link>

        {/* Desktop nav - CENTER */}
        <div
          className="hidden min-[1280px]:flex items-center absolute left-1/2 top-1/2"
          style={{ overflow: "visible", gap: "36px", transform: "translate(calc(-50% + 30px), -50%)" }}
        >
          <ul
            className="flex items-center list-none p-0 m-0"
            style={{ overflow: "visible", gap: "36px" }}
          >
            {links.map((link) => (
              <li
                key={link.href}
                className="relative flex items-center"
                style={{ overflow: "visible" }}
                onMouseEnter={link.children ? () => openNow(link.href) : undefined}
                onMouseLeave={link.children ? () => scheduleClose() : undefined}
              >
                <DesktopNavAnchor link={link} active={!!isActive(link)} style={desktopLinkStyle} />
                {link.children && openDropdown === link.href && (
                  <DesktopDropdown
                    onMouseEnter={() => openNow(link.href)}
                    onMouseLeave={() => scheduleClose()}
                  >
                    {link.children.map((child) => (
                      <DropdownItem
                        key={child.href}
                        href={child.href}
                        label={child.label}
                        active={location.pathname === child.href}
                      />
                    ))}
                  </DesktopDropdown>
                )}
              </li>
            ))}

          </ul>
        </div>

        {/* Client Portal - RIGHT */}
        <div
          className="hidden min-[1280px]:flex items-center shrink-0"
          style={{ overflow: "visible", transform: "translateX(10px) translateY(-2px)" }}
        >
          <ClientPortalButton />
        </div>

        {/* Mobile toggle */}
        <Dialog.Root open={isMenuOpen} onOpenChange={(open) => { setIsMenuOpen(open); setOpenDropdown(null); }}>
          <Dialog.Trigger asChild>
            <Button variant="ghost" size="icon" className="min-[1280px]:hidden absolute right-2 md:right-6 rounded-none hover:bg-transparent" aria-label="Open menu">
              <Menu className="!h-6 !w-6" strokeWidth={1} />
            </Button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="editorial-menu-overlay" />
            <Dialog.Content className="editorial-menu" aria-describedby={undefined}>
              <div className="editorial-menu-heading">
                <Dialog.Title className="editorial-menu-brand">Echelon Property Group</Dialog.Title>
                <Dialog.Close asChild>
                  <Button variant="ghost" size="icon" className="editorial-menu-close" aria-label="Close menu">
                    <X className="!h-6 !w-6" strokeWidth={1} />
                  </Button>
                </Dialog.Close>
              </div>
              <div className="editorial-menu-scroll" data-lenis-prevent>
                <ul className="editorial-menu-links">
                  {links.map((link, index) => (
                    <li key={link.href} className="editorial-menu-row">
                      <div className="editorial-menu-line">
                        <span className="editorial-menu-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                        {link.children ? (
                          <Button variant="ghost" className="editorial-menu-link" aria-expanded={openDropdown === link.href} aria-controls={`menu-section-${index}`} onClick={() => setOpenDropdown(openDropdown === link.href ? null : link.href)}>
                            <span>{link.label}</span>
                            {openDropdown === link.href ? <Minus strokeWidth={1} /> : <Plus strokeWidth={1} />}
                          </Button>
                        ) : (
                          <Button variant="ghost" asChild className="editorial-menu-link">
                            <Link to={link.href} aria-current={isActive(link) ? "page" : undefined} onClick={() => setIsMenuOpen(false)}>{link.label}<ArrowUpRight strokeWidth={1} /></Link>
                          </Button>
                        )}
                      </div>
                      {link.children && (
                        <div id={`menu-section-${index}`} className="editorial-menu-subsection" hidden={openDropdown !== link.href}>
                          {link.children.map(child => (
                            <Link key={child.href} to={child.href} aria-current={location.pathname === child.href ? "page" : undefined} onClick={() => setIsMenuOpen(false)}>{child.label}<ArrowUpRight size={14} strokeWidth={1} /></Link>
                          ))}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
                <div className="editorial-menu-footer">
                  <span>Austin, Texas</span>
                  {isAdmin && (
                    <Button variant="ghost" asChild className="editorial-menu-portal">
                      <Link to="/admin/tours" onClick={() => setIsMenuOpen(false)}>Buyer Tours<ArrowUpRight size={16} strokeWidth={1} /></Link>
                    </Button>
                  )}
                  <Button variant="ghost" asChild className="editorial-menu-portal">
                    <a href="https://portal.echelonpropertygroup.com/login" target="_blank" rel="noopener noreferrer nofollow">Client Portal<ArrowUpRight size={16} strokeWidth={1} /></a>
                  </Button>
                </div>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>

    </nav>
  );
};

/* --------------------------------------------------------------------------
 * Desktop nav anchor (renders Link or <a>, with text-width active underline)
 * ------------------------------------------------------------------------ */
const DesktopNavAnchor = ({
  link,
  active,
  style,
}: {
  link: NavLink;
  active: boolean;
  style: React.CSSProperties;
}) => {
  const location = useLocation();
  const inner = (
    <>
      <span
        className="relative inline-block"
        style={{
          paddingBottom: "6px",
        }}
      >
        {link.label}
        <span
          aria-hidden
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: "1.5px",
            background: BRONZE,
            transformOrigin: "center",
            transform: active ? "scaleX(1)" : "scaleX(0)",
            transition: "transform 220ms ease",
          }}
          className="nav-underline"
        />
      </span>
      {link.children && (
        <span
          style={{
            marginLeft: "6px",
            fontSize: "8px",
            opacity: 0.4,
            lineHeight: 1,
          }}
        >
          ▼
        </span>
      )}
    </>
  );

  const commonClass = "group cursor-pointer";
  const onHover = (e: React.MouseEvent<HTMLElement>, hovered: boolean) => {
    const el = e.currentTarget.querySelector<HTMLElement>(".nav-underline");
    if (el && !active) el.style.transform = hovered ? "scaleX(1)" : "scaleX(0)";
    (e.currentTarget as HTMLElement).style.color = hovered ? BRONZE : CHARCOAL;
  };

  if (link.external) {
    return (
      <a
        href={link.href}
        rel="noopener"
        className={commonClass}
        style={style}
        onMouseEnter={(e) => onHover(e, true)}
        onMouseLeave={(e) => onHover(e, false)}
      >
        {inner}
      </a>
    );
  }
  return (
    <Link
      to={link.href}
      onClick={() => {
        if (link.href === "/" && location.pathname === "/") window.scrollTo({ top: 0, behavior: "smooth" });
      }}
      className={commonClass}
      style={style}
      onMouseEnter={(e) => onHover(e, true)}
      onMouseLeave={(e) => onHover(e, false)}
    >
      {inner}
    </Link>
  );
};

/* --------------------------------------------------------------------------
 * Shared dropdown item
 * ------------------------------------------------------------------------ */
const DropdownItem = ({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) => (
  <Link
    to={href}
    className="block relative echelon-dropdown-item"
    style={{
      fontFamily: '"Engel Voelkers Text", sans-serif',
      fontSize: "13.5px",
      fontWeight: 500,
      letterSpacing: "0.01em",
      lineHeight: 1.2,
      color: active ? BRONZE : CHARCOAL,
      padding: "11px 20px",
      borderRadius: 0,
      whiteSpace: "nowrap",
      textTransform: "none",
      transition: "background-color 160ms ease, color 160ms ease",
    }}
  >
    <span
      aria-hidden
      className="echelon-dropdown-bar"
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        bottom: 0,
        width: "2px",
        background: BRONZE,
        opacity: active ? 1 : 0,
        transition: "opacity 160ms ease",
      }}
    />
    {label}
  </Link>
);

/* --------------------------------------------------------------------------
 * Shared desktop dropdown card
 * Left-aligned to parent nav item; shifts inward on viewport collision only.
 * ------------------------------------------------------------------------ */
const DesktopDropdown = ({
  children,
  onMouseEnter,
  onMouseLeave,
}: {
  children: React.ReactNode;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [shift, setShift] = useState(0);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const adjust = () => {
      const rect = el.getBoundingClientRect();
      const vw = window.innerWidth;
      const margin = 16;
      // rect already includes current shift; compute correction relative to it.
      setShift((prev) => {
        let delta = 0;
        if (rect.right > vw - margin) delta = vw - margin - rect.right;
        else if (rect.left < margin) delta = margin - rect.left;
        return prev + delta;
      });
    };
    adjust();
    window.addEventListener("resize", adjust);
    return () => window.removeEventListener("resize", adjust);
  }, []);


  return (
    <div
      className="absolute"
      style={{
        top: "100%",
        left: 0,
        paddingTop: "16px",
        // Invisible hover bridge so diagonal cursor moves keep the menu open.
        paddingLeft: "16px",
        paddingRight: "16px",
        marginLeft: "-16px",
        marginRight: "-16px",
        transform: `translateX(${shift}px)`,
        zIndex: 100,
      }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div
        ref={ref}
        style={{
          background: "#F4F4F4",
          borderRadius: "8px",
          padding: "6px 0",
          boxShadow: "0 1px 2px rgba(0, 0, 0,0.02), 0 2px 8px -4px rgba(0, 0, 0,0.04)",
          border: "1px solid #F4F4F4",
          minWidth: "220px",
          maxWidth: "300px",
          animation: "echelon-dropdown-card-in 180ms ease-out both",
        }}
      >
        {children}
      </div>

    </div>
  );
};



/* --------------------------------------------------------------------------
 * Client Portal CTA
 * ------------------------------------------------------------------------ */
const PORTAL_URL = "https://portal.echelonpropertygroup.com/login";

const portalStyle: CSSProperties = {
  height: "40px",
  padding: "0 18px",
  borderRadius: "8px",
  border: `1px solid ${BRONZE}`,
  background: IVORY,
  color: CHARCOAL,
  fontFamily: '"Engel Voelkers Text", sans-serif',
  fontSize: "13px",
  fontWeight: 500,
  letterSpacing: "0.04em",
  lineHeight: 1,
  whiteSpace: "nowrap",
  textTransform: "none",
  transition:
    "background 180ms ease, color 180ms ease, box-shadow 180ms ease, transform 180ms ease",
  boxShadow: "0 1px 2px rgba(0, 0, 0,0.04)",
};

const portalHoverIn = (event: ReactMouseEvent<HTMLElement>) => {
  event.currentTarget.style.background = BRONZE;
  event.currentTarget.style.color = "#ffffff";
  event.currentTarget.style.boxShadow = "0 6px 18px -6px rgba(48, 48, 48,0.55)";
};

const portalHoverOut = (event: ReactMouseEvent<HTMLElement>) => {
  event.currentTarget.style.background = IVORY;
  event.currentTarget.style.color = CHARCOAL;
  event.currentTarget.style.boxShadow = "0 1px 2px rgba(0, 0, 0,0.04)";
};

const ClientPortalButton = () => {
  const { isAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  if (!isAdmin) {
    return (
      <a
        href={PORTAL_URL}
        target="_blank"
        rel="noopener noreferrer nofollow"
        className="client-portal-btn inline-flex items-center justify-center"
        style={portalStyle}
        onMouseEnter={portalHoverIn}
        onMouseLeave={portalHoverOut}
      >
        Client Portal
      </a>
    );
  }

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="client-portal-btn inline-flex items-center justify-center"
        style={portalStyle}
        onMouseEnter={portalHoverIn}
        onMouseLeave={portalHoverOut}
      >
        Client Portal
      </button>
      {open && (
        <div className="absolute right-0 top-[46px] z-50 w-[220px] border border-[#D6D6D6] bg-white shadow-[0_18px_40px_-18px_rgba(0,0,0,0.35)]">
          <a
            href={PORTAL_URL}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="block px-5 py-3 text-[13px] text-[#303030] hover:bg-[#F4F4F4]"
          >
            Client Portal
          </a>
          <Link
            to="/admin/tours"
            onClick={() => setOpen(false)}
            className="block border-t border-[#D6D6D6] px-5 py-3 text-[13px] text-[#303030] hover:bg-[#F4F4F4]"
          >
            Buyer Tours
          </Link>
        </div>
      )}
    </div>
  );
};

export default Navigation;

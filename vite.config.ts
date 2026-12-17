import { defineConfig, Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import fs from "fs";
import { componentTagger } from "lovable-tagger";
import { ViteImageOptimizer } from "vite-plugin-image-optimizer";
import { vitePrerenderPlugin } from "vite-prerender-plugin";
import { mcpPlugin } from "@lovable.dev/mcp-js/stacks/supabase/vite";

const SITE_URL = "https://www.echelonpropertygroup.com";
const DATA_DIR = path.resolve(__dirname, "src/data");

// Routes included in prerender (superset — includes utility pages for SPA fallback)
const prerenderRoutes = [
  "/",
  "/about",
  "/why-engel-volkers",
  "/buy",
  "/sell",
  "/listings",
  "/listings/commercial-investment-austin",
  "/communities",
  "/blog",
  "/blog/find-off-market-homes-austin",
  "/blog/what-is-private-listing-in-real-estate",
  "/blog/why-most-buyers-never-see-austins-best-homes",
  "/blog/buyer-representation-agreement-texas",
  "/contact",
  "/search",
  "/land",
  "/connect",
  "/past-transactions",
  "/moving-to-austin-texas",
  "/best-luxury-neighborhoods-austin",
  "/best-neighborhoods-in-austin-texas",
  "/austin-luxury-market-report",
  "/austin-luxury-homes-for-sale",
  "/austin-commercial-real-estate",
  "/home-value-austin",
  "/luxury-real-estate-austin",
  "/austin-real-estate-investment",
  "/land-for-sale-austin",
  "/invest",
  "/private-opportunities",
  "/austin-multifamily-report-2026",
  "/why-billionaires-are-moving-to-austin",
  "/off-market-real-estate-austin",
  "/austin-land-development-opportunities",
  "/austin-luxury-real-estate-market-report",
  "/about-austin-real-estate-advisory",
  "/land-development",
  "/sell-private",
  "/sell-private/thank-you",
  "/privacy-policy",
  
];

// ── Curated sitemap routes (high-value, canonical, 200-status pages only) ──
// Excludes: utility pages (/sitemap, /search, /connect), thin pages,
// redirected URLs, and generic non-Austin blog posts.
const sitemapStaticRoutes = [
  "/",
  "/about",
  "/why-engel-volkers",
  "/buy",
  "/sell",
  "/listings",
  "/listings/commercial-investment-austin",
  "/communities",
  "/blog",
  "/contact",
  "/privacy-policy",
  "/land",
  "/past-transactions",
  "/invest",
  "/private-opportunities",
  // Evergreen SEO pillars
  "/moving-to-austin-texas",
  "/best-luxury-neighborhoods-austin",
  "/best-neighborhoods-in-austin-texas",
  "/austin-luxury-market-report",
  "/austin-luxury-real-estate-market-report",
  "/austin-luxury-homes-for-sale",
  "/austin-commercial-real-estate",
  "/home-value-austin",
  "/luxury-real-estate-austin",
  "/austin-real-estate-investment",
  "/land-for-sale-austin",
  "/austin-multifamily-report-2026",
  "/why-billionaires-are-moving-to-austin",
  "/off-market-real-estate-austin",
  "/austin-land-development-opportunities",
  "/about-austin-real-estate-advisory",
];

// Blog posts excluded from sitemap (generic/thin content, not Austin-focused)
const excludedBlogIds = new Set([
  "sustainable-architecture-future",
  "minimalism-modern-living",
  "urban-planning-community-spaces",
]);

const extractAll = (file: string, pattern: RegExp): string[] => {
  const content = fs.readFileSync(path.join(DATA_DIR, file), "utf-8");
  return [...content.matchAll(pattern)].map((match) => match[1]);
};

// Extract id+date pairs from a blog data file so sitemap lastmod reflects
// real publish/update dates (Google distrusts uniform lastmod=today values).
const extractBlogIdDatePairs = (file: string): Record<string, string> => {
  const content = fs.readFileSync(path.join(DATA_DIR, file), "utf-8");
  const pairs: Record<string, string> = {};
  const re = /id:\s*"([^"]+)"[\s\S]*?date:\s*"([^"]+)"/g;
  for (const m of content.matchAll(re)) {
    pairs[m[1]] = m[2];
  }
  return pairs;
};

const getAllPrerenderRoutes = () => {
  const communitySlugs = extractAll("communityData.ts", /slug:\s*"([^"]+)"/g);
  const blogIds = [
    ...extractAll("seoBlogPosts.ts", /id:\s*"([^"]+)"/g),
    ...extractAll("blogPosts.ts", /id:\s*"([^"]+)"/g),
  ];
  const landRanchSlugs = [...fs
    .readFileSync(path.join(__dirname, "src/data/landRanchMarkets.ts"), "utf-8")
    .matchAll(/slug:\s*"([^"]+)"/g)]
    .map((m) => m[1]);

  return Array.from(
    new Set([
      ...prerenderRoutes,
      "/land-ranch",
      ...communitySlugs.map((slug) => `/communities/${slug}`),
      // Distinct neighborhood URLs that share an editorial record but
      // declare self-referencing canonicals. Prerender each so Googlebot
      // sees the correct canonical in the initial HTML response.
      "/communities/northwest-hills",
      ...blogIds.map((id) => `/blog/${id}`),
      ...landRanchSlugs.map((slug) => `/land-ranch/${slug}`),
    ])
  );
};

const getSitemapRoutes = (): { route: string; lastmod?: string }[] => {
  const communitySlugs = extractAll("communityData.ts", /slug:\s*"([^"]+)"/g);
  const blogDates = {
    ...extractBlogIdDatePairs("seoBlogPosts.ts"),
    ...extractBlogIdDatePairs("blogPosts.ts"),
  };
  const blogIds = Object.keys(blogDates).filter((id) => !excludedBlogIds.has(id));
  const landRanchSlugs = [...fs
    .readFileSync(path.join(__dirname, "src/data/landRanchMarkets.ts"), "utf-8")
    .matchAll(/slug:\s*"([^"]+)"/g)]
    .map((m) => m[1]);

  const map = new Map<string, { route: string; lastmod?: string }>();
  for (const route of sitemapStaticRoutes) map.set(route, { route });
  // Policy effective date: the one static page with a real change date.
  map.set("/privacy-policy", { route: "/privacy-policy", lastmod: "2026-12-17" });
  for (const slug of communitySlugs) {
    const r = `/communities/${slug}`;
    map.set(r, { route: r });
  }
  // Distinct neighborhood URL sharing the cat-mountain editorial record.
  map.set("/communities/northwest-hills", { route: "/communities/northwest-hills" });
  for (const id of blogIds) {
    const r = `/blog/${id}`;
    map.set(r, { route: r, lastmod: blogDates[id] });
  }
  // Land & Ranch hub + market pages
  map.set("/land-ranch", { route: "/land-ranch" });
  for (const slug of landRanchSlugs) {
    const r = `/land-ranch/${slug}`;
    map.set(r, { route: r });
  }
  // Standalone editorial pillar
  map.set("/blog/austin-luxury-market-trends", { route: "/blog/austin-luxury-market-trends" });

  return Array.from(map.values());
};

function sitemapPlugin(): Plugin {
  function buildSitemap(): string {
    const allRoutes = getSitemapRoutes();

    const urls = allRoutes
      .map(({ route, lastmod }) => {
          // Tier 1: Homepage + core service/SEO pillar pages
          const tier1 = ["/buy", "/sell", "/listings", "/communities", "/invest", "/about",
            "/austin-luxury-homes-for-sale", "/luxury-real-estate-austin", "/off-market-real-estate-austin",
            "/austin-real-estate-investment", "/austin-commercial-real-estate"];
          // Tier 2: Community pages + secondary SEO pages
          const tier2Secondary = ["/land", "/land-for-sale-austin",
            "/home-value-austin", "/private-opportunities", "/past-transactions", "/contact", "/blog"];

          const priority = route === "/" ? "1.0"
            : tier1.includes(route) ? "0.9"
            : route.startsWith("/communities/") || tier2Secondary.includes(route) ? "0.8"
            : route.startsWith("/blog/") ? "0.6"
            : "0.7";
          const changefreq = route === "/" ? "daily"
            : tier1.includes(route) ? "weekly"
            : route.startsWith("/blog/") ? "monthly"
            : "weekly";
          return `  <url>
    <loc>${SITE_URL}${route}</loc>
${lastmod ? `    <lastmod>${lastmod}</lastmod>\n` : ""}    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
        }
      )
      .join("\n");

    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
  }

  return {
    name: "generate-sitemap",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url === "/sitemap.xml") {
          res.setHeader("Content-Type", "application/xml");
          res.end(buildSitemap());
          return;
        }
        next();
      });
    },
    closeBundle() {
      const outDir = path.resolve(__dirname, "dist");
      if (!fs.existsSync(outDir)) {
        fs.mkdirSync(outDir, { recursive: true });
      }
      fs.writeFileSync(path.join(outDir, "sitemap.xml"), buildSitemap());
    },
  };
}

/**
 * Convert Vite's render-blocking CSS <link> to async loading.
 * Critical CSS is already inlined in index.html, so deferring the
 * full stylesheet eliminates the render-blocking penalty (~150 ms LCP).
 */
/**
 * Async CSS plugin — DISABLED.
 * Deferring the main stylesheet caused FOUC: logo, nav links, and headings
 * paint with system fallback fonts/styles before the real stylesheet loads.
 * Critical CSS in index.html is not exhaustive enough to safely defer.
 * Keep the function as a no-op so the plugin slot stays wired but does nothing.
 */
function asyncCssPlugin(): Plugin {
  return {
    name: "async-css",
    enforce: "post",
  };
}

/**
 * Strip the modulepreload hint for the prerender bundle from generated HTML.
 * vite-prerender-plugin emits a chunk that contains react-dom/server, StaticRouter,
 * and other build-time-only deps (~324 KB). The chunk is only invoked by Node at
 * build time, but the modulepreload hint causes browsers to download it on every
 * page load, wasting ~130 KB of unused JS. Removing the link prevents the fetch
 * without affecting build-time prerendering.
 */
function stripPrerenderModulepreloadPlugin(): Plugin {
  return {
    name: "strip-prerender-modulepreload",
    enforce: "post",
    transformIndexHtml(html) {
      return html.replace(
        /\s*<link\s+rel="modulepreload"[^>]*href="[^"]*\/prerender-[^"]*\.js"[^>]*>/g,
        ""
      );
    },
  };
}

export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  build: {
    // Production sourcemaps add significant build time on a large project
    // with many prerendered routes. Keep them only in dev (HMR-friendly).
    sourcemap: mode === "development",
    // Tame chunk-size warnings without changing output.
    chunkSizeWarningLimit: 1500,
  },
  plugins: [
    react(),
    mode === "development" && componentTagger(),
    mcpPlugin(),
    sitemapPlugin(),
    vitePrerenderPlugin({
      renderTarget: "#root",
      prerenderScript: path.resolve(__dirname, "src/prerender.tsx"),
      additionalPrerenderRoutes: getAllPrerenderRoutes().filter((route: string) => route !== "/"),
    }),
    asyncCssPlugin(),
    stripPrerenderModulepreloadPlugin(),
    ViteImageOptimizer({
      png: { quality: 70, compressionLevel: 9 },
      jpeg: { quality: 65, mozjpeg: true },
      jpg: { quality: 65, mozjpeg: true },
      webp: { quality: 65 },
      ...({ avif: false } as any),
      svg: { multipass: true },
      cache: true,
    }),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime"],
  },
}));

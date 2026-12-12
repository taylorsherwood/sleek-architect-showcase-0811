import { lazy, Suspense } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import Navigation from "@/components/Navigation";
const Footer = lazy(() => import("@/components/Footer"));
import AboutBlock from "@/components/AboutBlock";
import SEOHead from "@/components/SEOHead";
import SchemaMarkup, { createArticleSchema, createFAQSchema, createBreadcrumbSchema, createBlogPostingSchema, organizationSchema } from "@/components/SchemaMarkup";
import { blogPosts } from "@/data/blogPosts";
import { seoBlogPosts } from "@/data/seoBlogPosts";
import AuthorBio from "@/components/AuthorBio";
import OptimizedImage from "@/components/OptimizedImage";

import NewsletterSignup from "@/components/NewsletterSignup";
import RelatedInsights from "@/components/RelatedInsights";
import BlogContent, { extractFAQsFromContent } from "@/components/BlogContent";
import ContinueExploring from "@/components/blog/ContinueExploring";
import CommunityBoundaryMap from "@/components/CommunityBoundaryMap";


/** Posts that should display a community boundary map below the hero image. */
const BLOG_BOUNDARY_MAPS: Record<string, { slug: string; name: string }> = {
  "best-neighborhoods-near-bee-cave": { slug: "bee-cave", name: "Bee Cave" },
};

const allPosts = [...seoBlogPosts, ...blogPosts];

const BlogPost = () => {
  const { id } = useParams<{ id: string }>();
  const post = allPosts.find(p => p.id === id);

  if (!post) {
    return (
      <div className="min-h-screen bg-background">
        <SEOHead
          title="Post Not Found | Echelon Property Group"
          description="The blog post you are looking for is not available. Browse Echelon Property Group's Austin luxury real estate insights."
          noindex
        />
        <Navigation />
      <div className="h-12 md:h-20" aria-hidden="true" />
        <div className="pt-32 pb-32">
          <div className="container mx-auto px-6">
            <div className="max-w-4xl mx-auto text-center">
              <h1 className="text-2xl sm:text-4xl md:text-6xl font-light text-architectural mb-8">
                Post Not Found
              </h1>
              <Link 
                to="/blog" 
                className="text-minimal text-foreground hover:text-muted-foreground transition-colors duration-300"
              >
                ← BACK TO INSIGHTS
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Extract FAQs, prefer new :::faq block, fall back to legacy "Frequently Asked Questions" markdown section
  let faqs: { question: string; answer: string }[] = extractFAQsFromContent(post.content);
  if (faqs.length === 0 && post.content.includes("Frequently Asked Questions")) {
    const faqContent = post.content.split("Frequently Asked Questions")[1] || "";
    const faqItems = faqContent.match(/### (.+?)\n([\s\S]+?)(?=\n###|$)/g);
    if (faqItems) {
      faqItems.forEach(item => {
        const lines = item.trim().split('\n');
        const question = lines[0].replace('### ', '').trim();
        const answer = lines.slice(1).join(' ').replace(/\s+/g, ' ').trim();
        if (question && answer && answer.length >= 20) {
          faqs.push({ question, answer });
        }
      });
    }
  }

  const postUrl = `https://www.echelonpropertygroup.com/blog/${post.id}`;
  const absolutePostImage = post.schemaType === "NewsArticle" ? new URL(post.image, "https://www.echelonpropertygroup.com").toString() : post.image;
  const absoluteOgImage = post.ogImage ? new URL(post.ogImage, "https://www.echelonpropertygroup.com").toString() : undefined;
  const hasEditorialUpdate = ["austin-housing-market-update-june-2026", "how-long-to-sell-house-austin", "how-to-buy-home-austin-buyers-market-2026"].includes(post.id);
  if (hasEditorialUpdate) {
    faqs = faqs.map(({ question, answer }) => ({
      question: question.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*/g, ""),
      answer: answer.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*/g, ""),
    }));
  }

  // Skip BlogPosting schema for off-topic posts
  const skipBlogPosting = ["sustainable-architecture-future", "minimalism-modern-living", "urban-planning-community-spaces"].includes(post.id);

  const schemas: Record<string, unknown>[] = [
    organizationSchema,
    { ...createArticleSchema(post.title, post.excerpt, post.date, post.author, absolutePostImage, postUrl), ...(hasEditorialUpdate ? { dateModified: post.dateModified } : {}) },
    ...(skipBlogPosting ? [] : [createBlogPostingSchema({ title: post.title, description: post.excerpt, datePublished: post.date, author: post.author, image: absolutePostImage, url: postUrl, dateModified: post.dateModified, keywords: post.keywords, section: post.category, aboutPlaces: post.aboutPlaces, schemaType: post.schemaType, speakableSelectors: post.speakableSelectors, citation: post.citation })]),
    createBreadcrumbSchema([
      { name: "Home", url: "https://www.echelonpropertygroup.com/" },
      { name: "Blog", url: "https://www.echelonpropertygroup.com/blog" },
      { name: post.title, url: postUrl }
    ])
  ];
  if (faqs.length > 0) {
    schemas.push(createFAQSchema(faqs));
  }
  if (post.extraSchema) schemas.push(...post.extraSchema);

  const pinnedRelated = (post.relatedPostIds || [])
    .map(id => allPosts.find(p => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  const relatedPosts = pinnedRelated.length
    ? pinnedRelated.slice(0, 4)
    : allPosts
        .filter(p => p.id !== post.id && p.category === post.category)
        .slice(0, 4);

  // If not enough same-category posts, fill with recent posts from other categories
  const filledRelatedPosts = relatedPosts.length >= 3
    ? relatedPosts
    : [
        ...relatedPosts,
        ...allPosts
          .filter(p => p.id !== post.id && !relatedPosts.find(rp => rp.id === p.id))
          .slice(0, 4 - relatedPosts.length)
      ].slice(0, 4);

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={post.metaTitle || post.title}
        description={post.excerpt}
        ogType="article"
        fullTitle={post.seoFullTitle}
        ogImage={post.schemaType === "NewsArticle" ? absolutePostImage : absoluteOgImage}
        author={post.author}
        noindex={["sustainable-architecture-future", "minimalism-modern-living", "urban-planning-community-spaces"].includes(post.id)}
      />
      <Helmet>
        <meta property="article:published_time" content={post.date} />
        <meta property="article:modified_time" content={post.dateModified || post.date} />
        <meta property="article:author" content={post.author} />
        <meta property="article:section" content={post.category} />
      </Helmet>
      {schemas.map((s, i) => <SchemaMarkup key={i} schema={s} />)}

      <Navigation />
      <div className="h-12 md:h-20" aria-hidden="true" />
      
      <article className="pt-32 pb-32">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto">
            <Link 
              to="/blog" 
              className="inline-block text-minimal text-muted-foreground hover:text-foreground transition-colors duration-300 mb-12"
            >
              ← BACK TO INSIGHTS
            </Link>
            
            {(() => {
              const heroAboveTitle = post.id === "how-to-access-exclusive-property-networks-austin-luxury-real-estate";
              const HeroBlock = (
                <>
                  <div className="w-full aspect-[16/9] mb-4 overflow-hidden">
                    <OptimizedImage
                      src={post.heroImage || post.image}
                      alt={post.imageAlt || `${post.title} - Austin luxury real estate`}
                      title={post.title}
                      width={1600}
                      height={900}
                      priority
                      sizes="(max-width: 768px) 100vw, 1200px"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                  {post.imageCaption && (
                    <p className="text-sm italic text-muted-foreground leading-relaxed mb-12 max-w-3xl">
                      {post.imageCaption}
                    </p>
                  )}
                </>
              );
              const TitleBlock = (
                <div className="mb-8">
                  <div className="flex flex-wrap items-center text-minimal text-muted-foreground gap-x-4 gap-y-1 mb-6">
                    <span className="bg-secondary px-3 py-1 text-foreground">{post.category}</span>
                    <span>Published {post.date}</span>
                    <span>•</span>
                    <span>{hasEditorialUpdate ? "Updated " : "Last updated "}<time dateTime={hasEditorialUpdate ? post.dateModified : post.date}>{hasEditorialUpdate ? "November 25, 2026" : post.date}</time></span>
                    <span>•</span>
                    <span>{post.readTime}</span>
                    <span>•</span>
                    <span>By <Link to="/taylor-sherwood" className="underline hover:text-foreground transition-colors">{post.author}</Link></span>
                  </div>


                  <h1 className={`text-2xl sm:text-4xl md:text-6xl font-light text-architectural mb-6 whitespace-pre-wrap ${["home-sales-2010-low-austin-housing-market", "rent-vs-buy-austin", "selling-a-house-in-texas", "texas-hoa-laws-and-rules"].includes(post.id) ? "border-b border-[#E60000] pb-6" : ""}`}>
                    {post.title}
                  </h1>

                  <p className="text-xl text-muted-foreground leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>
              );
              return heroAboveTitle ? (
                <>{HeroBlock}{TitleBlock}</>
              ) : (
                <>{TitleBlock}{HeroBlock}</>
              );
            })()}

            <BlogContent
              content={post.content}
              category={post.category}
              articleId={post.id}
              afterGlance={
                BLOG_BOUNDARY_MAPS[post.id] ? (
                  <div className="-mx-6 md:mx-0 mt-4 mb-12">
                    <CommunityBoundaryMap
                      imageSrc={`/images/communities/${BLOG_BOUNDARY_MAPS[post.id].slug}-boundary.webp`}
                      communityName={BLOG_BOUNDARY_MAPS[post.id].name}
                    />
                  </div>
                ) : null
              }
            />

            <ContinueExploring category={post.category} articleId={post.id} />

            <AuthorBio detailed={["home-sales-2010-low-austin-housing-market", "rent-vs-buy-austin", "selling-a-house-in-texas", "texas-hoa-laws-and-rules"].includes(post.id)} />
            
            {/* Related Posts */}
            {filledRelatedPosts.length > 0 && (
              <div className="mt-20">
                <h2 className="text-2xl font-light text-architectural mb-8">Related Reading</h2>
                <div className="grid md:grid-cols-2 gap-8">
                  {filledRelatedPosts.map(relatedPost => (
                    <Link key={relatedPost.id} to={`/blog/${relatedPost.id}`} className="group">
                      <div className="w-full aspect-[4/3] mb-4 overflow-hidden">
                        <OptimizedImage
                          src={relatedPost.image}
                          alt={`${relatedPost.title} - Austin real estate insights`}
                          title={relatedPost.title}
                          width={800}
                          height={600}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                      </div>
                      <h4 className="text-lg font-light text-architectural group-hover:text-muted-foreground transition-colors duration-300 mb-2">
                        {relatedPost.title}
                      </h4>
                      <p className="text-muted-foreground text-sm leading-relaxed line-clamp-2 mb-2">
                        {relatedPost.excerpt}
                      </p>
                      <p className="text-minimal text-muted-foreground">{relatedPost.date} • {relatedPost.readTime}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </article>

      {/* Newsletter renders in Footer. Generic BlogCTA replaced by ContinueExploring above. */}
      <RelatedInsights maxLinks={5} />
      <AboutBlock />
      <Suspense fallback={<div className="min-h-[100px]" />}><Footer /></Suspense>
    </div>
  );
};

export default BlogPost;

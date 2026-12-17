import { lazy, Suspense } from "react";
import Navigation from "@/components/Navigation";
import SEOHead from "@/components/SEOHead";
import "./privacy-policy.css";

const Footer = lazy(() => import("@/components/Footer"));

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

const PrivacyPolicy = () => (
  <div className="min-h-screen" style={{ background: "#FFFFFF" }}>
    <SEOHead
      fullTitle="Privacy Policy | Echelon Property Group"
      title="Privacy Policy | Echelon Property Group"
      description="How Echelon Property Group, a real estate team at Engel & Völkers Austin, collects, uses and shares information when you visit the site or contact us."
    />
    <Navigation />
    <div className="h-12 md:h-20" aria-hidden="true" style={{ background: "#FFFFFF" }} />
    <div className="privacy-page">
      <article className="privacy-inner">
        <h1>Privacy Policy</h1>
        <span className="privacy-rule" aria-hidden="true" />
        <p className="privacy-date">Effective December 17, 2026</p>

        <h2 style={{ marginTop: 0 }}>Who we are</h2>
        <p>
          Echelon Property Group is a real estate team at Engel &amp; Völkers Austin. This policy explains how we
          collect, use and share information when you visit echelonpropertygroup.com or contact us. Each Engel &amp;
          Völkers brokerage is independently owned and operated.
        </p>

        <h2>Information we collect</h2>
        <ul>
          <li>
            Information you give us: when you fill out a form, book a call or request a report, we collect what you
            enter, such as your name, email, phone number, property address and details about what you are looking for.
          </li>
          <li>
            Information collected automatically: when you browse the site, we and our partners collect information such
            as your browser and device type, pages viewed, how you arrived at the site, and approximate location based
            on your IP address. This is collected using cookies, pixels and similar technologies.
          </li>
        </ul>

        <h2>Cookies and tracking tools we use</h2>
        <ul>
          <li>Google Analytics, to understand how visitors use the site.</li>
          <li>
            Google Ads, to measure how our ads perform and to show our ads to people who have visited the site. When you
            submit a form, we may share your email address and phone number with Google in hashed (encrypted) form so
            Google can measure ad conversions (enhanced conversions).
          </li>
          <li>
            Meta Pixel (Facebook and Instagram), to measure our ads and show our ads to people who have visited the
            site.
          </li>
          <li>
            Microsoft Clarity, to see how visitors interact with pages (such as clicks and scrolling) so we can improve
            the site.
          </li>
          <li>
            Reddit Pixel, to measure our ads on Reddit and show our ads to people who have visited the site.
          </li>
          <li>
            Our website host, which collects basic visitor statistics and sets a cookie that is necessary for the site
            to work.
          </li>
        </ul>

        <h2>How we use your information</h2>
        <ul>
          <li>To respond to your inquiry and provide real estate services.</li>
          <li>
            To send you property information, market updates and other communications you request. You can opt out at
            any time.
          </li>
          <li>To understand and improve the site.</li>
          <li>To measure and deliver our advertising.</li>
          <li>To comply with legal obligations.</li>
        </ul>

        <h2>How we share your information</h2>
        <ul>
          <li>With Engel &amp; Völkers Austin, our brokerage.</li>
          <li>
            With service providers that help us run the site and our business, such as website hosting, CRM, email and
            text messaging providers.
          </li>
          <li>With the advertising and analytics partners listed above.</li>
          <li>When required by law or to protect our rights.</li>
        </ul>
        <p>We do not sell your personal information for money.</p>

        <h2>Calls, texts and emails</h2>
        <p>
          If you give us your phone number or email, you agree that we may contact you about your inquiry by call, text
          or email, including by automated means. Consent is not required to buy or sell property. Message and data
          rates may apply. Reply STOP to any text to opt out, or use the unsubscribe link in any email.
        </p>

        <h2>Your choices</h2>
        <ul>
          <li>
            Google ad personalization: <a href="https://adssettings.google.com" {...external}>adssettings.google.com</a>
          </li>
          <li>
            Google Analytics opt-out:{" "}
            <a href="https://tools.google.com/dlpage/gaoptout" {...external}>tools.google.com/dlpage/gaoptout</a>
          </li>
          <li>Facebook and Instagram ad preferences: your Meta account's Ad Preferences settings</li>
          <li>Reddit ad personalization: your Reddit account's privacy settings</li>
          <li>Most browsers let you block or delete cookies in their settings.</li>
          <li>Our site does not currently respond to browser "Do Not Track" signals.</li>
        </ul>

        <h2>Your rights</h2>
        <p>
          You may ask us to access, correct or delete the personal information we hold about you by emailing{" "}
          <a href="mailto:taylor@echelonpropertygroup.com">taylor@echelonpropertygroup.com</a>. We will respond within
          45 days.
        </p>

        <h2>Children</h2>
        <p>This site is not directed to children under 13, and we do not knowingly collect their information.</p>

        <h2>Security and retention</h2>
        <p>
          We use reasonable safeguards to protect your information and keep it only as long as needed for the purposes
          above or as required by law.
        </p>

        <h2>Changes</h2>
        <p>We may update this policy. The effective date above shows when it last changed.</p>

        <h2>Contact</h2>
        <address>
          <p>Taylor Sherwood, Founder, Echelon Property Group</p>
          <p>Global Advisor, Engel &amp; Völkers Austin</p>
          <p>3700 Bee Caves Rd, Suite 102, Austin, TX 78746</p>
          <p>
            <a href="tel:+15126613843">512.661.3843</a> ·{" "}
            <a href="mailto:taylor@echelonpropertygroup.com">taylor@echelonpropertygroup.com</a>
          </p>
          <p>TREC #734520</p>
        </address>
      </article>
    </div>
    <Suspense fallback={<div className="min-h-[100px]" />}>
      <Footer />
    </Suspense>
  </div>
);

export default PrivacyPolicy;

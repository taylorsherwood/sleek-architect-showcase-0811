import { Link } from "react-router-dom";

interface FormConsentProps {
  /** "dark" for forms on dark sections (white at 80% opacity). */
  tone?: "light" | "dark";
  /** Omit to inherit the form's own alignment. */
  align?: "left" | "center";
  className?: string;
}

/**
 * The single contact-consent line shown directly under the submit button of
 * every form that collects an email address or phone number.
 */
const FormConsent = ({ tone = "light", align, className = "" }: FormConsentProps) => (
  <p
    className={`form-consent ${className}`}
    style={{
      fontFamily: '"Engel Voelkers Text", sans-serif',
      fontWeight: 300,
      fontSize: "12px",
      lineHeight: 1.5,
      letterSpacing: 0,
      textTransform: "none",
      fontStyle: "normal",
      color: tone === "dark" ? "rgba(255, 255, 255, 0.8)" : "#404040",
      textAlign: align,
      marginTop: "12px",
      marginBottom: 0,
    }}
  >
    By submitting, you agree that Echelon Property Group and Engel &amp; Völkers Austin may contact you by call, text or
    email at the information provided, including by automated means. Consent is not a condition of any purchase. Message
    and data rates may apply. Reply STOP to opt out. See our{" "}
    <Link
      to="/privacy-policy"
      className="form-consent-link"
      style={{ color: "inherit", fontWeight: "inherit", textDecoration: "underline", textUnderlineOffset: "2px" }}
    >
      Privacy Policy
    </Link>
    .
  </p>
);

export default FormConsent;

import FormConsent from "@/components/FormConsent";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import SEOHead from "@/components/SEOHead";
import { supabase } from "@/integrations/supabase/client";
import { formatPhoneNumber, submitLeadToZapier } from "@/lib/formUtils";
import { SECTIONS, RATING_OPTIONS, sectionErrors, firstBlockedSection, leadSummary, questionnaireEmailDetails, type Answers, type Field } from "@/lib/buyerQuestionnaire";
import lockup from "@/assets/engel-volkers-echelon-logo.png.asset.json";
import evVilla from "@/assets/engel-volkers-villa-logo.webp.asset.json";
import welcomeHome from "@/assets/engel-volkers-welcome-home.webp.asset.json";
import coverPhoto from "@/assets/about-hero-dusk-house.webp";
import "./buyer-questionnaire.css";

const DRAFT_KEY = "echelon_buyer_questionnaire_draft";
const IABS_URL = "https://www.dropbox.com/scl/fi/ism1gkeqt0bol9srh3b0a/IABS-1-2.pdf?rlkey=l05zn9bqqmg8e1ru4qjzsnd1o&dl=0";
const two = (n: number) => String(n).padStart(2, "0");
const today = () => { const d = new Date(); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; };

const readDraft = (): Answers => {
  try { return JSON.parse(window.sessionStorage.getItem(DRAFT_KEY) || "{}") as Answers; } catch { return {}; }
};

interface FieldProps { field: Field; answers: Answers; error?: string; set: (id: string, value: string | string[]) => void }

const Chips = ({ field, options, answers, set, multi, square }: FieldProps & { options: string[]; multi?: boolean; square?: boolean }) => {
  const current = answers[field.id];
  const picked = (o: string) => (Array.isArray(current) ? current.includes(o) : current === o);
  const toggle = (o: string) => {
    if (multi) {
      const list = Array.isArray(current) ? current : [];
      set(field.id, list.includes(o) ? list.filter(x => x !== o) : [...list, o]);
    } else set(field.id, current === o ? "" : o);
  };
  return (
    <div className="bq-chips" role="group" aria-labelledby={`bq-${field.id}-label`}>
      {options.map(o => (
        <button key={o} type="button" aria-pressed={picked(o)} onClick={() => toggle(o)}
          className={`bq-chip${square && o !== "Avoid" ? " is-square" : ""}${o === "Avoid" ? " is-avoid" : ""}`}>{o}</button>
      ))}
    </div>
  );
};

const QuestionField = (props: FieldProps) => {
  const { field, answers, error, set } = props;
  const id = `bq-${field.id}`;
  const value = typeof answers[field.id] === "string" ? (answers[field.id] as string) : "";

  if (field.type === "rating") return (
    <div className="bq-rating">
      <p id={`${id}-label`}>{field.label}</p>
      <Chips {...props} options={RATING_OPTIONS} square />
    </div>
  );
  if (field.type === "check") return (
    <div className="bq-field">
      <label className="bq-check">
        <input type="checkbox" checked={value === "yes"} onChange={e => set(field.id, e.target.checked ? "yes" : "")} />
        <span>
          {field.label}
          {field.id === "ack_iabs" && <> <a className="bq-link" href={IABS_URL} target="_blank" rel="noopener noreferrer nofollow">View the IABS</a></>}
        </span>
      </label>
    </div>
  );
  const wrapper = `bq-field${field.half ? " is-half" : ""}`;
  if (field.type === "single" || field.type === "multi") return (
    <div className={wrapper}>
      <span className="bq-label" id={`${id}-label`}>{field.label}{field.type === "multi" && <em>Choose any that apply</em>}</span>
      <Chips {...props} options={field.options} multi={field.type === "multi"} square={field.options === RATING_OPTIONS} />
    </div>
  );
  if (field.type === "scale") {
    const options = Array.from({ length: field.max - field.min + 1 }, (_, i) => String(field.min + i));
    return (
      <div className={wrapper}>
        <span className="bq-label" id={`${id}-label`}>{field.label}</span>
        <Chips {...props} options={options} square />
        <div className="bq-scale-ends"><span>{field.lowLabel}</span><span>{field.highLabel}</span></div>
      </div>
    );
  }
  const required = "required" in field && field.required;
  const common = {
    id, className: "bq-input", value, "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined, "aria-required": required || undefined,
  };
  return (
    <div className={wrapper}>
      <label className="bq-label" htmlFor={id}>
        {field.label}{"hint" in field && field.hint && <em>{field.hint}</em>}
      </label>
      {field.type === "textarea"
        ? <textarea {...common} maxLength={3000} rows={3} onChange={e => set(field.id, e.target.value)} />
        : <input {...common} maxLength={300}
            type={field.type}
            inputMode={field.type === "tel" ? "tel" : field.type === "email" ? "email" : undefined}
            autoComplete={field.id === "b1_name" ? "name" : field.id === "b1_email" ? "email" : field.id === "b1_phone" ? "tel" : field.id === "current_address" ? "street-address" : "off"}
            onChange={e => set(field.id, field.type === "tel" ? formatPhoneNumber(e.target.value) : e.target.value)} />}
      {error && <p className="bq-error" id={`${id}-error`} role="alert">{error}</p>}
    </div>
  );
};

const BuyerQuestionnaire = () => {
  const [params, setParams] = useSearchParams();
  const [answers, setAnswers] = useState<Answers>(() => (typeof window === "undefined" ? {} : readDraft()));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [done, setDone] = useState(false);
  const [trap, setTrap] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);

  // 0 is the opening screen; 1..n are the grouped sections.
  const requested = Number(params.get("step") || 0);
  const blocked = firstBlockedSection(answers);
  const furthest = blocked === -1 ? SECTIONS.length : blocked + 1;
  const step = Number.isInteger(requested) && requested >= 1 ? Math.min(requested, SECTIONS.length, furthest) : 0;
  const section = step > 0 ? SECTIONS[step - 1] : null;
  const isLast = step === SECTIONS.length;

  useEffect(() => {
    try { window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify(answers)); } catch { /* private mode */ }
  }, [answers]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setErrors({});
    if (step > 0) headingRef.current?.focus({ preventScroll: true });
    if (isLast) setAnswers(a => (a.sig_date ? a : { ...a, sig_date: today() }));
  }, [step, isLast]);

  const set = (id: string, value: string | string[]) => {
    setAnswers(a => ({ ...a, [id]: value }));
    setErrors(e => { if (!e[id]) return e; const next = { ...e }; delete next[id]; return next; });
  };
  const go = (next: number) => setParams(prev => {
    const p = new URLSearchParams(prev);
    if (next > 0) p.set("step", String(next)); else p.delete("step");
    return p;
  });

  const firstName = useMemo(() => (typeof answers.b1_name === "string" ? answers.b1_name.trim().split(/\s+/)[0] : ""), [answers.b1_name]);

  const advance = async () => {
    if (!section || sending) return;
    const found = sectionErrors(section, answers);
    if (Object.keys(found).length) {
      setErrors(found);
      document.getElementById(`bq-${Object.keys(found)[0]}`)?.focus();
      return;
    }
    if (!isLast) return go(step + 1);

    setSending(true); setSendError("");
    const clean: Answers = {};
    for (const [k, v] of Object.entries(answers)) {
      if (Array.isArray(v) ? v.length : typeof v === "string" && v.trim()) clean[k] = Array.isArray(v) ? v : v.trim();
    }
    const { data, error } = await supabase.functions.invoke("submit-buyer-questionnaire", {
      body: { answers: clean, page_url: window.location.origin + window.location.pathname },
    });
    if (error || !data?.ok) {
      setSending(false);
      setSendError("Your answers could not be sent. Please try again in a moment.");
      return;
    }
    // Answers are already saved; the lead notice is a courtesy copy and must not block the buyer.
    if (!trap) {
      await submitLeadToZapier({
        name: String(clean.b1_name), email: String(clean.b1_email), phone: String(clean.b1_phone),
        message: leadSummary(clean), source: "Buyer Questionnaire",
        notificationDetails: questionnaireEmailDetails(clean),
      }).catch(() => undefined);
    }
    try { window.sessionStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
    setSending(false); setDone(true); window.scrollTo({ top: 0 });
  };

  const bar = (
    <header className={done ? "bq-bar bq-bar--done" : "bq-bar"}>
      <div className="bq-bar-inner">
        <Link to="/" aria-label="Echelon Property Group home"><img src={lockup.url} alt="Engel & Völkers, Echelon Property Group" width={220} height={44} /></Link>
        {section && !done && <p className="bq-count">{two(step)} / {two(SECTIONS.length)}</p>}
      </div>
      <div className="bq-progress" role="progressbar" aria-label="Questionnaire progress" aria-valuemin={0} aria-valuemax={SECTIONS.length} aria-valuenow={done ? SECTIONS.length : Math.max(step - 1, 0)}>
        <span style={{ width: `${done ? 100 : (Math.max(step - 1, 0) / SECTIONS.length) * 100}%` }} />
      </div>
    </header>
  );
  const seo = <SEOHead title="Buyer Questionnaire" description="A private questionnaire for buyers working with Echelon Property Group." canonical="/buyer-questionnaire" noindex />;

  if (done || !section) {
    const resuming = !done && Object.keys(answers).length > 0;
    return (
      <div className="bq">
        {seo}{bar}
        <div className={done ? "bq-cover bq-cover--done" : "bq-cover"}>
          <div className="bq-cover-photo"><img src={done ? welcomeHome.url : coverPhoto} alt="" /></div>
          <div className="bq-cover-copy">
            {done ? (
              <div className="bq-done">
                <img src={evVilla.url} alt="Engel & Völkers" width={664} height={276} className="bq-villa" decoding="async" />
                <p className="bq-kicker">Received</p>
                <h1 className="bq-heading mt-5">Thank you{firstName ? `, ${firstName}` : ""}.</h1>
                <p className="bq-intro mt-6">Your answers are now with Echelon Property Group. They shape every home we bring to you from here.&nbsp;<br /><br /><br />We look forward to working with you!</p>
                <div className="mt-10"><Link to="/" className="bq-button">Return to the site</Link></div>
                <div className="bq-done-foot">
                  <p className="bq-done-phone"><a href="tel:+15126613843">512.661.3843</a></p>
                  <p>Engel & Völkers Austin<br />3700 Bee Caves Rd, Suite 102, Austin TX 78746</p>
                  <p className="bq-done-note">Each Engel & Völkers brokerage is independently owned and operated.</p>
                </div>
              </div>
            ) : (
              <>
                <p className="bq-kicker">Buyer Questionnaire</p>
                <h1 className="bq-heading mt-5">Your home search, starting right.</h1>
                <p className="bq-intro mt-6">The more clearly we define what you want, the faster we find it, including homes that never reach the MLS. Answer honestly, and skip anything that does not apply.</p>
                <ul className="bq-facts"><li>ABOUT TEN MINUTES TO COMPLETE</li><li></li><li>Private to Echelon Property Group</li></ul>
                <div><button type="button" className="bq-button" onClick={() => go(resuming ? furthest : 1)}>{resuming ? "Continue" : "Begin"}</button></div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bq">
      {seo}{bar}
      <div className="bq-shell">
        <nav className="bq-index" aria-label="Questionnaire sections">
          <ol>
            {SECTIONS.map((s, i) => {
              const n = i + 1, open = n <= furthest && n !== step;
              return (
                <li key={s.id}>
                  <button type="button" disabled={!open && n !== step} aria-current={n === step ? "step" : undefined}
                    className={n === step ? "is-current" : open ? "is-open" : undefined} onClick={() => open && go(n)}>
                    <span>{two(n)}</span><span>{s.nav}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
        <div>
          <form noValidate onSubmit={e => { e.preventDefault(); void advance(); }}>
            <div key={section.id} className="bq-stage">
            <p className="bq-kicker">{section.nav}</p>
            <h1 className="bq-heading mt-4 outline-none" tabIndex={-1} ref={headingRef}>{section.heading}</h1>
            <p className="bq-intro mt-5">{section.intro}</p>
            {section.id === "priorities" && (
              <p className="bq-legend"><span>1 Not important</span><span>3 Nice to have</span><span>5 Must have</span><span>Avoid rules it out</span></p>
            )}
            {section.groups.map((group, gi) => (
              <section key={gi} className={group.title ? "bq-group" : gi === 0 ? "mt-4" : "bq-group"}>
                {group.title && <h2 className="bq-group-title">{group.title}{group.note && <small>{group.note}</small>}</h2>}
                <div className="bq-fields">
                  {group.fields.filter(f => !f.showIf || f.showIf(answers)).map(f => (
                    <QuestionField key={f.id} field={f} answers={answers} error={errors[f.id]} set={set} />
                  ))}
                </div>
              </section>
            ))}
            {isLast && <FormConsent className="!mt-10" />}
            <div className="bq-trap" aria-hidden="true">
              <label>Company<input tabIndex={-1} autoComplete="off" value={trap} onChange={e => setTrap(e.target.value)} /></label>
            </div>
            </div>
            <div className="bq-actions">
              <div className="bq-actions-inner">
                <button type="button" className="bq-back" onClick={() => go(step - 1)}>Back</button>
                <div className="flex items-center gap-5">
                  {sendError && <p className="bq-error !mt-0" role="alert">{sendError}</p>}
                  <button type="submit" className="bq-button" disabled={sending}>{isLast ? (sending ? "Sending…" : "Send my answers") : "Continue"}</button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
      <div className="bq-foot">
        <p>{"\n"}</p>
        <p>{"\n"}</p>
      </div>
    </div>
  );
};

export default BuyerQuestionnaire;

import { FormEvent, useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { ImagePlus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Navigation from "@/components/Navigation";
import { type TourAgent } from "@/lib/tourAgent";

type ProfileForm = Omit<TourAgent, "user_id">;

const blankProfile = (email: string): ProfileForm => ({
  full_name: "",
  title: "Advisor",
  email,
  phone: "",
  headshot_url: null,
  instagram_url: null,
  linkedin_url: null,
});

const fieldClass = "w-full border border-[#D6D6D6] bg-white px-3 py-2 text-[14px] text-[#303030] outline-none focus:border-[#303030]";
const labelClass = "block text-[10px] uppercase tracking-[0.18em] text-[#666666] mb-1.5";

const AdminTourProfile = () => {
  const { user, canManageTours, loading } = useAuth();
  const [form, setForm] = useState<ProfileForm>(blankProfile(""));
  const [profileLoading, setProfileLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user || !canManageTours) return;
    let active = true;
    setProfileLoading(true);
    void supabase.from("tour_agent_profiles")
      .select("user_id,full_name,title,email,phone,headshot_url,instagram_url,linkedin_url")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data, error: readError }) => {
        if (!active) return;
        if (readError) setError("Your profile could not be loaded. Please refresh and try again.");
        else if (data) setForm({
          full_name: data.full_name,
          title: data.title,
          email: data.email,
          phone: data.phone,
          headshot_url: data.headshot_url,
          instagram_url: data.instagram_url,
          linkedin_url: data.linkedin_url,
        });
        else setForm(blankProfile(user.email || ""));
        setProfileLoading(false);
      });
    return () => { active = false; };
  }, [user, canManageTours]);

  const setField = <K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) => {
    setForm(current => ({ ...current, [key]: value }));
    setMessage("");
  };

  const uploadHeadshot = async (file: File) => {
    if (!user) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type) || file.size > 10 * 1024 * 1024) {
      setError("Choose a JPG, PNG, WebP, or AVIF headshot under 10 MB.");
      return;
    }
    setUploading(true);
    setError("");
    setMessage("");
    const extension = file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1];
    const path = `tour-advisors/${user.id}/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage.from("listing-media").upload(path, file, { contentType: file.type });
    if (uploadError) {
      setError("Headshot upload failed. Please try again.");
      setUploading(false);
      return;
    }
    const { data } = supabase.storage.from("listing-media").getPublicUrl(path);
    setField("headshot_url", data.publicUrl);
    setMessage("Photo uploaded. Save your profile to apply it to your buyer tours.");
    setUploading(false);
  };

  const saveProfile = async (event: FormEvent) => {
    event.preventDefault();
    if (!user) return;
    const fullName = form.full_name.trim();
    const email = form.email.trim();
    if (!fullName || fullName.length > 120) {
      setError("Enter your name, up to 120 characters.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email address.");
      return;
    }
    if (form.phone && form.phone.replace(/\D/g, "").length < 7) {
      setError("Enter a complete phone number, or leave it blank.");
      return;
    }
    setSaving(true);
    setError("");
    setMessage("");
    const { error: saveError } = await supabase.from("tour_agent_profiles").upsert({
      user_id: user.id,
      full_name: fullName,
      title: form.title?.trim() || null,
      email,
      phone: form.phone?.trim() || null,
      headshot_url: form.headshot_url || null,
      instagram_url: form.instagram_url?.trim() || null,
      linkedin_url: form.linkedin_url?.trim() || null,
    }, { onConflict: "user_id" });
    setSaving(false);
    if (saveError) {
      setError("Your profile could not be saved. Please try again.");
      return;
    }
    setMessage("Saved. Your buyer tours now use these details.");
  };

  if (loading) return <div className="min-h-screen bg-background" />;
  if (!user) return <Navigate to="/admin/login" replace />;
  if (!canManageTours) {
    return <div className="min-h-screen bg-background"><Navigation /><div className="pt-40 text-center"><h1 className="text-3xl font-display text-architectural mb-4">Access Denied</h1><p className="text-muted-foreground">This account does not have buyer tour access.</p></div></div>;
  }
  if (profileLoading) return <div className="min-h-screen bg-background" />;

  return <div className="min-h-screen bg-background">
    <Navigation />
    <div className="pt-32 pb-24">
      <div className="container mx-auto px-6 max-w-4xl">
        <Link to="/admin/tours" className="inline-block text-xs text-muted-foreground mb-6">← All buyer tours</Link>
        <p className="text-minimal text-[#666666] mb-2 tracking-[0.2em]">ECHELON PROPERTY GROUP · BUYER TOURS</p>
        <h1 className="text-4xl font-display font-normal text-architectural">Your tour profile</h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">Your name, photo, and contact details appear on your buyer tours alongside Echelon Property Group. Update them here once; every tour linked to you uses the same profile.</p>

        <form className="mt-10 border-y border-border bg-white py-8" onSubmit={saveProfile}>
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="tour-profile-name">Full name</label>
              <input id="tour-profile-name" aria-label="Full name" required maxLength={120} className={fieldClass} value={form.full_name} onChange={event => setField("full_name", event.target.value)} />
            </div>
            <div>
              <label className={labelClass} htmlFor="tour-profile-title">Title</label>
              <input id="tour-profile-title" aria-label="Title" maxLength={120} className={fieldClass} value={form.title || ""} onChange={event => setField("title", event.target.value)} placeholder="Advisor" />
            </div>
            <div>
              <label className={labelClass} htmlFor="tour-profile-email">Email</label>
              <input id="tour-profile-email" aria-label="Email" type="email" required maxLength={320} className={fieldClass} value={form.email} onChange={event => setField("email", event.target.value)} />
            </div>
            <div>
              <label className={labelClass} htmlFor="tour-profile-phone">Phone</label>
              <input id="tour-profile-phone" aria-label="Phone" type="tel" maxLength={40} className={fieldClass} value={form.phone || ""} onChange={event => setField("phone", event.target.value)} placeholder="(512) 555-0123" />
            </div>
            <div>
              <label className={labelClass} htmlFor="tour-profile-instagram">Instagram URL <span className="normal-case tracking-normal">(optional)</span></label>
              <input id="tour-profile-instagram" aria-label="Instagram URL" type="url" className={fieldClass} value={form.instagram_url || ""} onChange={event => setField("instagram_url", event.target.value)} placeholder="https://www.instagram.com/..." />
            </div>
            <div>
              <label className={labelClass} htmlFor="tour-profile-linkedin">LinkedIn URL <span className="normal-case tracking-normal">(optional)</span></label>
              <input id="tour-profile-linkedin" aria-label="LinkedIn URL" type="url" className={fieldClass} value={form.linkedin_url || ""} onChange={event => setField("linkedin_url", event.target.value)} placeholder="https://www.linkedin.com/in/..." />
            </div>
            <div className="md:col-span-2">
              <label className={labelClass}>Headshot</label>
              <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                {form.headshot_url ? <img src={form.headshot_url} alt="Your tour profile headshot" width={160} height={200} className="h-40 w-32 object-cover" /> : <div className="flex h-40 w-32 items-center justify-center bg-secondary"><ImagePlus size={28} strokeWidth={1} className="text-muted-foreground" /></div>}
                <label className="cursor-pointer border border-border px-5 py-3 text-center text-sm">
                  {uploading ? "Uploading…" : form.headshot_url ? "Replace headshot" : "Upload headshot"}
                  <input aria-label="Headshot" type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={uploading} className="sr-only" onChange={event => { const file = event.target.files?.[0]; if (file) void uploadHeadshot(file); event.target.value = ""; }} />
                </label>
                <span className="text-xs text-muted-foreground">JPG, PNG, WebP or AVIF · Up to 10 MB</span>
              </div>
            </div>
          </div>
          {error && <p role="alert" className="mt-6 border border-border p-4 text-sm">{error}</p>}
          {message && <p role="status" className="mt-6 text-sm text-[#404040]">{message}</p>}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button type="submit" disabled={saving || uploading} className="text-minimal border border-foreground bg-foreground px-6 py-3 text-background transition-colors hover:bg-background hover:text-foreground disabled:opacity-50">{saving ? "SAVING…" : "SAVE PROFILE"}</button>
            <Link to="/admin/tours" className="text-minimal border border-foreground px-6 py-3 transition-colors hover:bg-foreground hover:text-background">BACK TO TOURS</Link>
          </div>
        </form>
      </div>
    </div>
  </div>;
};

export default AdminTourProfile;

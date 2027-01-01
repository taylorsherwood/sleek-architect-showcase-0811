import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Navigation from "@/components/Navigation";
import { formatTourDate, uniqueSlug, duplicateBuyerTour, type Tour, type TourStop } from "@/lib/tours";
import { tourShareUrl } from "@/lib/tourSharing";

const AdminTours = () => {
  const { user, canManageTours, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const [tours, setTours] = useState<Tour[]>([]);
  const [showArchived, setShowArchived] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [copied, setCopied] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [buyerName, setBuyerName] = useState("");
  const [createError, setCreateError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    supabase
      .from("tours")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setTours((data as Tour[]) ?? []);
        setLoadingData(false);
      });
  };

  useEffect(() => {
    if (canManageTours) load();
  }, [canManageTours]);

  const createTour = async () => {
    if (!buyerName.trim() || buyerName.trim().length > 200) {
      setCreateError("Enter a buyer name of 1 to 200 characters.");
      return;
    }
    if (!user) {
      setCreateError("Sign in again before creating a tour.");
      return;
    }
    setSubmitting(true);
    setCreateError("");
    const slug = await uniqueSlug(buyerName);
    const { data, error } = await supabase
      .from("tours")
      .insert({ buyer_name: buyerName.trim(), slug, agent_id: user.id })
      .select("*")
      .single();

    if (error) {
      setCreateError("Could not create this tour. Please try again.");
      setSubmitting(false);
      return;
    }
    navigate(`/admin/tours/${(data as Tour).id}`);
  };

  const duplicateTour = async (tour: Tour) => {
    try {
      const { data: stops, error } = await supabase.from("tour_stops").select("*").eq("tour_id", tour.id).order("display_order");
      if (error) throw error;
      await duplicateBuyerTour(tour, (stops || []) as TourStop[], user?.id);
      load();
    } catch { window.alert("Could not duplicate this tour and its properties. Please try again."); }
  };

  const toggleArchive = async (tour: Tour) => {
    await supabase.from("tours").update({ archived: !tour.archived }).eq("id", tour.id);
    load();
  };

  const deleteTour = async (tour: Tour) => {
    if (!window.confirm(`Delete the tour for ${tour.buyer_name}? This cannot be undone.`)) return;
    await supabase.from("tours").delete().eq("id", tour.id);
    load();
  };

  const copyLink = async (tour: Tour) => {
    const url = tourShareUrl(tour.slug);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(tour.id);
      window.setTimeout(() => setCopied(null), 2200);
    } catch {
      window.prompt("Copy this tour link", url);
    }
  };

  if (loading) return <div className="min-h-screen bg-background" />;
  if (!user) return <Navigate to="/admin/login" replace />;
  if (!canManageTours) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="pt-40 text-center">
          <h1 className="text-3xl font-display text-architectural mb-4">Access Denied</h1>
          <p className="text-muted-foreground mb-6">This account does not have admin access.</p>
          <button onClick={signOut} className="text-minimal border border-foreground px-6 py-3">
            SIGN OUT
          </button>
        </div>
      </div>
    );
  }

  const visible = tours.filter((tour) => (showArchived ? tour.archived : !tour.archived));

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="pt-32 pb-24">
        <div className="container mx-auto px-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
            <div>
              <p className="text-minimal text-[#666666] mb-2 tracking-[0.2em]">ECHELON PROPERTY GROUP · ADMIN</p>
              <h1 className="text-4xl font-display font-normal text-architectural">Buyer Tours</h1>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/admin/tour-profile"
                className="text-minimal border border-foreground px-5 py-3 hover:bg-foreground hover:text-background transition-colors"
              >
                YOUR PROFILE
              </Link>
              <button
                onClick={() => setCreating(true)}
                className="text-minimal border border-foreground bg-foreground text-background px-5 py-3 hover:bg-background hover:text-foreground transition-colors"
              >
                NEW TOUR
              </button>
              <button
                onClick={() => setShowArchived((value) => !value)}
                className="text-minimal border border-foreground px-5 py-3 hover:bg-foreground hover:text-background transition-colors"
              >
                {showArchived ? "ACTIVE" : "ARCHIVED"}
              </button>
              <button
                onClick={signOut}
                className="text-minimal border border-foreground px-5 py-3 hover:bg-foreground hover:text-background transition-colors"
              >
                SIGN OUT
              </button>
            </div>
          </div>

          {creating && (
            <form className="mb-10 border-y border-border py-7" onSubmit={(event) => { event.preventDefault(); void createTour(); }}>
              <h2 className="font-display text-2xl mb-2">New buyer tour</h2>
              <p className="text-sm text-muted-foreground mb-5">Name your tour, then add properties, photos, showing times, and notes.</p>
              <label htmlFor="new-tour-buyer" className="block text-xs uppercase tracking-wider mb-2">Buyer name</label>
              <div className="flex flex-col sm:flex-row gap-3 max-w-2xl">
                <input id="new-tour-buyer" autoFocus required maxLength={200} value={buyerName} onChange={event => setBuyerName(event.target.value)} className="flex-1 min-w-0 border border-border px-4 py-3 bg-white text-foreground" placeholder="Buyer or tour name" />
                <button disabled={submitting} className="border border-foreground bg-foreground text-background px-5 py-3 text-minimal disabled:opacity-50">{submitting ? "CREATING…" : "CREATE TOUR"}</button>
                <button type="button" onClick={() => setCreating(false)} className="px-3 py-3 text-minimal">CANCEL</button>
              </div>
              {createError && <p role="alert" className="mt-3 text-sm">{createError}</p>}
            </form>
          )}

          {loadingData ? (
            <p className="text-muted-foreground">Loading…</p>
          ) : visible.length === 0 ? (
            <p className="text-muted-foreground">
              {showArchived ? "No archived tours." : "No tours yet. Start one with New Tour."}
            </p>
          ) : (
            <div className="space-y-px bg-border">
              {visible.map((tour) => (
                <div key={tour.id} className="bg-background p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                      <Link
                        to={`/admin/tours/${tour.id}`}
                        className="font-display text-xl text-architectural hover:underline"
                      >
                        {tour.buyer_name}
                      </Link>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {[formatTourDate(tour.tour_date), tour.area, `/tour/${tour.slug}`]
                          .filter(Boolean)
                          .join("  ·  ")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 whitespace-nowrap">
                      <span
                        className={`text-[10px] uppercase tracking-wider px-3 py-1 ${
                          tour.status === "published"
                            ? "bg-foreground text-background"
                            : "border border-border text-muted-foreground"
                        }`}
                      >
                        {tour.status}
                      </span>
                      {tour.archived && (
                        <span className="text-[10px] uppercase tracking-wider px-3 py-1 border border-border text-muted-foreground">
                          archived
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-4 text-xs">
                    <Link to={`/admin/tours/${tour.id}`} className="text-[#303030] hover:underline">
                      Edit
                    </Link>
                    <button onClick={() => void duplicateTour(tour)} className="text-[#303030] hover:underline">
                      Duplicate
                    </button>
                    <button disabled={tour.status !== "published" || tour.archived} title="Publish the tour and website before sharing" onClick={() => void copyLink(tour)} className="text-[#303030] hover:underline disabled:opacity-40">
                      {copied === tour.id ? "Link copied" : "Copy link"}
                    </button>
                    <button onClick={() => void toggleArchive(tour)} className="text-[#303030] hover:underline">
                      {tour.archived ? "Unarchive" : "Archive"}
                    </button>
                    <button onClick={() => void deleteTour(tour)} className="text-[#303030] hover:underline">
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminTours;

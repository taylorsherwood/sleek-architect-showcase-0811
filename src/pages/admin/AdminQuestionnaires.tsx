import { Link, Navigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Navigation from "@/components/Navigation";
import { SECTIONS, formatAnswer, hasAnswer, type Answers } from "@/lib/buyerQuestionnaire";

interface Row { id: string; buyer_name: string; buyer_email: string; buyer_phone: string; answers: Answers; created_at: string }

const AdminQuestionnaires = () => {
  const { user, isAdmin, loading } = useAuth();
  const queryClient = useQueryClient();
  const { data: rows = [], isLoading, error } = useQuery({
    queryKey: ["admin-buyer-questionnaires"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase.from("buyer_questionnaires")
        .select("id, buyer_name, buyer_email, buyer_phone, answers, created_at")
        .order("created_at", { ascending: false }).order("id").limit(100);
      if (error) throw error;
      return (data || []) as unknown as Row[];
    },
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("buyer_questionnaires").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-buyer-questionnaires"] }),
  });

  if (loading) return <div className="min-h-screen bg-background" />;
  if (!user) return <Navigate to="/admin/login" replace />;
  if (!isAdmin) return <Navigate to="/admin" replace />;

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="pt-32 pb-24">
        <div className="container mx-auto px-6 max-w-5xl">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-minimal text-[#666666] mb-2 tracking-[0.2em]">ECHELON PROPERTY GROUP · ADMIN</p>
              <h1 className="text-4xl font-display font-normal text-architectural">Buyer Questionnaires</h1>
            </div>
            <div className="flex items-center gap-6">
              <Link to="/buyer-questionnaire" target="_blank" className="text-sm text-foreground underline underline-offset-4">Open the questionnaire</Link>
              <Link to="/admin" className="text-sm text-foreground underline underline-offset-4">Dashboard</Link>
            </div>
          </div>

          {isLoading && <p className="text-muted-foreground">Loading…</p>}
          {error && <p className="text-foreground font-bold">Submissions could not be loaded. Refresh to try again.</p>}
          {!isLoading && !error && rows.length === 0 && <p className="text-muted-foreground border-y border-border py-8">No questionnaires submitted yet.</p>}

          <div className="border-t border-border">
            {rows.map(row => (
              <details key={row.id} className="border-b border-border group">
                <summary className="cursor-pointer list-none py-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <span className="font-display text-xl text-architectural">{row.buyer_name}</span>
                  <span className="text-sm text-muted-foreground">{row.buyer_email} · {row.buyer_phone}</span>
                  <span className="text-xs text-muted-foreground ml-auto">{new Date(row.created_at).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}</span>
                </summary>
                <div className="pb-10">
                  {SECTIONS.map(section => {
                    const answered = section.groups.flatMap(g => g.fields).filter(f => hasAnswer(row.answers?.[f.id]));
                    if (!answered.length) return null;
                    return (
                      <section key={section.id} className="mt-8">
                        <h2 className="text-minimal text-[#666666] tracking-[0.18em] pb-3 border-b border-border">{section.nav}</h2>
                        <dl className="grid sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-x-8">
                          {answered.map(f => (
                            <div key={f.id} className="contents">
                              <dt className="text-sm text-muted-foreground pt-3">{f.label}</dt>
                              <dd className="text-sm text-foreground sm:pt-3 pb-3 sm:pb-0 whitespace-pre-wrap break-words">{formatAnswer(f, row.answers[f.id])}</dd>
                            </div>
                          ))}
                        </dl>
                      </section>
                    );
                  })}
                  <button
                    type="button"
                    disabled={remove.isPending}
                    onClick={() => { if (window.confirm(`Delete ${row.buyer_name}'s questionnaire? This cannot be undone.`)) remove.mutate(row.id); }}
                    className="mt-10 text-minimal border border-foreground px-5 py-3 hover:bg-foreground hover:text-background transition-colors"
                  >
                    DELETE SUBMISSION
                  </button>
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminQuestionnaires;

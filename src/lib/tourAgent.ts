export interface TourAgent {
  user_id: string;
  full_name: string;
  title: string | null;
  email: string;
  phone: string | null;
  headshot_url: string | null;
  instagram_url: string | null;
  linkedin_url: string | null;
}

export const DEFAULT_TOUR_AGENT: TourAgent = {
  user_id: "",
  full_name: "Taylor Sherwood",
  title: "Founder",
  email: "info@echelonpropertygroup.com",
  phone: "(512) 661-3843",
  headshot_url: null,
  instagram_url: "https://www.instagram.com/theinvestorbroker",
  linkedin_url: "https://www.linkedin.com/in/taylorsherwood/",
};

export const tourAgentName = (agent?: Pick<TourAgent, "full_name"> | null) =>
  agent?.full_name?.trim() || DEFAULT_TOUR_AGENT.full_name;

export const agentFirstName = (name: string) => name.trim().split(/\s+/)[0] || "your advisor";

export const agentPhoneHref = (phone?: string | null) => {
  const value = phone?.trim() || "";
  if (!value) return "";
  const digits = value.replace(/\D/g, "");
  return digits ? `${value.startsWith("+") ? "+" : ""}${digits}` : "";
};

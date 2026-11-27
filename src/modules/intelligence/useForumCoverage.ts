// Live forum-listening coverage for the admin Data Intelligence page.
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface ForumCoverage {
  published: number; total: number; activeForumSources: number;
  platforms: number; treatments: number; geographies: number;
  lastSignal: string | null; // YYYY-MM-DD
}

type TopicRow = { status: string; source_platform: string; treatment: string; geography: string | null; created_at: string };

const distinct = (xs: (string | null)[]) => new Set(xs.filter((x): x is string => !!x && x.trim() !== "")).size;

export function summarizeForums(topics: TopicRow[], activeForumSources: number): ForumCoverage {
  const last = topics.reduce<string | null>((m, t) => (!m || t.created_at > m ? t.created_at : m), null);
  return {
    published: topics.filter((t) => t.status === "published").length,
    total: topics.length, activeForumSources,
    platforms: distinct(topics.map((t) => t.source_platform)),
    treatments: distinct(topics.map((t) => t.treatment)),
    geographies: distinct(topics.map((t) => t.geography)),
    lastSignal: last ? last.slice(0, 10) : null,
  };
}

export function useForumCoverage(enabled: boolean) {
  return useQuery({
    queryKey: ["intelligence", "forums"], enabled,
    queryFn: async (): Promise<ForumCoverage> => {
      const [topics, sources] = await Promise.all([
        supabase.from("conversation_topics").select("status,source_platform,treatment,geography,created_at"),
        supabase.from("listen_sources").select("id", { count: "exact", head: true }).eq("active", true).eq("kind", "forum"),
      ]);
      if (topics.error) throw topics.error;
      if (sources.error) throw sources.error;
      return summarizeForums(topics.data ?? [], sources.count ?? 0);
    },
  });
}

import { unstable_cache } from "next/cache";
import { fetchCandidatePool, type Candidate } from "@/lib/centaur/candidates";

/**
 * The candidate pool for one UTC date, cached for a day. Centaur keeps ingesting
 * late events, so an uncached pool can drift between requests and reshuffle the
 * day's deck under a player. In production this is the Data Cache; in dev it is
 * in-memory per process.
 */
export const getPool = unstable_cache(
  async (date: string): Promise<Candidate[]> => fetchCandidatePool(date),
  ["centaur-candidate-pool"],
  { revalidate: 86_400 },
);

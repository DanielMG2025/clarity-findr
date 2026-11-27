// Pure coverage summary over the component-pricing engine. Read-only.
import {
  COMPONENTS_ES, MARKETS, COMPONENTS_AS_OF, isEngineStale,
  type ComponentRange, type Market, type Tier,
} from "@/modules/component-pricing/componentPrices";
import type { ProvenanceType } from "@/modules/provenance";

export interface PricingCoverage {
  components: number;
  byProvenance: Record<string, number>;
  byTier: Record<Tier, number>;
  markets: number;
  marketIndexEntries: number;
  marketIndexSourced: number;
  marketIndexUnsourced: number;
  distinctSources: number;
  asOf: string;
  stale: boolean;
}

export function computePricingCoverage(
  components: ComponentRange[] = COMPONENTS_ES,
  markets: Market[] = MARKETS,
  asOf: string = COMPONENTS_AS_OF,
  now: Date = new Date(),
): PricingCoverage {
  const byProvenance: Record<string, number> = {};
  const byTier: Record<Tier, number> = { T1_public: 0, T2_patients: 0, T3_clinics: 0 };
  const sources = new Set<string>();
  for (const c of components) {
    const p: ProvenanceType = c.provenance;
    byProvenance[p] = (byProvenance[p] ?? 0) + 1;
    byTier[c.tier] += 1;
    for (const s of c.sources) if (s.trim()) sources.add(s);
  }
  let entries = 0, sourced = 0;
  for (const m of markets) {
    for (const e of Object.values(m.index)) {
      entries++;
      if (e.source !== "") { sourced++; sources.add(e.source); }
    }
  }
  return {
    components: components.length, byProvenance, byTier,
    markets: markets.length, marketIndexEntries: entries,
    marketIndexSourced: sourced, marketIndexUnsourced: entries - sourced,
    distinctSources: sources.size, asOf, stale: isEngineStale(asOf, now),
  };
}

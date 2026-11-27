// Pure coverage summary over the evidence base. Read-only.
import { EVIDENCE_SOURCE_MAP, EVIDENCE_OBSERVATIONS } from "@/modules/evidence/evidenceBase";
import { EVIDENCE_SEED } from "@/modules/evidence/evidenceSeed";
import type { Source } from "@/modules/provenance/types";

export interface EvidenceCoverage {
  sources: number;
  byKind: Record<string, number>;
  byMarket: Record<string, number>;
  dated: number;
  undatedOrCurrent: number;
  realObservations: number;
  placeholderObservations: number;
}

/** Key used when a source declares no market. */
export const NO_MARKET = "unspecified";

export function computeEvidenceCoverage(
  sourceMap: Map<string, Source> = EVIDENCE_SOURCE_MAP,
  realObs: readonly unknown[] = EVIDENCE_SEED,
  placeholders: readonly unknown[] = EVIDENCE_OBSERVATIONS,
): EvidenceCoverage {
  const byKind: Record<string, number> = {};
  const byMarket: Record<string, number> = {};
  let dated = 0;
  for (const s of sourceMap.values()) {
    byKind[s.kind] = (byKind[s.kind] ?? 0) + 1;
    const m = s.market || NO_MARKET;
    byMarket[m] = (byMarket[m] ?? 0) + 1;
    if (/^\d{4}$/.test(s.as_of ?? "")) dated++;
  }
  return {
    sources: sourceMap.size, byKind, byMarket, dated,
    undatedOrCurrent: sourceMap.size - dated,
    realObservations: realObs.length, placeholderObservations: placeholders.length,
  };
}

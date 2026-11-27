import { describe, it, expect } from "vitest";
import { EVIDENCE_OBSERVATIONS } from "@/modules/evidence/evidenceBase";
import { EVIDENCE_SEED } from "@/modules/evidence/evidenceSeed";
import type { Source } from "@/modules/provenance/types";
import { computeEvidenceCoverage } from "./evidenceCoverage";

const sum = (r: Record<string, number>) => Object.values(r).reduce((a, b) => a + b, 0);

describe("computeEvidenceCoverage (real data)", () => {
  const c = computeEvidenceCoverage();
  it("is internally consistent", () => {
    expect(sum(c.byKind)).toBe(c.sources);
    expect(sum(c.byMarket)).toBe(c.sources);
    expect(c.dated + c.undatedOrCurrent).toBe(c.sources);
    expect(c.placeholderObservations).toBe(EVIDENCE_OBSERVATIONS.length);
    expect(c.realObservations).toBe(EVIDENCE_SEED.length);
  });
});

describe("computeEvidenceCoverage (synthetic)", () => {
  it("counts 4-digit years as dated, 'current' not", () => {
    const a = { id: "a", kind: "scientific", label: "A", market: "ES", as_of: "2024", weight: 1 } as Source;
    const b = { id: "b", kind: "scientific", label: "B", market: "ES", as_of: "current", weight: 1 } as Source;
    const c = computeEvidenceCoverage(new Map([["a", a], ["b", b]]), [], []);
    expect(c.dated).toBe(1);
    expect(c.undatedOrCurrent).toBe(1);
    expect(c.byMarket).toEqual({ ES: 2 });
  });
});

import { describe, it, expect } from "vitest";
import { COMPONENTS_ES, MARKETS, type Market } from "@/modules/component-pricing/componentPrices";
import { computePricingCoverage } from "./pricingCoverage";

const sum = (r: Record<string, number>) => Object.values(r).reduce((a, b) => a + b, 0);
const NOW = new Date(2026, 10, 27);

describe("computePricingCoverage (real data)", () => {
  const c = computePricingCoverage(undefined, undefined, undefined, NOW);
  it("counts components consistently", () => {
    expect(c.components).toBe(COMPONENTS_ES.length);
    expect(sum(c.byProvenance)).toBe(c.components);
    expect(sum(c.byTier)).toBe(c.components);
  });
  it("splits market index entries", () => {
    expect(c.marketIndexEntries).toBe(MARKETS.length * 2);
    expect(c.marketIndexSourced + c.marketIndexUnsourced).toBe(c.marketIndexEntries);
  });
  it("is fresh at Nov 2026", () => expect(c.stale).toBe(false));
});

describe("computePricingCoverage (synthetic)", () => {
  const m: Market = {
    code: "XX", label: "X", confidence: "low",
    index: {
      own_cycle: { value: 1, confidence: "low", source: "Src A (Jan 2026)" },
      egg_donation: { value: 1, confidence: "low", source: "" },
    },
  } as Market;
  it("empty source is unsourced, dated one sourced", () => {
    const c = computePricingCoverage([], [m], "2026-11", NOW);
    expect(c.marketIndexSourced).toBe(1);
    expect(c.marketIndexUnsourced).toBe(1);
    expect(c.distinctSources).toBe(1);
    expect(c.byTier).toEqual({ T1_public: 0, T2_patients: 0, T3_clinics: 0 });
  });
  it("flags staleness with injected now", () => {
    expect(computePricingCoverage([], [], "2026-11", new Date(2028, 5, 1)).stale).toBe(true);
    expect(computePricingCoverage([], [], "2026-11", new Date(2028, 4, 1)).stale).toBe(false);
  });
});

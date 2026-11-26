import { describe, it, expect } from "vitest";
import {
  market,
  componentIn,
  estimate,
  COMPONENTS_ES,
  COMPONENTS_AS_OF,
  FRESHNESS_MAX_AGE_MONTHS,
  isEngineStale,
  MARKETS,
  PLAN_BASKET,
  PLAN_FAMILY,
  type Plan,
  planForProfile,
  componentEstimateForProfile,
} from "./componentPrices";

describe("markets", () => {
  it("returns Spain at index 1 and falls back to Spain for unknowns", () => {
    expect(market("ES").index.own_cycle.value).toBe(1);
    expect(market("ZZ").code).toBe("ES");
  });

  it("uses different Czech indexes for own cycles and egg donation", () => {
    expect(market("CZ").index.own_cycle.value).not.toBe(market("CZ").index.egg_donation.value);
  });

  it("places Greek egg donation above Spain", () => {
    expect(market("GR").index.egg_donation.value).toBeGreaterThan(1);
  });
});

describe("componentIn", () => {
  it("returns the anchored range unchanged for Spain", () => {
    const es = componentIn("ivf_base", "ES")!;
    const base = COMPONENTS_ES.find((c) => c.key === "ivf_base")!;
    expect(es.min).toBe(base.min);
    expect(es.max).toBe(base.max);
  });

  it("scales by the market index for other markets and annotates the note", () => {
    const cz = componentIn("ivf_base", "CZ")!;
    const base = COMPONENTS_ES.find((c) => c.key === "ivf_base")!;
    expect(cz.min).toBeLessThan(base.min); // CZ own-cycle index 0.86
    expect(cz.max).toBeLessThan(base.max);
    expect(cz.note).toMatch(/own_cycle index 0\.86/);
  });

  it("returns undefined for an unknown component", () => {
    // @ts-expect-error intentional bad key
    expect(componentIn("nope", "ES")).toBeUndefined();
  });
});

describe("estimate", () => {
  it("tags every anchored component as a public reference and exposes it in the estimate", () => {
    expect(COMPONENTS_ES.every((component) => component.provenance === "published_reference")).toBe(true);
    expect(estimate("ivf", "ES").provenances).toContain("published_reference");
    expect(estimate("ivf", "ES").provenances).toEqual(["published_reference"]);
  });

  it("assigns a family to every plan", () => {
    for (const plan of Object.keys(PLAN_BASKET) as Plan[]) {
      expect(PLAN_FAMILY[plan]).toBeDefined();
    }
  });

  it.each<{ plan: Plan; min: number; max: number }>([
    { plan: "iui_partner", min: 150 + 700, max: 400 + 1100 },
    { plan: "iui_donor", min: 150 + 1000, max: 400 + 1700 },
    { plan: "ropa", min: 150 + 3900 + 900, max: 400 + 5900 + 2000 },
    { plan: "embryo_adoption", min: 150 + 1700 + 150, max: 400 + 3000 + 300 },
    { plan: "double_donation", min: 150 + 5000 + 150, max: 400 + 9500 + 300 },
    { plan: "egg_donation_shared", min: 150 + 4000 + 150, max: 400 + 7500 + 300 },
  ])("produces a positive estimate with the sourced Spain totals for $plan", ({ plan, min, max }) => {
    const e = estimate(plan, "ES");
    expect(e.lines.length).toBeGreaterThan(0);
    expect(e.total_min).toBeGreaterThan(0);
    expect(e.total_max).toBeGreaterThanOrEqual(e.total_min);
    expect(e.total_min).toBe(min);
    expect(e.total_max).toBe(max);
  });

  it("prices shared egg donation below exclusive at the low end", () => {
    expect(estimate("egg_donation_shared", "ES").total_min).toBeLessThan(estimate("egg_donation", "ES").total_min);
  });

  it("flows the egg-donation family factor through to Greek totals", () => {
    expect(estimate("egg_donation", "GR").total_max).toBeGreaterThan(estimate("egg_donation", "ES").total_max);
  });

  it("sums one-off components for an IVF plan in Spain", () => {
    const e = estimate("ivf", "ES");
    // consultation + ivf_base + medication
    expect(e.total_min).toBe(150 + 3500 + 900);
    expect(e.total_max).toBe(400 + 5500 + 2000);
    expect(e.recurring_min).toBe(0);
    expect(e.lines).toHaveLength(PLAN_BASKET.ivf.components.length);
    expect(e.explanation).toMatch(/for Spain/);
    expect(e.caveat).toMatch(/not a quote/i);
  });

  it("keeps recurring storage out of the one-off total and multiplies by years", () => {
    const e = estimate("egg_freezing", "ES", { storageYears: 2 });
    expect(e.recurring_min).toBe(250 * 2);
    expect(e.recurring_max).toBe(400 * 2);
    // storage is not in the one-off total
    expect(e.total_min).toBe(150 + 2500 + 900);
  });

  it("never reports high confidence from public data alone", () => {
    for (const m of MARKETS) {
      expect(estimate("ivf", m.code).confidence).not.toBe("high");
    }
  });

  it("carries its own freshness flag and as-of date", () => {
    const e = estimate("ivf", "ES");
    expect(e.stale).toBe(isEngineStale(e.as_of));
    expect(e.as_of).toBe(COMPONENTS_AS_OF);
  });

  it("models egg donation with endometrial prep, not ovarian stimulation", () => {
    const e = estimate("egg_donation", "ES");
    expect(e.lines.map((l) => l.key)).toEqual(["consultation", "donor_programme", "endometrial_prep"]);
    // the recipient is not stimulated: full stimulation medication must not be added
    expect(e.lines.some((l) => l.key === "medication")).toBe(false);
    expect(e.total_min).toBe(150 + 6500 + 150);
    expect(e.total_max).toBe(400 + 9000 + 300);
  });
});

describe("isEngineStale", () => {
  it("is false on the month the base is dated (0 months)", () => {
    expect(isEngineStale("2026-11", new Date(2026, 10, 15))).toBe(false);
  });

  it("is false at 17 months", () => {
    expect(isEngineStale("2026-11", new Date(2028, 3, 15))).toBe(false);
  });

  it("is false at exactly 18 months — the window is not strictly greater", () => {
    expect(isEngineStale("2026-11", new Date(2028, 4, 15))).toBe(false);
  });

  it("is true at 19 months", () => {
    expect(isEngineStale("2026-11", new Date(2028, 5, 15))).toBe(true);
  });

  it("is false for a malformed as-of string", () => {
    expect(isEngineStale("", new Date(2030, 0, 1))).toBe(false);
    expect(isEngineStale("bad", new Date(2030, 0, 1))).toBe(false);
  });

  it("exposes the tunable window", () => {
    expect(FRESHNESS_MAX_AGE_MONTHS).toBe(18);
  });
});

describe("configurator bridge", () => {
  it("maps treatment + toggles to the right plan", () => {
    expect(planForProfile({ treatment: "ivf", country: "Spain" })).toBe("ivf");
    expect(planForProfile({ treatment: "icsi", country: "Spain" })).toBe("ivf_icsi");
    expect(planForProfile({ treatment: "ivf", country: "Spain", needs_icsi: true })).toBe("ivf_icsi");
    expect(planForProfile({ treatment: "ivf", country: "Spain", needs_pgt: true })).toBe("ivf_icsi_pgt");
    expect(planForProfile({ treatment: "donor", country: "Spain" })).toBe("egg_donation");
    expect(planForProfile({ treatment: "freezing", country: "Spain" })).toBe("egg_freezing");
    expect(planForProfile({ treatment: "iui", country: "Spain" })).toBe("iui_partner");
    expect(planForProfile({ treatment: "study", country: "Spain" })).toBeNull();
  });

  it("estimates for covered treatments and maps country labels to markets", () => {
    const es = componentEstimateForProfile({ treatment: "ivf", country: "Spain" })!;
    expect(es.market.code).toBe("ES");
    const cz = componentEstimateForProfile({ treatment: "ivf", country: "Czech Republic" })!;
    expect(cz.market.code).toBe("CZ");
    expect(cz.total_max).toBeLessThan(es.total_max); // cheaper market
    // unknown country falls back to Spain; uncovered treatment returns null
    expect(componentEstimateForProfile({ treatment: "ivf", country: "Germany" })!.market.code).toBe("ES");
    expect(componentEstimateForProfile({ treatment: "iui", country: "Spain" })?.plan).toBe("iui_partner");
    expect(componentEstimateForProfile({ treatment: "study", country: "Spain" })).toBeNull();
  });
});

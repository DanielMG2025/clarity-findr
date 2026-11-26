import { describe, it, expect } from "vitest";
import {
  market,
  componentIn,
  estimate,
  COMPONENTS_ES,
  MARKETS,
  PLAN_BASKET,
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

  it("models egg donation with endometrial prep, not ovarian stimulation", () => {
    const e = estimate("egg_donation", "ES");
    expect(e.lines.map((l) => l.key)).toEqual(["consultation", "donor_programme", "endometrial_prep"]);
    // the recipient is not stimulated: full stimulation medication must not be added
    expect(e.lines.some((l) => l.key === "medication")).toBe(false);
    expect(e.total_min).toBe(150 + 6500 + 150);
    expect(e.total_max).toBe(400 + 9000 + 300);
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
    expect(planForProfile({ treatment: "iui", country: "Spain" })).toBeNull();
  });

  it("estimates for covered treatments and maps country labels to markets", () => {
    const es = componentEstimateForProfile({ treatment: "ivf", country: "Spain" })!;
    expect(es.market.code).toBe("ES");
    const cz = componentEstimateForProfile({ treatment: "ivf", country: "Czech Republic" })!;
    expect(cz.market.code).toBe("CZ");
    expect(cz.total_max).toBeLessThan(es.total_max); // cheaper market
    // unknown country falls back to Spain; uncovered treatment returns null
    expect(componentEstimateForProfile({ treatment: "ivf", country: "Germany" })!.market.code).toBe("ES");
    expect(componentEstimateForProfile({ treatment: "iui", country: "Spain" })).toBeNull();
  });
});

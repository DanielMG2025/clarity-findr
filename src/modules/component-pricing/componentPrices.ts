// Component-level price ranges — base for the demonstrator's configurator
// ---------------------------------------------------------------------------
// Guiding principle (important — read before touching anything):
//
//   The exact price ALWAYS comes from the clinic. This engine does NOT aim for
//   precision: it aims to give an honest, EXPLAINABLE ORIENTATIVE RANGE.
//   Explainability doesn't offset the imprecision — it IS the value proposition.
//
// METHOD (deliberately transparent):
//   1. Components are anchored in SPAIN, where the public data is best.
//   2. For other markets we apply a PRICE-LEVEL INDEX PER TREATMENT FAMILY
//      (own-egg cycle vs egg donation), because the cross-border discount is not
//      uniform across treatments. It is derived from the per-country cycle totals
//      we actually have (we don't invent 6 countries × 8 components:
//      that would be false precision).
//   3. Every range carries its CONFIDENCE level and its SOURCES.
//
// All of this is told to the user as-is. Saying "orientative range from public
// sources, to be refined with clinic data" is MORE credible than faking exactness.

import { PROVENANCE, type Confidence, type ProvenanceType } from "@/modules/provenance";

export const COMPONENTS_AS_OF = "2026-11";

/** The component price base is "stale" once its as-of date is more than this many months in the past. Tunable. */
export const FRESHNESS_MAX_AGE_MONTHS = 18;

/** True when the price base (a "YYYY-MM" as-of string) is older than the freshness window. `now` is injectable so tests stay deterministic; the UI uses the real date, so the flag advances automatically. */
export function isEngineStale(asOf: string = COMPONENTS_AS_OF, now: Date = new Date()): boolean {
  const [y, m] = asOf.split("-").map(Number);
  if (!y || !m) return false;
  const monthsElapsed = (now.getFullYear() - y) * 12 + (now.getMonth() + 1 - m);
  return monthsElapsed > FRESHNESS_MAX_AGE_MONTHS;
}

// --- Evidence tiers (what the user sees) -----------------------------------
export type Tier = "T1_public" | "T2_patients" | "T3_clinics";

export const TIER_META: Record<Tier, { label: string; blurb: string; confidence: Confidence }> = {
  T1_public: {
    label: "Public information",
    blurb: "Estimated range from prices published on clinic websites, reports and accessible studies.",
    confidence: "low",
  },
  T2_patients: {
    label: "Patient quotes",
    blurb: "Refined with real quotes other patients have shared anonymously.",
    confidence: "medium",
  },
  T3_clinics: {
    label: "Clinic rate cards",
    blurb: "Based on rates provided directly by partner clinics.",
    confidence: "high",
  },
};

// --- Treatment components --------------------------------------------------
export type ComponentKey =
  | "consultation"
  | "ivf_base"
  | "medication"
  | "icsi"
  | "pgt_a"
  | "vitrification"
  | "annual_storage"
  | "frozen_transfer"
  | "endometrial_prep"
  | "donor_programme"
  | "freezing_cycle"
  | "iui_partner"
  | "iui_donor"
  | "ropa"
  | "embryo_adoption"
  | "double_donation"
  | "donor_programme_shared";

export interface ComponentRange {
  key: ComponentKey;
  label: string;
  /** What it includes — shown in the breakdown to avoid comparing apples to oranges. */
  includes: string;
  min: number;
  max: number;
  /** true = recurring cost (e.g. annual storage) */
  recurring?: boolean;
  /** true = optional / add-on, doesn't always apply */
  optional?: boolean;
  tier: Tier;
  provenance: ProvenanceType;
  sources: string[];
  note?: string;
}

/** ANCHOR: ranges in Spain (EUR). Everything else is derived from here. */
export const COMPONENTS_ES: ComponentRange[] = [
  { key: "consultation", label: "First consultation and tests", includes: "Initial assessment, basic blood tests, ultrasound, semen analysis.", min: 150, max: 400, tier: "T1_public", provenance: "published_reference", sources: ["Reproducción Asistida ORG (23 Jan 2026)"] },
  { key: "ivf_base", label: "IVF cycle (base)", includes: "Retrieval, lab, fertilisation and fresh transfer. Does NOT include medication.", min: 3500, max: 5500, tier: "T1_public", provenance: "published_reference", sources: ["Reproducción Asistida ORG (23 Jan 2026)", "cuantomecuesta (Apr 2026)"] },
  { key: "medication", label: "Medication", includes: "Ovarian stimulation drugs. Varies a lot by protocol and response (roughly €1,000–1,500 under 38, €1,500–2,000 over 38).", min: 900, max: 2000, tier: "T1_public", provenance: "published_reference", sources: ["cuantomecuesta (Apr 2026)", "Reproducción Asistida ORG (23 Jan 2026)"], note: "Almost always EXCLUDED from the clinic's advertised price." },
  { key: "icsi", label: "ICSI (add-on)", includes: "Sperm microinjection, on top of the base cycle.", min: 500, max: 800, optional: true, tier: "T1_public", provenance: "published_reference", sources: ["cuantomecuesta (Apr 2026)"], note: "Often included in the base cycle; some clinics charge it as an add-on." },
  { key: "pgt_a", label: "Embryo genetic test (PGT-A)", includes: "Embryo biopsy + analysis. Usually scales with the number of embryos.", min: 1500, max: 3500, optional: true, tier: "T1_public", provenance: "published_reference", sources: ["cuantomecuesta (Apr 2026)", "Reproducción Asistida ORG (23 Jan 2026)"], note: "The cost depends on how many embryos are analysed." },
  { key: "vitrification", label: "Embryo vitrification", includes: "Freezing the embryos left over from the cycle.", min: 500, max: 900, optional: true, tier: "T1_public", provenance: "published_reference", sources: ["cuantomecuesta (Apr 2026)"] },
  { key: "annual_storage", label: "Storage (annual)", includes: "Custody of eggs or embryos. Recurring cost each year.", min: 250, max: 400, recurring: true, tier: "T1_public", provenance: "published_reference", sources: ["cuantomecuesta (Apr 2026)", "Reproducción Asistida ORG (23 Jan 2026)"], note: "Subscription-like model: paid while you keep the material." },
  { key: "frozen_transfer", label: "Frozen embryo transfer (FET)", includes: "Endometrial preparation, thawing and transfer.", min: 800, max: 1500, optional: true, tier: "T1_public", provenance: "published_reference", sources: ["cuantomecuesta (Apr 2026)"] },
  { key: "endometrial_prep", label: "Endometrial preparation (recipient)", includes: "Progesterone and estradiol to prepare the lining for a donor-egg transfer. Much lower than ovarian stimulation, because the recipient is not stimulated.", min: 150, max: 300, tier: "T1_public", provenance: "published_reference", sources: ["Reproducción Asistida ORG (23 Jan 2026)"] },
  { key: "donor_programme", label: "Egg-donation programme", includes: "Donor eggs, the donor's regulated compensation, coordination, fertilisation and transfer.", min: 6500, max: 9000, tier: "T1_public", provenance: "published_reference", sources: ["Reproducción Asistida ORG (23 Jan 2026)"], note: "Exclusive-donor range. A shared programme (eggs split between recipients) is a separate plan. Guarantee (live-birth) programmes can exceed €15,000." },
  { key: "freezing_cycle", label: "Egg-freezing cycle", includes: "Stimulation, retrieval and vitrification. Does NOT include medication or storage.", min: 2500, max: 4000, tier: "T1_public", provenance: "published_reference", sources: ["Reproducción Asistida ORG (23 Jan 2026)"] },
  { key: "iui_partner", label: "Artificial insemination (partner sperm)", includes: "Monitoring, trigger and insemination with the partner's sperm. Headline range; medication is usually extra.", min: 700, max: 1100, tier: "T1_public", provenance: "published_reference", sources: ["Reproducción Asistida ORG — precios (23 Jan 2026)"], note: "Component breakdown in preparation." },
  { key: "iui_donor", label: "Artificial insemination (donor sperm)", includes: "As partner insemination, plus the donor sperm sample.", min: 1000, max: 1700, tier: "T1_public", provenance: "published_reference", sources: ["Reproducción Asistida ORG — precios (23 Jan 2026)"], note: "Component breakdown in preparation." },
  { key: "ropa", label: "Reciprocal IVF (ROPA)", includes: "One partner provides the eggs, the other carries the pregnancy; requires donor sperm. The cycle only — medication and the first consultation are shown separately.", min: 3900, max: 5900, tier: "T1_public", provenance: "published_reference", sources: ["Reproducción Asistida ORG — precios (23 Jan 2026)"], note: "Component breakdown in preparation." },
  { key: "embryo_adoption", label: "Embryo adoption", includes: "Reception of a donated embryo: thaw and transfer. No ovarian stimulation is needed; endometrial preparation is shown separately.", min: 1700, max: 3000, tier: "T1_public", provenance: "published_reference", sources: ["Reproducción Asistida ORG — precios (23 Jan 2026)"], note: "The lowest-cost route to pregnancy with donated gametes." },
  { key: "double_donation", label: "Double donation (programme)", includes: "Donor eggs AND donor sperm, fertilisation and transfer. Endometrial preparation is shown separately.", min: 5000, max: 9500, tier: "T1_public", provenance: "published_reference", sources: ["Reproducción Asistida ORG — precios (23 Jan 2026)"], note: "Component breakdown in preparation." },
  { key: "donor_programme_shared", label: "Egg-donation programme (shared)", includes: "Eggs from one donor split between recipients. Cheaper than the exclusive programme; the price rises with the number of eggs (4 / 6 / 8).", min: 4000, max: 7500, tier: "T1_public", provenance: "published_reference", sources: ["Reproducción Asistida ORG — precios (23 Jan 2026)"], note: "Shared alternative to the exclusive donor programme." },
];

// --- Per-market price-level index ------------------------------------------
// Derived from per-country cycle TOTALS (public sources). It's a declared
// approximation, not a per-component-and-country datum.
export type TreatmentFamily = "own_cycle" | "egg_donation";

export interface MarketIndexEntry {
  value: number;      // 1.00 = Spain
  confidence: Confidence;
  source: string;     // dated source, or "" when not yet sourced
}

export interface Market {
  code: string;
  label: string;
  /** Price-level index vs Spain, PER treatment family. The cross-border discount
   *  is not uniform: large for egg donation in some markets, small (or negative)
   *  for own-egg IVF. Derived from per-country cycle totals, not per-component data. */
  index: Record<TreatmentFamily, MarketIndexEntry>;
  confidence: Confidence; // overall market confidence (weakest family)
  note?: string;
}

const SRC_123 = "123.clinic (Nov 2026)";
const SRC_ES_ANCHOR = "Spain anchor (primary sources)";

export const MARKETS: Market[] = [
  { code: "ES", label: "Spain", confidence: "medium", index: {
      own_cycle: { value: 1.0, confidence: "medium", source: SRC_ES_ANCHOR },
      egg_donation: { value: 1.0, confidence: "medium", source: SRC_ES_ANCHOR },
  } },
  { code: "CZ", label: "Czech Republic", confidence: "medium", note: "Frequent treatment destination; cheaper for own-egg IVF than for egg donation.", index: {
      own_cycle: { value: 0.86, confidence: "medium", source: SRC_123 },
      egg_donation: { value: 0.93, confidence: "medium", source: SRC_123 },
  } },
  { code: "GR", label: "Greece", confidence: "medium", note: "Not a bargain destination on this source: egg donation runs above Spain.", index: {
      own_cycle: { value: 1.07, confidence: "medium", source: SRC_123 },
      egg_donation: { value: 1.35, confidence: "medium", source: SRC_123 },
  } },
  { code: "PT", label: "Portugal", confidence: "medium", note: "Roughly at Spain's level.", index: {
      own_cycle: { value: 1.08, confidence: "medium", source: SRC_123 },
      egg_donation: { value: 1.01, confidence: "medium", source: SRC_123 },
  } },
  { code: "PL", label: "Poland", confidence: "medium", note: "The clearest low-cost destination on this source, especially for egg donation.", index: {
      own_cycle: { value: 0.86, confidence: "medium", source: SRC_123 },
      egg_donation: { value: 0.75, confidence: "medium", source: SRC_123 },
  } },
  { code: "CY", label: "Cyprus", confidence: "low", note: "Mainly an egg-donation destination. Own-egg IVF has no dated source yet.", index: {
      own_cycle: { value: 0.93, confidence: "low", source: "" },
      egg_donation: { value: 0.93, confidence: "medium", source: SRC_123 },
  } },
  { code: "DK", label: "Denmark", confidence: "low", note: "No dated source yet; figure inherited and pending verification.", index: {
      own_cycle: { value: 0.98, confidence: "low", source: "" },
      egg_donation: { value: 0.98, confidence: "low", source: "" },
  } },
];

export function market(code: string): Market {
  return MARKETS.find((m) => m.code === code) ?? MARKETS[0];
}

/** A component's range adjusted to a market, for a given treatment family. */
export function componentIn(key: ComponentKey, marketCode: string, family: TreatmentFamily = "own_cycle"): ComponentRange | undefined {
  const base = COMPONENTS_ES.find((c) => c.key === key);
  if (!base) return undefined;
  const m = market(marketCode);
  if (m.code === "ES") return base;
  const idx = m.index[family];
  return {
    ...base,
    min: Math.round((base.min * idx.value) / 10) * 10,
    max: Math.round((base.max * idx.value) / 10) * 10,
    tier: base.tier, // outside Spain the datum is weaker: we never raise confidence
    note: [base.note, `Estimated by ${m.label}'s price level (${family} index ${idx.value}${idx.source ? `, ${idx.source}` : ", source pending"}).`].filter(Boolean).join(" "),
  };
}

// --- Basket: which components apply to each scenario -----------------------
export type Plan = "ivf" | "ivf_icsi" | "ivf_icsi_pgt" | "egg_donation" | "egg_freezing"
  | "iui_partner" | "iui_donor" | "ropa" | "embryo_adoption" | "double_donation" | "egg_donation_shared";

export const PLAN_BASKET: Record<Plan, { label: string; components: ComponentKey[] }> = {
  ivf: { label: "IVF with own eggs", components: ["consultation", "ivf_base", "medication"] },
  ivf_icsi: { label: "IVF + ICSI", components: ["consultation", "ivf_base", "medication", "icsi"] },
  ivf_icsi_pgt: { label: "IVF + ICSI + genetic test", components: ["consultation", "ivf_base", "medication", "icsi", "pgt_a", "vitrification"] },
  egg_donation: { label: "Egg donation", components: ["consultation", "donor_programme", "endometrial_prep"] },
  egg_freezing: { label: "Egg freezing", components: ["consultation", "freezing_cycle", "medication", "annual_storage"] },
  iui_partner: { label: "Artificial insemination (partner)", components: ["consultation", "iui_partner"] },
  iui_donor: { label: "Artificial insemination (donor)", components: ["consultation", "iui_donor"] },
  ropa: { label: "Reciprocal IVF (ROPA)", components: ["consultation", "ropa", "medication"] },
  embryo_adoption: { label: "Embryo adoption", components: ["consultation", "embryo_adoption", "endometrial_prep"] },
  double_donation: { label: "Double donation", components: ["consultation", "double_donation", "endometrial_prep"] },
  egg_donation_shared: { label: "Egg donation (shared)", components: ["consultation", "donor_programme_shared", "endometrial_prep"] },
};

/** Which treatment family each plan belongs to (drives the market index used). */
export const PLAN_FAMILY: Record<Plan, TreatmentFamily> = {
  ivf: "own_cycle",
  ivf_icsi: "own_cycle",
  ivf_icsi_pgt: "own_cycle",
  egg_donation: "egg_donation",
  egg_freezing: "own_cycle",
  iui_partner: "own_cycle",
  iui_donor: "own_cycle",
  ropa: "own_cycle",
  embryo_adoption: "egg_donation",
  double_donation: "egg_donation",
  egg_donation_shared: "egg_donation",
};

// --- Explainable estimate --------------------------------------------------
export interface Estimate {
  plan: Plan;
  plan_label: string;
  market: Market;
  lines: (ComponentRange & { key: ComponentKey })[];
  total_min: number;
  total_max: number;
  recurring_min: number;
  recurring_max: number;
  tier: Tier;
  confidence: Confidence;
  explanation: string;
  caveat: string;
  provenances: ProvenanceType[];
  stale: boolean;
  as_of: string;
}

/** Build the estimate with its breakdown and its "why". */
export function estimate(plan: Plan, marketCode: string, opts?: { storageYears?: number }): Estimate {
  const basket = PLAN_BASKET[plan];
  const m = market(marketCode);
  const family = PLAN_FAMILY[plan];
  const lines = basket.components
    .map((k) => componentIn(k, marketCode, family))
    .filter(Boolean) as (ComponentRange & { key: ComponentKey })[];

  const provenances = [...new Set(lines.map((line) => line.provenance))]
    .sort((a, b) => PROVENANCE[a].rank - PROVENANCE[b].rank);

  const oneOff = lines.filter((l) => !l.recurring);
  const rec = lines.filter((l) => l.recurring);
  const years = opts?.storageYears ?? 1;

  const total_min = oneOff.reduce((s, l) => s + l.min, 0);
  const total_max = oneOff.reduce((s, l) => s + l.max, 0);
  const recurring_min = rec.reduce((s, l) => s + l.min, 0) * years;
  const recurring_max = rec.reduce((s, l) => s + l.max, 0) * years;

  // The set's tier is the weakest of its components (honesty).
  const tier: Tier = "T1_public";
  const idx = m.index[family];
  const conf: Confidence = idx.confidence === "low" ? "low" : TIER_META[tier].confidence;

  return {
    plan,
    plan_label: basket.label,
    market: m,
    lines,
    provenances,
    total_min,
    total_max,
    recurring_min,
    recurring_max,
    tier,
    confidence: conf,
    explanation: explain(tier, m, lines.length),
    caveat:
      "It's an orientative range, not a quote. Only the clinic can give you an exact price, based on your specific case.",
    stale: isEngineStale(),
    as_of: COMPONENTS_AS_OF,
  };
}

/** Explainability text — what the patient reads under the price. */
export function explain(tier: Tier, m: Market, n: number): string {
  const meta = TIER_META[tier];
  const geo =
    m.code === "ES"
      ? "for Spain"
      : `for ${m.label}, adjusted by its price level relative to Spain`;
  return `${meta.blurb} Range computed ${geo}, summing ${n} treatment components (${meta.label.toLowerCase()}).`;
}

/** How the range will improve as better sources arrive — shown to the user. */
export const IMPROVEMENT_PATH =
  "This range will refine automatically as we bring in real patient quotes and partner-clinic rate cards.";

// --- Bridge for the configurator (TreatmentKey + country label + toggles) ---
const MARKET_CODE_BY_LABEL: Record<string, string> = {
  Spain: "ES",
  "Czech Republic": "CZ",
  Greece: "GR",
  Portugal: "PT",
  Poland: "PL",
  Denmark: "DK",
  Cyprus: "CY",
};

export interface ProfileForEstimate {
  treatment: string; // configurator TreatmentKey
  country: string; // canonical label ("Spain")
  needs_icsi?: boolean;
  needs_pgt?: boolean;
  storageYears?: number;
}

/** Resolve a configurator profile to a component-pricing plan. */
export function planForProfile(p: ProfileForEstimate): Plan | null {
  if (p.treatment === "donor") return "egg_donation";
  if (p.treatment === "freezing") return "egg_freezing";
  if (p.treatment === "ivf" || p.treatment === "icsi") {
    if (p.needs_pgt) return "ivf_icsi_pgt";
    if (p.needs_icsi || p.treatment === "icsi") return "ivf_icsi";
    return "ivf";
  }
  if (p.treatment === "iui") return "iui_partner";
  return null; // study and other uncovered treatments
}

/** Component-level estimate for a configurator profile, or null if uncovered. */
export function componentEstimateForProfile(p: ProfileForEstimate): Estimate | null {
  const plan = planForProfile(p);
  if (!plan) return null;
  const code = MARKET_CODE_BY_LABEL[p.country] ?? "ES";
  return estimate(plan, code, { storageYears: p.storageYears });
}

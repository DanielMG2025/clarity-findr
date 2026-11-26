import { describe, expect, it } from "vitest";
import { PROVENANCE, provenanceConfidence } from "./provenanceTypes";

describe("price provenance taxonomy", () => {
  it("contains exactly the seven provenance types", () => {
    expect(Object.keys(PROVENANCE).sort()).toEqual([
      "clinic_rate_card", "clinic_web", "published_reference", "external_reference",
      "patient_reference", "forums", "estimated",
    ].sort());
  });

  it("ranks the seven types uniquely in evidence order", () => {
    expect(Object.values(PROVENANCE).map((meta) => meta.rank)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("assigns external references medium confidence", () => {
    expect(provenanceConfidence("external_reference")).toBe("medium");
  });

  it("defaults unknown provenance to low confidence", () => {
    expect(provenanceConfidence("unknown")).toBe("low");
  });
});
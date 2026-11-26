import { describe, expect, it } from "vitest";
import { PROVENANCE, provenanceConfidence } from "./provenanceTypes";

describe("price provenance taxonomy", () => {
  it("contains exactly the six provenance types", () => {
    expect(Object.keys(PROVENANCE).sort()).toEqual([
      "clinic_rate_card", "clinic_web", "external_reference",
      "patient_reference", "forums", "estimated",
    ].sort());
  });

  it("ranks the six types uniquely from 1 to 6", () => {
    expect(Object.values(PROVENANCE).map((meta) => meta.rank).sort()).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("assigns external references medium confidence", () => {
    expect(provenanceConfidence("external_reference")).toBe("medium");
  });

  it("defaults unknown provenance to low confidence", () => {
    expect(provenanceConfidence("unknown")).toBe("low");
  });
});
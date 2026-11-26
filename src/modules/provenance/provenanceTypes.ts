import type { Confidence } from "./types";

export type ProvenanceType =
  | "clinic_rate_card"
  | "clinic_web"
  | "published_reference"
  | "external_reference"
  | "patient_reference"
  | "forums"
  | "estimated";

export interface ProvenanceMeta {
  label: { es: string; en: string };
  blurb: { es: string; en: string };
  confidence: Confidence;
  /** 1 = strongest evidence, 7 = weakest. */
  rank: number;
}

export const PROVENANCE: Record<ProvenanceType, ProvenanceMeta> = {
  clinic_rate_card: { rank: 1, confidence: "high", label: { es: "Tarifa de clínica", en: "Clinic rate card" }, blurb: { es: "Tarifa facilitada directamente por la clínica.", en: "Rate provided directly by the clinic." } },
  clinic_web: { rank: 2, confidence: "medium", label: { es: "Web de clínica", en: "Clinic website" }, blurb: { es: "Precio publicado en la web de la clínica, con fecha.", en: "Price published on the clinic's website, dated." } },
  published_reference: { rank: 3, confidence: "medium", label: { es: "Referencia pública", en: "Public reference" }, blurb: { es: "A partir de fuentes públicas: webs de clínicas, foros, informes y guías del sector.", en: "From public sources: clinic websites, forums, reports and sector guides." } },
  external_reference: { rank: 4, confidence: "medium", label: { es: "Referencia externa", en: "External reference" }, blurb: { es: "Dato de un contacto del sector; fiable, pero no verificado de forma independiente.", en: "Data from a sector contact; reliable but not independently verified." } },
  patient_reference: { rank: 5, confidence: "medium", label: { es: "Referencia de paciente", en: "Patient reference" }, blurb: { es: "Precio que ha compartido un paciente.", en: "Price shared by a patient." } },
  forums: { rank: 6, confidence: "low", label: { es: "Foros", en: "Forums" }, blurb: { es: "Observado en foros, de forma anónima y agregada.", en: "Observed on forums, anonymised and aggregated." } },
  estimated: { rank: 7, confidence: "low", label: { es: "Estimado", en: "Estimated" }, blurb: { es: "Inferido a partir de otros datos cuando no hay un precio directo.", en: "Inferred from other data when no direct price exists." } },
};

export function provenanceConfidence(p: string): Confidence {
  return (PROVENANCE as Record<string, ProvenanceMeta>)[p]?.confidence ?? "low";
}
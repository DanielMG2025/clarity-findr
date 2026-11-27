import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAdminSession } from "@/components/admin/PillsTab";
import { computePricingCoverage, computeEvidenceCoverage } from "@/modules/intelligence";
import { useForumCoverage } from "@/modules/intelligence/useForumCoverage";

const DASH = "—";

function Tile({ label, value }: { label: string; value: ReactNode }) {
  return <Card className="p-3">
    <p className="text-xs text-muted-foreground">{label}</p>
    <p className="mt-1 text-xl font-semibold tabular-nums">{value}</p>
  </Card>;
}

function Counts({ label, counts }: { label: string; counts: Record<string, number> }) {
  return <div className="flex flex-wrap items-center gap-2 text-xs">
    <span className="text-muted-foreground">{label}:</span>
    {Object.entries(counts).map(([k, v]) => <Badge key={k} variant="outline" className="font-normal">{k} <span className="ml-1 font-semibold tabular-nums">{v}</span></Badge>)}
  </div>;
}

function Panel({ title, children, caveat }: { title: string; children: ReactNode; caveat: string }) {
  return <section className="space-y-3">
    <h2 className="font-editorial text-xl">{title}</h2>
    {children}
    <p className="text-xs text-muted-foreground italic">{caveat}</p>
  </section>;
}

export default function AdminDataIntelligence() {
  const { language } = useLanguage();
  const es = language === "es";
  const { isAdmin, checking } = useAdminSession();
  const p = computePricingCoverage();
  const e = computeEvidenceCoverage();
  const f = useForumCoverage(isAdmin);
  const fv = (n: number | undefined | null) => (f.isLoading || f.isError || n == null ? DASH : n);

  return <div className="container max-w-6xl space-y-6 py-8 md:py-10">
    <Button asChild variant="ghost" size="sm" className="-ml-2"><Link to="/admin"><ArrowLeft />{es ? "Volver al panel" : "Back to admin"}</Link></Button>
    <AdminShell title="Data Intelligence" subtitle={es ? "Estado del activo de información del proyecto: precios, evidencia y foros." : "State of the project's information asset: prices, evidence and forums."}>
      <p className="text-sm">{es ? "Ciclo de enriquecimiento: " : "Enrichment cycle: "}<strong>{es ? "descubrimiento semanal de fuentes → incorporación mensual validada" : "weekly source discovery → monthly validated incorporation"}</strong>.</p>

      {checking && <p role="status">{es ? "Comprobando acceso…" : "Checking access…"}</p>}
      {!checking && !isAdmin && <p>{es ? "Solo los administradores pueden ver esta página." : "Only admins can view this page."}</p>}

      {isAdmin && <div className="space-y-8">
        <Panel title={es ? "Precios" : "Prices"} caveat={es
          ? `${p.marketIndexUnsourced} entradas del índice de mercado aún no tienen fuente fechada. El índice entre países es una aproximación declarada, no datos por componente.`
          : `${p.marketIndexUnsourced} market-index entries still have no dated source. The cross-border index is a declared approximation, not per-component data.`}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <Tile label={es ? "Componentes" : "Components"} value={p.components} />
            <Tile label={es ? "Mercados" : "Markets"} value={p.markets} />
            <Tile label={es ? "Entradas del índice con fuente" : "Index entries sourced"} value={`${p.marketIndexSourced}/${p.marketIndexEntries}`} />
            <Tile label={es ? "Fuentes distintas" : "Distinct sources"} value={p.distinctSources} />
            <Tile label={es ? "Datos a" : "As of"} value={p.asOf} />
            <Tile label={es ? "Vigencia" : "Freshness"} value={p.stale ? (es ? "Desactualizado" : "Stale") : (es ? "Al día" : "Fresh")} />
          </div>
          <Counts label={es ? "Procedencia" : "Provenance"} counts={p.byProvenance} />
          <Counts label={es ? "Nivel" : "Tier"} counts={p.byTier} />
        </Panel>

        <Panel title={es ? "Evidencia" : "Evidence"} caveat={es
          ? `Las ${e.placeholderObservations} observaciones provisionales NO son cifras reales: solo dan forma y esperan a un revisor clínico. Solo las ${e.realObservations} observaciones reales llevan datos citados.`
          : `The ${e.placeholderObservations} placeholder observations are NOT real figures — they are shape-only placeholders pending a clinical reviewer. Only the ${e.realObservations} real observations carry cited data.`}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Tile label={es ? "Fuentes" : "Sources"} value={e.sources} />
            <Tile label={es ? "Fechadas / «actuales»" : "Dated / \"current\""} value={`${e.dated}/${e.undatedOrCurrent}`} />
            <Tile label={es ? "Observaciones reales" : "Real observations"} value={e.realObservations} />
            <Tile label={es ? "Observaciones provisionales" : "Placeholder observations"} value={e.placeholderObservations} />
          </div>
          <Counts label={es ? "Tipo" : "Kind"} counts={e.byKind} />
          <Counts label={es ? "Mercado" : "Market"} counts={e.byMarket} />
        </Panel>

        <Panel title={es ? "Foros" : "Forums"} caveat={es
          ? "Son temas de conversación destilados de la escucha de foros: orientativos, sin recuento de mensajes, sin citas y sin ranking."
          : "These are distilled conversation topics from forum listening — orientative, no post counts, no quotes, not a ranking."}>
          {f.isError && <p className="text-xs text-muted-foreground">{es ? "No se han podido cargar los datos en vivo." : "Live data could not be loaded."}</p>}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <Tile label={es ? "Publicados" : "Published"} value={f.data ? `${f.data.published}/${f.data.total}` : DASH} />
            <Tile label={es ? "Fuentes de foro activas" : "Active forum sources"} value={fv(f.data?.activeForumSources)} />
            <Tile label={es ? "Plataformas" : "Platforms"} value={fv(f.data?.platforms)} />
            <Tile label={es ? "Tratamientos" : "Treatments"} value={fv(f.data?.treatments)} />
            <Tile label={es ? "Geografías" : "Geographies"} value={fv(f.data?.geographies)} />
            <Tile label={es ? "Última señal" : "Last signal"} value={f.data?.lastSignal ?? DASH} />
          </div>
        </Panel>
      </div>}
    </AdminShell>
  </div>;
}

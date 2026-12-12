'use client';
import { Spinner } from "@/components/Spinner";
import { ViewTitle } from "@/components/ViewTitle";
import { DownloadProgress, useDownloadsLogic } from "@/hooks/reports/useDownloadsLogic";
import { DateTime } from "luxon";
import { useRef, useState } from "react";
import { LuChevronDown, LuDownload, LuFileJson, LuTriangleAlert } from "react-icons/lu";
import { TbPdf } from "react-icons/tb";

// Una exportacion en proceso sin avance en 15 minutos se considera atascada (billing la borra al pedir otra)
const STUCK_MINUTES = 15;

const MONTHS_OPTIONS = Array.from({ length: 12 }, (_, i) => ({
  label: DateTime.now().minus({ months: i + 1 }).setLocale('es').toFormat('MMMM yyyy'),
  value: i + 1,
}));

const formatSize = (bytes?: number | null) => {
  if (!bytes) return null;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

function MonthDropdown({ label, disabled, onSelect, buttonRef }: {
  label: string;
  disabled: boolean;
  onSelect: (value: number) => void;
  buttonRef: React.RefObject<HTMLButtonElement | null>;
}) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });

  const handleOpen = () => {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setPos({ top: rect.bottom + 4, left: rect.left });
    }
    setOpen(v => !v);
  };

  return (
    <div className="inline-block">
      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        onClick={handleOpen}
        className="button-green flex items-center gap-2 rounded px-3 py-1.5 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {label}
        <LuChevronDown size={14} className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && !disabled && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <ul
            style={{ top: pos.top, left: pos.left }}
            className="fixed z-50 min-w-[160px] bg-bg-content border border-bg-subtle rounded-lg shadow-lg overflow-hidden animate-slide-up"
          >
            {MONTHS_OPTIONS.map(({ label: monthLabel, value }) => (
              <li key={value}>
                <button
                  type="button"
                  onClick={() => { setOpen(false); onSelect(value); }}
                  className="w-full text-left px-4 py-2 text-sm text-text-base hover:bg-bg-subtle capitalize transition-colors"
                >
                  {monthLabel}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

interface ExportCardProps {
  type: 'json' | 'pdf';
  title: string;
  description: string;
  Icon: React.ComponentType<{ size?: number; className?: string }>;
  iconClass: string;
  download: any | null;
  progress?: DownloadProgress;
  creating: boolean;
  loading: boolean;
  apiUrl?: string;
  onGenerate: (type: 'json' | 'pdf', months: number) => void;
}

function ExportCard({ type, title, description, Icon, iconClass, download, progress, creating, loading, apiUrl, onGenerate }: ExportCardProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);

  const inProcess = download?.status == 2;
  const stuck = inProcess && DateTime.fromISO(download.updated_at).diffNow('minutes').minutes < -STUCK_MINUTES;
  const generating = inProcess && !stuck;
  const ready = download?.status == 1;

  const processed = progress?.processed ?? download?.processed ?? 0;
  const total = progress?.total ?? download?.total ?? 0;
  const percent = total > 0 ? Math.min(100, Math.round((processed / total) * 100)) : 0;

  return (
    <div className="bg-bg-content rounded-lg border border-bg-subtle overflow-hidden flex flex-col">
      <div className="px-4 py-3 bg-bg-subtle/60 border-b border-bg-subtle flex items-center gap-2">
        <Icon size={16} className={iconClass} />
        <span className="text-xs font-bold uppercase tracking-wider text-text-muted">{title}</span>
      </div>

      <div className="p-4 space-y-4 flex-1">
        {loading ? (
          <div className="space-y-3 animate-pulse">
            <div className="h-4 w-2/3 bg-bg-subtle rounded" />
            <div className="h-3 w-full bg-bg-subtle rounded" />
            <div className="h-8 w-32 bg-bg-subtle rounded" />
          </div>
        ) : generating ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 font-semibold text-text-base">
                <Spinner size={16} />
                Generando {download.comments ? download.comments.replace(/^Documentos (JSON|PDF) del mes /, '') : 'archivo'}
              </span>
              <span className="text-xs text-text-muted tabular-nums">{total > 0 ? `${percent}%` : ''}</span>
            </div>
            <div className="h-2 w-full bg-bg-subtle rounded-full overflow-hidden">
              <div
                className={`h-full bg-primary rounded-full transition-all duration-500 ${total === 0 ? 'animate-pulse w-1/3' : ''}`}
                style={total > 0 ? { width: `${percent}%` } : undefined}
              />
            </div>
            <p className="text-xs text-text-muted">
              {total > 0 ? `${processed} de ${total} documentos` : 'Preparando los documentos...'}
            </p>
          </div>
        ) : ready ? (
          <a
            href={`${apiUrl}zip/download/${download.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-lg border border-success/30 bg-success/5 px-3 py-3 hover:bg-success/10 transition-colors group"
          >
            <div className="shrink-0 w-10 h-10 rounded-lg bg-success/15 flex items-center justify-center">
              <LuDownload size={18} className="text-success" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-text-base leading-snug truncate capitalize">
                {download.comments}
              </p>
              <p className="text-xs text-text-muted mt-0.5">
                {[download.total ? `${download.total} documentos` : null, formatSize(download.size)].filter(Boolean).join(' · ') || 'Listo para descargar'}
              </p>
            </div>
            <span className="text-xs font-semibold text-success group-hover:underline">Descargar</span>
          </a>
        ) : (
          <>
            {stuck && (
              <div className="flex items-start gap-2 rounded-lg border border-warning/30 bg-warning/5 px-3 py-2 text-xs text-warning">
                <LuTriangleAlert size={14} className="shrink-0 mt-0.5" />
                <span>La generación anterior no terminó. Puede iniciarla de nuevo.</span>
              </div>
            )}
            <p className="text-xs text-text-muted">{description}</p>
          </>
        )}

        {!loading && (
          <div className="flex flex-col gap-2">
            <MonthDropdown
              label={generating ? "Generando..." : ready ? `Generar otro ${type.toUpperCase()}` : `Generar ${type.toUpperCase()}`}
              disabled={creating || generating}
              onSelect={(value) => onGenerate(type, value)}
              buttonRef={triggerRef}
            />
            {ready && (
              <p className="text-xs text-warning">El archivo {type.toUpperCase()} activo será reemplazado por el nuevo al generarse.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Page() {
  const { history: downloads, progress, loading, handleGenerateDocuments } = useDownloadsLogic('downloads');
  const loadingDownload = (loading.downloads ?? false) && !downloads;
  const creating = loading.creating ?? false;
  const API_URL = process.env.NEXT_PUBLIC_URL_API;

  // El registro mas reciente de cada tipo; uno en proceso sin tipo (version anterior) se toma como JSON
  const latest = (type: 'json' | 'pdf') => {
    const rows = (downloads ?? []).filter((d: any) => (d.mimetype ?? 'json') === type && (d.status == 1 || d.status == 2));
    return rows.sort((a: any, b: any) => String(b.updated_at).localeCompare(String(a.updated_at)))[0] ?? null;
  };
  const jsonDownload = latest('json');
  const pdfDownload = latest('pdf');

  return (
    <div className="pb-4 md:pb-10">
      <ViewTitle text="Descarga de JSON y PDF" />
      <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <ExportCard
          type="json"
          title="Documentos JSON"
          description="Genera el archivo ZIP con los documentos electrónicos del período, en el formato requerido por el Ministerio de Hacienda."
          Icon={LuFileJson}
          iconClass="text-primary/70"
          download={jsonDownload}
          progress={jsonDownload ? progress[jsonDownload.id] : undefined}
          creating={creating}
          loading={loadingDownload}
          apiUrl={API_URL}
          onGenerate={handleGenerateDocuments}
        />
        <ExportCard
          type="pdf"
          title="Documentos PDF"
          description="Genera la representación visual en PDF de los documentos electrónicos ya procesados del período."
          Icon={TbPdf}
          iconClass="text-danger/70"
          download={pdfDownload}
          progress={pdfDownload ? progress[pdfDownload.id] : undefined}
          creating={creating}
          loading={loadingDownload}
          apiUrl={API_URL}
          onGenerate={handleGenerateDocuments}
        />
      </div>
      <p className="px-4 text-xs text-text-muted">
        Los archivos se entregan en formato ZIP. La generación puede tardar varios minutos: puede salir de esta pantalla y volver, el avance se conserva.
      </p>
    </div>
  );
}

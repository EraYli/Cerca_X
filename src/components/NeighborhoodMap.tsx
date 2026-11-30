import { getResourceMapPosition } from "../data/initialResources";
import { CATEGORIES, Resource } from "../types";
import { getCategoryIconName, Icon } from "./Icon";
import { FutureBadge } from "./ui";

export const SIMULATED_GPS_MESSAGE =
  "Simulación de geolocalización: la integración GPS en tiempo real se habilitará en la versión 2 con servidor.";

interface NeighborhoodMapProps {
  resources: Resource[];
  selectedId: number | null;
  onSelect: (resource: Resource) => void;
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onCenterGps: () => void;
  query: string;
  onQueryChange: (value: string) => void;
  large?: boolean;
}

export function NeighborhoodMap({
  resources,
  selectedId,
  onSelect,
  zoom,
  onZoomIn,
  onZoomOut,
  onCenterGps,
  query,
  onQueryChange,
  large = false,
}: NeighborhoodMapProps) {
  return (
    <div className="relative flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-amber-500/8 px-3 py-2">
        <FutureBadge label="Mejora futura (v2)" />
      </div>

      <div
        className={`relative isolate overflow-hidden bg-[#eef0e8] ${
          large ? "h-[560px] sm:h-[640px]" : "h-[420px] xl:h-[440px]"
        }`}
      >
        <div
          className="absolute inset-0 transition-transform duration-300"
          style={{ transform: `scale(${zoom})` }}
        >
          <svg
            viewBox="0 0 600 800"
            preserveAspectRatio="xMidYMid slice"
            className="absolute h-full w-full"
            role="img"
            aria-label="Mapa ilustrativo de Cunduacán con recursos cercanos; ubicaciones aproximadas"
          >
            <defs>
              <pattern
                id="blocks"
                width="110"
                height="92"
                patternTransform="rotate(-17)"
                patternUnits="userSpaceOnUse"
              >
                <rect width="110" height="92" fill="#edece6" />
                <rect x="9" y="9" width="90" height="72" rx="4" fill="#e4e6df" stroke="#dedfd7" />
                <path d="M0 0h110M0 0v92" stroke="white" strokeWidth="10" />
              </pattern>
            </defs>
            <rect width="600" height="800" fill="url(#blocks)" />
            <path
              d="M485-50C350 150 600 260 470 460S500 650 390 850"
              stroke="#badde0"
              strokeWidth="47"
              fill="none"
            />
            <path
              d="M485-50C350 150 600 260 470 460S500 650 390 850"
              stroke="#d4eceb"
              strokeWidth="31"
              fill="none"
            />
            <path d="m-50 540 700-220 M125-40l180 880" stroke="#d5d3c7" strokeWidth="24" />
            <path d="m-50 540 700-220 M125-40l180 880" stroke="#fffdf5" strokeWidth="18" />
            <path d="m-40 175 670 330 M-10 690l660-150" stroke="white" strokeWidth="13" />
            <rect
              x="280"
              y="175"
              width="92"
              height="100"
              rx="15"
              fill="#cbdcbd"
              transform="rotate(-17 280 175)"
            />
            <rect
              x="310"
              y="560"
              width="105"
              height="90"
              rx="12"
              fill="#cbdcbd"
              transform="rotate(-17 310 560)"
            />
            <circle
              cx="280"
              cy="390"
              r="148"
              fill="#10b981"
              fillOpacity=".09"
              stroke="#10b981"
              strokeOpacity=".4"
              strokeDasharray="6 6"
            />
            <g fill="#516358" fontSize="12" fontFamily="Inter,sans-serif">
              <text x="275" y="212">
                Parque Central
              </text>
              <text x="293" y="227">
                de Cunduacán
              </text>
              <text x="317" y="600">
                DACyTI · UJAT
              </text>
              <text x="40" y="365" transform="rotate(-17 40 365)">
                Av. Pedro Méndez
              </text>
              <text x="93" y="147">
                COLONIA CENTRO
              </text>
              <text x="52" y="650">
                ESMERALDA
              </text>
              <text x="365" y="721">
                COLONIA SUR
              </text>
              <text x="380" y="390" transform="rotate(-17 380 390)">
                Calle Mariano Escobedo
              </text>
            </g>
          </svg>

          <div
            aria-hidden="true"
            className="absolute left-[47%] top-[49%] flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-blue-500/15"
          >
            <span className="h-4 w-4 rounded-full border-[3px] border-white bg-blue-600 shadow-lg" />
          </div>

          {resources.map((r, index) => {
            const pos = getResourceMapPosition(r, index);
            const isSelected = selectedId === r.id;
            const pinBg =
              r.category === CATEGORIES[2]
                ? "bg-amber-600"
                : r.category === CATEGORIES[3]
                  ? "bg-indigo-600"
                  : "bg-teal-700";

            const pillLabel =
              r.mode === "Préstamo gratuito"
                ? "Gratis"
                : r.category === CATEGORIES[2]
                  ? "Espacio"
                  : r.category === CATEGORIES[3]
                    ? "Asesoría"
                    : r.mode;

            return (
              <button
                key={r.id}
                type="button"
                onClick={() => onSelect(r)}
                aria-label={`Ver ${r.title}, a ${r.distance} metros`}
                style={{ left: `${pos[0]}%`, top: `${pos[1]}%` }}
                className={`absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center transition-transform ${
                  isSelected ? "z-20 scale-105" : "z-10 hover:scale-105"
                }`}
              >
                <span
                  className={`flex h-11 w-11 rotate-[-45deg] items-center justify-center rounded-[16px_16px_16px_4px] border-[3px] border-white shadow-lg ${pinBg} ${
                    isSelected ? "ring-4 ring-teal-700/35" : ""
                  }`}
                >
                  <Icon name={getCategoryIconName(r.category)} className="rotate-45 text-white" />
                </span>
                <span className="mt-2 whitespace-nowrap rounded-md bg-white px-2 py-1 text-xs font-semibold text-slate-800 shadow">
                  {pillLabel} · {r.distance} m
                </span>
              </button>
            );
          })}
        </div>

        <div className="absolute left-3 right-20 top-3 z-30 flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-slate-700 shadow-sm">
          <Icon name="search" className="h-4 w-4 text-slate-500" />
          <input
            aria-label="Buscar recurso en el mapa"
            placeholder="Busca algo cerca de ti..."
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            className="min-h-11 w-full min-w-0 bg-transparent text-sm text-slate-900 placeholder:text-slate-500 outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange("")}
              aria-label="Limpiar búsqueda"
              className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
            >
              <Icon name="cross" className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="absolute right-3 top-3 z-30 flex flex-col rounded-lg border border-slate-200 bg-white text-slate-700 shadow-md">
          <button
            type="button"
            aria-label="Acercar mapa"
            className="h-11 w-11 border-b border-slate-200 text-xl font-semibold hover:bg-slate-50"
            onClick={onZoomIn}
          >
            +
          </button>
          <button
            type="button"
            aria-label="Alejar mapa"
            className="h-11 w-11 text-xl font-semibold hover:bg-slate-50"
            onClick={onZoomOut}
          >
            −
          </button>
        </div>

        <button
          type="button"
          aria-label="Centrar en mi ubicación (simulación)"
          title="Usar mi ubicación actual (simulación v2)"
          onClick={onCenterGps}
          className="absolute bottom-14 right-3 z-30 flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-teal-800 shadow-md hover:bg-slate-50"
        >
          <Icon name="gps" />
        </button>

        <span className="absolute bottom-2 left-3 z-30 rounded bg-white/95 px-2 py-1 text-xs font-medium text-slate-700 shadow-sm">
          Mapa ilustrativo · Ubicación aproximada
        </span>
      </div>
    </div>
  );
}

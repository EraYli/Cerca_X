import { useState } from "react";
import { PlanTier } from "../types";
import { Icon } from "./Icon";
import { CONTROL_CLASS, PRIMARY_CLASS } from "./ui";

interface PlansViewProps {
  currentPlan: PlanTier;
  onChangePlan: (plan: PlanTier) => void;
  onGoPublish: () => void;
  onGoProfile: () => void;
}

const FREE_BENEFITS = [
  "Registro gratuito para vecinos y estudiantes",
  "Publica herramientas, espacios y conocimientos sin costo",
  "Explora recursos cercanos por colonia y radio en el mapa",
  "Contacto directo por WhatsApp y seguimiento de acuerdos",
];

const PLUS_BENEFITS = [
  "Publicaciones destacadas al inicio de Explorar para mayor visibilidad",
  "Verificación de identidad avanzada con insignia en tu perfil",
  "Soporte prioritario para vecinos frecuentes y negocios locales",
  "Estadísticas y analíticas de vistas, contactos y acuerdos",
];

export function PlansView({
  currentPlan,
  onChangePlan,
  onGoPublish,
  onGoProfile,
}: PlansViewProps) {
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");
  const isPlus = currentPlan === "plus";

  return (
    <section className="mx-auto max-w-4xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold tracking-[1.5px] text-[var(--accent)]">
            PLANES CERCAX
          </p>
          <h1 className="text-[28px] font-bold">Elige el plan ideal para ti</h1>
          <p className="mt-2 max-w-xl text-sm text-[var(--muted)]">
            Registrarse y publicar siempre es gratis. Si compartes con frecuencia o tienes un
            pequeño negocio local, CercaX Plus te da mayor visibilidad y herramientas avanzadas.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Frecuencia de facturación"
          className="flex rounded-xl border border-[var(--border)] bg-[var(--card)] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={billing === "monthly"}
            onClick={() => setBilling("monthly")}
            className={`min-h-10 rounded-lg px-4 text-xs font-semibold transition-colors ${
              billing === "monthly" ? "bg-teal-700 text-white shadow-sm" : "text-[var(--muted)]"
            }`}
          >
            Mensual
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={billing === "annual"}
            onClick={() => setBilling("annual")}
            className={`flex min-h-10 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold transition-colors ${
              billing === "annual" ? "bg-teal-700 text-white shadow-sm" : "text-[var(--muted)]"
            }`}
          >
            <span>Anual</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                billing === "annual"
                  ? "bg-white/20 text-white"
                  : "bg-emerald-500/15 text-[var(--accent)]"
              }`}
            >
              -17%
            </span>
          </button>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {/* Plan Comunidad (Gratis) */}
        <article
          className={`flex flex-col rounded-2xl border bg-[var(--card)] p-6 shadow-[0_3px_12px_#142f2508] ${
            !isPlus ? "border-teal-600/50 ring-1 ring-teal-600/20" : "border-[var(--border)]"
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold">Plan Comunidad</h2>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Todo lo esencial para compartir en tu colonia.
              </p>
            </div>
            {!isPlus && (
              <span className="rounded-full bg-teal-600/12 px-2.5 py-1 text-xs font-semibold text-[var(--accent)]">
                Plan actual
              </span>
            )}
          </div>

          <div className="my-5 flex items-baseline gap-1">
            <span className="text-4xl font-extrabold tracking-tight">$0</span>
            <span className="text-sm text-[var(--muted)]">MXN / siempre</span>
          </div>

          <ul className="mb-6 flex-1 space-y-3 text-sm">
            {FREE_BENEFITS.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-600/12 text-[var(--accent)]">
                  <Icon name="check" className="h-3.5 w-3.5" />
                </span>
                <span className="text-[var(--muted)]">{item}</span>
              </li>
            ))}
          </ul>

          {isPlus ? (
            <button
              type="button"
              onClick={() => onChangePlan("free")}
              className={`${CONTROL_CLASS} w-full font-semibold hover:bg-teal-500/8`}
            >
              Cambiar a Plan Comunidad
            </button>
          ) : (
            <button
              type="button"
              onClick={onGoPublish}
              className={`${CONTROL_CLASS} w-full font-semibold text-[var(--accent)] hover:bg-teal-500/8`}
            >
              Publicar gratis ahora
            </button>
          )}
        </article>

        {/* Plan CercaX Plus (Premium opcional) */}
        <article
          className={`relative flex flex-col rounded-2xl border bg-[var(--card)] p-6 shadow-md ${
            isPlus
              ? "border-teal-600 ring-2 ring-teal-600/25"
              : "border-amber-500/40 ring-1 ring-amber-500/15"
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold">CercaX Plus</h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--future-text)]">
                  <Icon name="sparkles" className="h-3 w-3" />
                  Recomendado
                </span>
              </div>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Ideal para vecinos habituales y pequeños negocios locales.
              </p>
            </div>
            {isPlus && (
              <span className="rounded-full bg-teal-700 px-2.5 py-1 text-xs font-semibold text-white">
                Activo (Demo)
              </span>
            )}
          </div>

          <div className="my-5 flex items-baseline gap-1.5">
            <span className="text-4xl font-extrabold tracking-tight">
              {billing === "monthly" ? "$49" : "$490"}
            </span>
            <span className="text-sm text-[var(--muted)]">
              MXN / {billing === "monthly" ? "mes" : "año"}
            </span>
            {billing === "annual" && (
              <span className="ml-1 text-xs font-semibold text-[var(--accent)]">
                (2 meses gratis)
              </span>
            )}
          </div>

          <ul className="mb-6 flex-1 space-y-3 text-sm">
            {PLUS_BENEFITS.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-[var(--future-text)]">
                  <Icon name="sparkles" className="h-3.5 w-3.5" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {isPlus ? (
            <div className="space-y-2">
              <button type="button" onClick={onGoProfile} className={`${PRIMARY_CLASS} w-full`}>
                Ver mis analíticas en Mi Perfil
              </button>
              <button
                type="button"
                onClick={() => onChangePlan("free")}
                className="min-h-10 w-full rounded-lg text-xs font-semibold text-[var(--muted)] hover:underline"
              >
                Desactivar demo CercaX Plus
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onChangePlan("plus")}
              className={`${PRIMARY_CLASS} flex w-full items-center justify-center gap-2`}
            >
              <Icon name="sparkles" className="h-4 w-4" />
              <span>Probar CercaX Plus (Demo sin cobro)</span>
            </button>
          )}

          <p className="mt-3 text-center text-[11px] text-[var(--muted)]">
            Modo demostración MVP: no se realiza ningún cargo real.
          </p>
        </article>
      </div>
    </section>
  );
}

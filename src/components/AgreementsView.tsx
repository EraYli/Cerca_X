import { isOwnResource } from "../data/initialResources";
import { Agreement, AgreementStatus, Resource, UserProfile } from "../types";
import { Icon } from "./Icon";
import { CONTROL_CLASS, FutureBadge, PRIMARY_CLASS } from "./ui";

export type AgreementTab = "activos" | "completados" | "rechazados";

interface AgreementsViewProps {
  agreements: Agreement[];
  currentUser: UserProfile;
  activeTab: AgreementTab;
  onTabChange: (tab: AgreementTab) => void;
  onChat: (resource: Resource) => void;
  onOpenRating: (agreementId: number) => void;
  onMarkCompleted: (agreementId: number) => void;
  onOpenCancel: (agreementId: number) => void;
  onAcceptAgreement: (agreementId: number) => void;
  onOpenReject: (agreementId: number) => void;
  onExplore: () => void;
}

const STATUS_LABELS: Record<AgreementStatus, { label: string; className: string }> = {
  pendiente: {
    label: "Pendiente",
    className: "bg-amber-500/15 text-[var(--future-text)]",
  },
  aceptado: {
    label: "Aceptado",
    className: "bg-emerald-500/15 text-[var(--accent)]",
  },
  rechazado: {
    label: "Rechazado",
    className: "bg-red-500/15 text-red-700 dark:text-red-300",
  },
  cancelado: {
    label: "Cancelado",
    className: "bg-red-500/15 text-red-700 dark:text-red-300",
  },
};

export function AgreementsView({
  agreements,
  currentUser,
  activeTab,
  onTabChange,
  onChat,
  onOpenRating,
  onMarkCompleted,
  onOpenCancel,
  onAcceptAgreement,
  onOpenReject,
  onExplore,
}: AgreementsViewProps) {
  const activeList = agreements.filter((a) => !a.done && a.status !== "rechazado");
  const completedList = agreements.filter((a) => a.done && a.status !== "rechazado");
  const rejectedList = agreements.filter((a) => a.status === "rechazado");
  const visible =
    activeTab === "activos"
      ? activeList
      : activeTab === "completados"
        ? completedList
        : rejectedList;

  return (
    <section className="mx-auto max-w-3xl">
      <h1 className="text-[28px] font-bold">Mis Acuerdos</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">Los buenos tratos empiezan entre vecinos.</p>

      <div role="tablist" aria-label="Estado de los acuerdos" className="my-6 flex flex-wrap gap-2">
        {(
          [
            { key: "activos", label: "Activos", count: activeList.length },
            { key: "completados", label: "Completados", count: completedList.length },
            { key: "rechazados", label: "Rechazados", count: rejectedList.length },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.key}
            onClick={() => onTabChange(tab.key)}
            className={`${CONTROL_CLASS} font-semibold ${
              activeTab === tab.key ? "border-teal-700 bg-teal-700 text-white" : ""
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {visible.map((a) => {
          const isIncoming = isOwnResource(a.resource, currentUser);
          const status = a.status ?? "pendiente";
          const statusBadge = STATUS_LABELS[status];

          return (
            <article
              key={a.id}
              className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold">{a.resource.title}</h2>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {isIncoming
                      ? `Solicitud recibida de ${a.requesterName || "un vecino"}`
                      : `Con ${a.resource.owner} · a ${a.resource.distance} m · ${a.resource.colony}`}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold ${statusBadge.className}`}
                  >
                    {statusBadge.label}
                  </span>
                  <span className="rounded-md bg-teal-600/10 px-2.5 py-1 text-xs font-semibold text-[var(--accent)]">
                    {a.done ? "Finalizado" : "En curso"}
                  </span>
                </div>
              </div>

              <p className="my-3 text-sm">{a.meeting}</p>
              <p className="text-xs text-[var(--muted)]">
                {a.mode} · Registrado el {a.date}
              </p>
              <p className="mt-2 text-xs text-[var(--muted)]">
                La conversación de seguimiento continúa directamente en WhatsApp.
              </p>

              {isIncoming && status === "pendiente" && (
                <div className="mt-4 flex flex-wrap gap-2 rounded-lg border border-teal-600/20 bg-teal-600/5 p-3">
                  <button
                    type="button"
                    onClick={() => onAcceptAgreement(a.id)}
                    className={`${PRIMARY_CLASS} flex-1 sm:flex-none`}
                  >
                    Aceptar acuerdo
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenReject(a.id)}
                    className={`${CONTROL_CLASS} flex-1 font-semibold text-red-600 hover:bg-red-500/10 dark:text-red-400 sm:flex-none`}
                  >
                    Rechazar
                  </button>
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-3">
                {status === "rechazado" ? (
                  <div className="w-full rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-xs text-red-700 dark:text-red-300">
                    <span className="font-semibold">Motivo del rechazo: </span>
                    {a.cancelReason || "Sin motivo especificado"}
                  </div>
                ) : !a.done ? (
                  <>
                    {!isIncoming && (
                      <button
                        type="button"
                        onClick={() => onChat(a.resource)}
                        className={`${CONTROL_CLASS} flex items-center gap-2 font-semibold text-[var(--accent)] hover:bg-teal-500/5`}
                      >
                        <Icon name="chat" />
                        <span>Abrir chat en WhatsApp</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onMarkCompleted(a.id)}
                      className={`${CONTROL_CLASS} font-medium hover:bg-teal-500/5`}
                    >
                      Marcar completado
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenCancel(a.id)}
                      className="ml-auto flex min-h-12 items-center gap-1.5 rounded-lg border border-red-500/30 px-3 text-xs font-semibold text-red-600 hover:bg-red-500/10 dark:text-red-400"
                    >
                      <Icon name="cross" className="h-4 w-4" />
                      <span>Cancelar servicio</span>
                    </button>
                  </>
                ) : status === "cancelado" ? (
                  <div className="w-full rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-xs text-red-700 dark:text-red-300">
                    <span className="font-semibold">Motivo de cancelación: </span>
                    {a.cancelReason || "Sin motivo especificado"}
                  </div>
                ) : (
                  (() => {
                    const receivedRating = isIncoming ? a.rating : a.ownerRating;
                    const givenRating = isIncoming ? a.ownerRating : a.rating;
                    return (
                      <>
                        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs">
                          <span className="text-[var(--muted)]">
                            {isIncoming
                              ? "Calificación que te puso el cliente: "
                              : "Calificación que te puso el dueño: "}
                          </span>
                          <span className="font-semibold text-amber-500">
                            {receivedRating ? `★ ${receivedRating}/5` : "Aún sin calificar"}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {givenRating ? (
                            <div className="rounded-lg border border-teal-600/25 bg-teal-600/8 px-3 py-2 text-xs font-semibold text-[var(--accent)]">
                              ★ Tu calificación: {givenRating}/5
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onOpenRating(a.id)}
                              className={PRIMARY_CLASS}
                            >
                              {isIncoming ? "★ Calificar al cliente" : "★ Calificar al dueño"}
                            </button>
                          )}
                          <FutureBadge label="Mejora futura (v2)" />
                        </div>
                      </>
                    );
                  })()
                )}
              </div>
            </article>
          );
        })}

        {visible.length === 0 && (
          <div className="rounded-xl border border-dashed border-[var(--border)] p-10 text-center">
            <Icon name="check" className="mx-auto mb-4 h-10 w-10 text-[var(--accent)]" />
            <h2 className="font-semibold">Aquí empiezan los buenos acuerdos</h2>
            <p className="my-3 text-sm text-[var(--muted)]">
              No tienes acuerdos {activeTab}. Encuentra un recurso y conecta con tu comunidad.
            </p>
            <button type="button" className={PRIMARY_CLASS} onClick={onExplore}>
              Explorar recursos
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

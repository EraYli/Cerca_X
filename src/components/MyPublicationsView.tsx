import { Resource } from "../types";
import { getCategoryIconName, Icon } from "./Icon";
import { Photo, PRIMARY_CLASS } from "./ui";

interface MyPublicationsViewProps {
  resources: Resource[];
  isPlus: boolean;
  isResourceFeatured: (resource: Resource) => boolean;
  onToggleFeatured: (resourceId: number) => void;
  onViewDetail: (resource: Resource) => void;
  onDelete: (resourceId: number) => void;
  onGoPublish: () => void;
}

export function MyPublicationsView({
  resources,
  isPlus,
  isResourceFeatured,
  onToggleFeatured,
  onViewDetail,
  onDelete,
  onGoPublish,
}: MyPublicationsViewProps) {
  return (
    <section className="mx-auto max-w-4xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-semibold tracking-[1.5px] text-[var(--accent)]">
            GESTIONA LO QUE COMPARTES
          </p>
          <h1 className="text-[28px] font-bold">Mis Publicaciones</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Aquí aparecen los recursos que has compartido con tu comunidad. No puedes registrar
            acuerdos sobre tus propias publicaciones.
          </p>
        </div>

        <button type="button" onClick={onGoPublish} className={PRIMARY_CLASS}>
          + Publicar recurso
        </button>
      </div>

      {resources.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2">
          {resources.map((r) => {
            const featured = isResourceFeatured(r);
            return (
              <article
                key={r.id}
                className="flex flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-[0_3px_12px_#142f2508]"
              >
                <button
                  type="button"
                  onClick={() => onViewDetail(r)}
                  className="relative block w-full text-left"
                >
                  <Photo resource={r} className="aspect-[1.75] w-full" />
                  <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-md bg-[var(--card)] px-2 py-1 text-xs font-medium text-[var(--text)] shadow-sm">
                    <Icon
                      name={getCategoryIconName(r.category)}
                      className="h-3.5 w-3.5 text-[var(--accent)]"
                    />
                    <span>{r.category}</span>
                  </span>
                  <div className="absolute right-3 top-3 flex flex-col items-end gap-1.5">
                    <span className="rounded-md bg-teal-700 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
                      Tu publicación
                    </span>
                    {featured && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-500 px-2 py-0.5 text-[11px] font-bold text-slate-950 shadow-sm">
                        <Icon name="sparkles" className="h-3 w-3" />
                        <span>Destacado</span>
                      </span>
                    )}
                  </div>
                </button>

                <div className="flex flex-1 flex-col p-4">
                  <button
                    type="button"
                    onClick={() => onViewDetail(r)}
                    className="text-left text-base font-semibold leading-snug hover:text-[var(--accent)]"
                  >
                    {r.title}
                  </button>
                  <p className="mt-2 flex-1 whitespace-pre-line text-sm leading-relaxed text-[var(--muted)]">
                    {r.description}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3 text-xs text-[var(--muted)]">
                    <span>
                      {r.colony} · {r.mode}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onToggleFeatured(r.id)}
                        className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 font-semibold transition-colors ${featured
                            ? "bg-amber-500/15 text-[var(--future-text)] hover:bg-amber-500/25"
                            : "text-[var(--accent)] hover:bg-teal-500/10"
                          }`}
                      >
                        <Icon name="sparkles" className="h-4 w-4" />
                        <span>
                          {featured ? "Quitar destacado" : isPlus ? "Destacar" : "Destacar (Plus)"}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(r.id)}
                        aria-label={`Eliminar publicación ${r.title}`}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 font-semibold text-red-600 hover:bg-red-500/10 dark:text-red-400"
                      >
                        <Icon name="trash" className="h-4 w-4" />
                        <span>Eliminar</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--card)] p-10 text-center">
          <Icon name="folder" className="mx-auto mb-4 h-10 w-10 text-[var(--accent)]" />
          <h2 className="font-semibold">Aún no has publicado recursos</h2>
          <p className="my-3 text-sm text-[var(--muted)]">
            Cuando compartas una herramienta, espacio o asesoría, aparecerá aquí para que puedas
            consultarlo o eliminarlo cuando ya no esté disponible.
          </p>
          <button type="button" onClick={onGoPublish} className={PRIMARY_CLASS}>
            Publicar mi primer recurso
          </button>
        </div>
      )}
    </section>
  );
}

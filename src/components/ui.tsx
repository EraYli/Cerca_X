import React, { useEffect, useRef, useState } from "react";
import { Resource } from "../types";
import { getCategoryIconName, Icon } from "./Icon";

export const CONTROL_CLASS =
  "min-h-12 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-sm text-[var(--text)] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-teal-600";

export const PRIMARY_CLASS =
  "min-h-12 rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:ring-2 focus-visible:ring-teal-500";

export function FutureBadge({
  label = "Mejora futura (v2)",
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--future-text)] ${className}`}
    >
      <Icon name="sparkles" className="h-3 w-3 shrink-0" />
      <span>{label}</span>
    </span>
  );
}

export function Photo({ resource, className = "" }: { resource: Resource; className?: string }) {
  const [error, setError] = useState(false);

  useEffect(() => {
    setError(false);
  }, [resource.id, resource.image]);

  if (!resource.image || error) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-1 bg-teal-600/10 text-[var(--accent)] ${className}`}
      >
        <Icon name={getCategoryIconName(resource.category)} className="h-10 w-10" />
      </div>
    );
  }

  const src =
    resource.image.startsWith("data:") ||
    resource.image.startsWith("http://") ||
    resource.image.startsWith("https://")
      ? resource.image
      : `https://images.unsplash.com/${resource.image}?auto=format&fit=crop&w=700&q=85`;

  return (
    <img
      src={src}
      alt={resource.title}
      onError={() => setError(true)}
      className={`object-cover ${className}`}
    />
  );
}

export function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const el = ref.current;
    if (!el) return;

    const getFocusable = () =>
      Array.from(
        el.querySelectorAll<HTMLElement>(
          'button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]',
        ),
      );
    getFocusable()[0]?.focus();

    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        return;
      }
      if (e.key === "Tab") {
        const list = getFocusable();
        if (list.length === 0) return;
        const first = list[0];
        const last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handler);
    return () => {
      document.removeEventListener("keydown", handler);
      prev?.focus();
    };
  }, [close]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 p-0 backdrop-blur-sm md:items-center md:p-6"
      onClick={close}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-2xl border border-[var(--border)] bg-[var(--card)] p-6 text-[var(--text)] shadow-2xl md:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 id="dialog-title" className="text-[22px] font-bold leading-tight">
            {title}
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label="Cerrar"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full hover:bg-teal-500/10"
          >
            <Icon name="cross" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

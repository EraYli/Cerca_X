import React, { useState } from "react";
import { COLONIES, PUBLISH_CATEGORIES, RESOURCE_MODES } from "../types";
import { validateResourceDescription, validateResourceTitle } from "../utils/validators";
import { getCategoryIconName, Icon } from "./Icon";
import { SIMULATED_GPS_MESSAGE } from "./NeighborhoodMap";
import { CONTROL_CLASS, FutureBadge, PRIMARY_CLASS } from "./ui";

export interface PublishDraft {
  title: string;
  category: string;
  colony: string;
  description: string;
  mode: string;
  photoFile: File | null;
  photoDataUrl: string;
  featured: boolean;
}

interface PublishViewProps {
  cloudMode: boolean;
  isPlus: boolean;
  onPublish: (draft: PublishDraft) => Promise<void> | void;
  onOpenPlans: () => void;
  onNotify: (message: string) => void;
}

interface PublishErrors {
  title?: string;
  description?: string;
  photo?: string;
}

const MAX_DESCRIPTION_LENGTH = 1000;

export function PublishView({
  cloudMode,
  isPlus,
  onPublish,
  onOpenPlans,
  onNotify,
}: PublishViewProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>(PUBLISH_CATEGORIES[0]);
  const [colony, setColony] = useState<string>(COLONIES[0]);
  const [description, setDescription] = useState("");
  const [mode, setMode] = useState<string>(RESOURCE_MODES[0]);
  const [photo, setPhoto] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [pin, setPin] = useState(false);
  const [approxRadiusOnly, setApproxRadiusOnly] = useState(true);
  const [featured, setFeatured] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<PublishErrors>({});

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({
        ...prev,
        photo: "Selecciona un archivo de imagen válido (JPG, PNG o WebP).",
      }));
      return;
    }
    if (file.size > 2_000_000) {
      setErrors((prev) => ({
        ...prev,
        photo: "La imagen debe pesar menos de 2 MB.",
      }));
      onNotify("Elige una foto menor a 2 MB.");
      return;
    }

    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setPhoto(String(reader.result));
      setErrors((prev) => ({ ...prev, photo: undefined }));
      onNotify("Imagen lista. Se subirá al publicar.");
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const titleValidation = validateResourceTitle(title);
    const descriptionValidation = validateResourceDescription(description);
    const nextErrors: PublishErrors = {};

    if (!titleValidation.valid) {
      nextErrors.title = titleValidation.error;
    }
    if (!descriptionValidation.valid) {
      nextErrors.description = descriptionValidation.error;
    }
    if (!photo) {
      nextErrors.photo = "Agrega una fotografía del recurso para poder publicarlo.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      await onPublish({
        title: title.trim().replace(/\s+/g, " "),
        category,
        colony,
        description: description.trim(),
        mode,
        photoFile,
        photoDataUrl: photo,
        featured: isPlus && featured,
      });

      setTitle("");
      setCategory(PUBLISH_CATEGORIES[0]);
      setColony(COLONIES[0]);
      setDescription("");
      setMode(RESOURCE_MODES[0]);
      setPhoto("");
      setPhotoFile(null);
      setPin(false);
      setApproxRadiusOnly(true);
      setFeatured(false);
      setErrors({});
    } catch (err) {
      const msg = err instanceof Error ? err.message : "No se pudo publicar el recurso.";
      onNotify(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-2xl">
      <p className="mb-2 text-sm font-semibold text-[var(--accent)]">
        DALE VIDA A LO QUE COMPARTES
      </p>
      <h1 className="text-[28px] font-bold">Publicar recurso</h1>
      <p className="mb-6 mt-2 text-sm text-[var(--muted)]">
        Un minuto de tu tiempo puede hacer el día de un vecino.
      </p>

      <form
        noValidate
        onSubmit={handleSubmit}
        className="space-y-6 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 md:p-7"
      >
        <div>
          <label htmlFor="publish-title" className="block text-sm font-semibold">
            ¿Qué recurso deseas compartir?
          </label>
          <input
            id="publish-title"
            name="title"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
            }}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "publish-title-error" : undefined}
            placeholder="Ej. Multímetro digital Fluke"
            className={`${CONTROL_CLASS} mt-2 w-full ${
              errors.title ? "border-red-600 focus-visible:ring-red-600" : ""
            }`}
          />
          {errors.title && (
            <p
              id="publish-title-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
            >
              {errors.title}
            </p>
          )}
        </div>

        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Categoría</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {PUBLISH_CATEGORIES.map((c) => (
              <button
                type="button"
                key={c}
                aria-pressed={category === c}
                onClick={() => setCategory(c)}
                className={`flex min-h-20 flex-col items-center justify-center gap-2 rounded-lg border px-2 text-center text-sm font-medium transition-colors ${
                  category === c
                    ? "border-teal-600 bg-teal-600/10 text-[var(--accent)]"
                    : "border-[var(--border)] text-[var(--muted)] hover:bg-teal-500/5"
                }`}
              >
                <Icon name={getCategoryIconName(c)} />
                <span>{c}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="publish-colony" className="block text-sm font-semibold">
            Ubicación en el mapa y colonia
          </label>
          <select
            id="publish-colony"
            name="colony"
            value={colony}
            onChange={(e) => setColony(e.target.value)}
            className={`${CONTROL_CLASS} mt-2 w-full`}
          >
            {COLONIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold">Punto aproximado</span>
            <FutureBadge label="Mejora futura (v2)" />
          </div>

          <button
            type="button"
            onClick={() => {
              setPin(!pin);
              onNotify(SIMULATED_GPS_MESSAGE);
            }}
            className="relative flex h-36 w-full items-center justify-center overflow-hidden rounded-lg border border-teal-700/15 bg-[#e4ede4] text-teal-900"
          >
            <span className="absolute inset-0 bg-[repeating-linear-gradient(30deg,transparent,transparent_30px,#fff_31px,#fff_38px)]" />
            <span className="relative flex flex-col items-center gap-2 px-3 text-center text-sm font-medium">
              <Icon name="pin" className="h-9 w-9" />
              {pin
                ? `Punto aproximado marcado en ${colony}`
                : "Toca para colocar tu punto aproximado (simulado)"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPin(true);
              onNotify(SIMULATED_GPS_MESSAGE);
            }}
            className="flex min-h-12 items-center gap-2 text-sm font-semibold text-[var(--accent)] hover:underline"
          >
            <Icon name="gps" />
            <span>Usar mi ubicación actual</span>
          </button>

          <label className="flex min-h-10 cursor-pointer items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={approxRadiusOnly}
              onChange={(e) => setApproxRadiusOnly(e.target.checked)}
              className="h-5 w-5 accent-teal-700"
            />
            <span>Mostrar solo radio aproximado</span>
          </label>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="publish-description" className="block text-sm font-semibold">
              Descripción detallada y condiciones del recurso
            </label>
            <span className="text-xs text-[var(--muted)]">
              {description.length}/{MAX_DESCRIPTION_LENGTH}
            </span>
          </div>
          <textarea
            id="publish-description"
            name="description"
            rows={5}
            maxLength={MAX_DESCRIPTION_LENGTH}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (errors.description) {
                setErrors((prev) => ({ ...prev, description: undefined }));
              }
            }}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? "publish-desc-error" : undefined}
            className={`${CONTROL_CLASS} mt-2 min-h-32 w-full resize-y py-3 leading-relaxed ${
              errors.description ? "border-red-600 focus-visible:ring-red-600" : ""
            }`}
            placeholder="Describe detalladamente el estado del recurso, accesorios incluidos, días y horarios disponibles, depósito o cuidados requeridos y punto sugerido de entrega."
          />
          {errors.description && (
            <p
              id="publish-desc-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
            >
              {errors.description}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="publish-mode" className="block text-sm font-semibold">
            Modalidad
          </label>
          <select
            id="publish-mode"
            name="mode"
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            className={`${CONTROL_CLASS} mt-2 w-full`}
          >
            {RESOURCE_MODES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold">
              Fotografía del recurso <span className="text-red-600 dark:text-red-400">*</span>
            </span>
          </div>

          <label
            className={`flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-4 text-center text-sm text-[var(--muted)] hover:border-teal-600/50 ${
              errors.photo ? "border-red-600" : "border-[var(--border)]"
            }`}
          >
            <Icon name="plus" />
            <span>
              {photo ? "Foto agregada · Cambiar foto" : "Subir fotografía obligatoria del recurso"}
            </span>
            <input
              type="file"
              accept="image/*"
              className="max-w-full px-3 text-xs"
              onChange={handlePhotoChange}
            />
          </label>

          {errors.photo && (
            <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
              {errors.photo}
            </p>
          )}

          {photo && (
            <div className="flex items-center gap-3 rounded-lg border border-[var(--border)] p-2">
              <img
                src={photo}
                alt="Vista previa del recurso"
                className="h-14 w-20 rounded-md object-cover"
              />
              <span className="flex-1 text-xs text-[var(--muted)]">Vista previa de la imagen</span>
              <button
                type="button"
                onClick={() => {
                  setPhoto("");
                  setPhotoFile(null);
                }}
                className="min-h-10 rounded-lg px-3 text-xs font-semibold text-red-600 hover:bg-red-500/10 dark:text-red-400"
              >
                Quitar
              </button>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-amber-500/30 bg-amber-500/[.06] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Icon name="sparkles" className="h-4 w-4 text-[var(--future-text)]" />
              <span className="text-sm font-semibold">Destacar publicación</span>
            </div>
            <FutureBadge label={isPlus ? "CercaX Plus activo" : "CercaX Plus"} />
          </div>

          {isPlus ? (
            <label className="mt-3 flex min-h-10 cursor-pointer items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="h-5 w-5 accent-teal-700"
              />
              <span>Mostrar primero en Explorar con insignia Destacado</span>
            </label>
          ) : (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)]">
              <span>
                Aparece en los primeros lugares de Explorar para recibir más contactos de vecinos.
              </span>
              <button
                type="button"
                onClick={onOpenPlans}
                className="font-semibold text-[var(--accent)] hover:underline"
              >
                Ver CercaX Plus →
              </button>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className={`${PRIMARY_CLASS} w-full disabled:opacity-60`}
        >
          {submitting ? "Publicando recurso..." : "Publicar recurso"}
        </button>

        <p className="text-center text-xs text-[var(--muted)]">
          Publicar en CercaX es 100 % gratis y visible para toda la comunidad.
        </p>
      </form>
    </section>
  );
}

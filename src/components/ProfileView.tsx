import React, { useState } from "react";
import { PlanTier, UserProfile } from "../types";
import { ALL_NEIGHBOR_BADGES, UserBadgeSummary } from "../utils/badges";
import { validateEmail, validatePersonName, validatePhoneDigits } from "../utils/validators";
import { getUserInitials } from "../data/initialResources";
import { Icon } from "./Icon";
import { CONTROL_CLASS, PRIMARY_CLASS } from "./ui";

interface ProfileViewProps {
  user: UserProfile;
  plan: PlanTier;
  badgeSummary: UserBadgeSummary;
  onOpenPlans: () => void;
  onSave: (user: UserProfile) => Promise<void> | void;
  onLogout: () => Promise<void> | void;
  onNotify: (message: string) => void;
  myResourcesCount: number;
  myFeaturedCount: number;
  myAgreementsCount: number;
}

export function ProfileView({
  user,
  plan,
  badgeSummary,
  onOpenPlans,
  onSave,
  onLogout,
  onNotify,
  myResourcesCount,
  myFeaturedCount,
  myAgreementsCount,
}: ProfileViewProps) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    phone?: string;
    form?: string;
  }>({});

  const initials = getUserInitials(user.name);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const cleanName = name.trim().replace(/\s+/g, " ");
    const cleanEmail = email.trim();
    const digits = phone.replace(/\D/g, "");
    const nextErrors: { name?: string; email?: string; phone?: string } = {};

    const nameCheck = validatePersonName(cleanName);
    if (!nameCheck.valid) nextErrors.name = nameCheck.error;

    const emailCheck = validateEmail(cleanEmail);
    if (!emailCheck.valid) nextErrors.email = emailCheck.error;

    const phoneCheck = validatePhoneDigits(digits);
    if (!phoneCheck.valid) nextErrors.phone = phoneCheck.error;

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      await onSave({
        id: user.id,
        name: cleanName,
        email: cleanEmail,
        phone: digits,
        registered: true,
      });
      setEditing(false);
      onNotify("Perfil actualizado correctamente.");
    } catch (err) {
      setErrors({
        form: err instanceof Error ? err.message : "No se pudo actualizar el perfil.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const cancelEdit = () => {
    setEditing(false);
    setName(user.name);
    setEmail(user.email);
    setPhone(user.phone);
    setErrors({});
  };

  return (
    <section className="mx-auto max-w-2xl">
      <p className="mb-2 text-sm font-semibold text-[var(--accent)]">TU INFORMACIÓN</p>
      <h1 className="text-[28px] font-bold">Mi Perfil</h1>
      <p className="mb-6 mt-2 text-sm text-[var(--muted)]">
        Administra tu información personal y tu cuenta.
      </p>

      <div className="space-y-5">
        {/* Avatar y datos principales */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 md:p-7">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-teal-100 bg-[#dceee7] text-xl font-bold text-teal-900 dark:border-teal-900/50">
              {initials}
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold">{user.name}</h2>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {badgeSummary.activeBadges.map((badge) => (
                  <span
                    key={badge.id}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badge.badgeClass}`}
                  >
                    <Icon name={badge.icon} className="h-3 w-3" />
                    <span>{badge.label}</span>
                  </span>
                ))}
              </div>
              <p className="mt-2 text-sm text-[var(--muted)]">{user.email}</p>
              {user.phone && <p className="mt-0.5 text-sm text-[var(--muted)]">+52 {user.phone}</p>}
            </div>
            {!editing && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border)] px-4 text-sm font-semibold hover:bg-teal-500/8"
              >
                <Icon name="tool" className="h-4 w-4" />
                <span>Editar</span>
              </button>
            )}
          </div>
        </div>

        {/* Estadísticas */}
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 text-center">
            <p className="text-3xl font-bold text-[var(--accent)]">{myResourcesCount}</p>
            <p className="mt-1 text-sm text-[var(--muted)]">Recursos publicados</p>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 text-center">
            <p className="text-3xl font-bold text-[var(--accent)]">{myAgreementsCount}</p>
            <p className="mt-1 text-sm text-[var(--muted)]">Acuerdos registrados</p>
          </div>
        </div>

        {/* Tu Plan */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold">
                  {plan === "plus" ? "CercaX Plus (Demo MVP)" : "Plan Comunidad (Gratis)"}
                </h3>
              </div>
              <p className="mt-1 text-xs text-[var(--muted)]">
                {plan === "plus"
                  ? "Tienes activas las publicaciones destacadas, verificación avanzada y analíticas."
                  : "Publica gratis o prueba CercaX Plus para destacar tus recursos y ver analíticas."}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenPlans}
              className={`${plan === "plus" ? CONTROL_CLASS : PRIMARY_CLASS} whitespace-nowrap font-semibold`}
            >
              {plan === "plus" ? "Administrar plan" : "Ver planes"}
            </button>
          </div>
        </div>

        {/* Insignias vecinales */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold">Tus insignias vecinales</h3>
              <p className="mt-0.5 text-xs text-[var(--muted)]">
                Gana insignias gratis por tu reputación o desbloquea verificación avanzada con
                CercaX Plus.
              </p>
            </div>
            {badgeSummary.averageRating !== null && (
              <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-[var(--future-text)]">
                ★ {badgeSummary.averageRating}/5
              </span>
            )}
          </div>

          <div className="space-y-2.5">
            {ALL_NEIGHBOR_BADGES.map((badge) => {
              const unlocked = badgeSummary.unlockedIds.has(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 ${
                    unlocked
                      ? "border-teal-600/25 bg-teal-600/[.05]"
                      : "border-[var(--border)] bg-[var(--bg)] opacity-75"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.badgeClass}`}
                      >
                        <Icon name={badge.icon} className="h-3 w-3" />
                        <span>{badge.label}</span>
                      </span>
                      <span className="text-[11px] font-medium text-[var(--muted)]">
                        {badge.tier === "free" ? "Gratis · Reputación" : "Incluida en CercaX Plus"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--muted)]">{badge.requirement}</p>
                  </div>

                  {unlocked ? (
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                      Activa
                    </span>
                  ) : badge.tier === "plus" ? (
                    <button
                      type="button"
                      onClick={onOpenPlans}
                      className="text-xs font-semibold text-[var(--accent)] hover:underline"
                    >
                      Ver Plus →
                    </button>
                  ) : (
                    <span className="text-[11px] font-medium text-[var(--muted)]">Pendiente</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Analíticas avanzadas (CercaX Plus) */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-base font-semibold">
              <Icon name="sparkles" className="h-4 w-4 text-[var(--future-text)]" />
              <span>Analíticas de tus publicaciones</span>
            </h3>
            <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--future-text)]">
              CercaX Plus
            </span>
          </div>

          {plan === "plus" ? (
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 text-center">
                <p className="text-xl font-bold text-[var(--accent)]">
                  {myResourcesCount * 24 + myFeaturedCount * 38}
                </p>
                <p className="mt-0.5 text-xs text-[var(--muted)]">Vistas locales</p>
              </div>
              <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 text-center">
                <p className="text-xl font-bold text-[var(--accent)]">
                  {myResourcesCount * 4 + myAgreementsCount * 2}
                </p>
                <p className="mt-0.5 text-xs text-[var(--muted)]">Clics WhatsApp</p>
              </div>
              <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 text-center">
                <p className="text-xl font-bold text-[var(--future-text)]">{myFeaturedCount}</p>
                <p className="mt-0.5 text-xs text-[var(--muted)]">Destacados</p>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed border-[var(--border)] bg-[var(--bg)] p-4">
              <p className="text-xs leading-relaxed text-[var(--muted)]">
                Conoce cuántas personas ven tus recursos, hacen clic en tu WhatsApp y concretan
                acuerdos contigo.
              </p>
              <button
                type="button"
                onClick={onOpenPlans}
                className="text-xs font-semibold text-[var(--accent)] hover:underline"
              >
                Probar CercaX Plus →
              </button>
            </div>
          )}
        </div>

        {/* Formulario de edición */}
        {editing && (
          <form
            noValidate
            onSubmit={handleSubmit}
            className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 md:p-7"
          >
            <h3 className="text-base font-semibold">Editar información</h3>

            {errors.form && (
              <p
                role="alert"
                className="rounded-lg bg-red-500/10 px-4 py-3 text-xs font-medium text-red-700 dark:text-red-300"
              >
                {errors.form}
              </p>
            )}

            <div>
              <label htmlFor="profile-name" className="block text-sm font-semibold">
                Nombre completo
              </label>
              <input
                id="profile-name"
                name="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                aria-invalid={Boolean(errors.name)}
                className={`${CONTROL_CLASS} mt-2 w-full ${
                  errors.name ? "border-red-600 focus-visible:ring-red-600" : ""
                }`}
              />
              {errors.name && (
                <p
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                >
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="profile-email" className="block text-sm font-semibold">
                Correo electrónico
              </label>
              <input
                id="profile-email"
                name="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                aria-invalid={Boolean(errors.email)}
                className={`${CONTROL_CLASS} mt-2 w-full ${
                  errors.email ? "border-red-600 focus-visible:ring-red-600" : ""
                }`}
              />
              {errors.email && (
                <p
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                >
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="profile-phone" className="block text-sm font-semibold">
                Número de WhatsApp (10 dígitos)
              </label>
              <div className="mt-2 flex items-center gap-2">
                <span
                  className={`${CONTROL_CLASS} flex items-center font-medium text-[var(--muted)]`}
                >
                  +52
                </span>
                <input
                  id="profile-phone"
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => {
                    const onlyDigits = e.target.value.replace(/\D/g, "").slice(0, 10);
                    setPhone(onlyDigits);
                    if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                  }}
                  aria-invalid={Boolean(errors.phone)}
                  className={`${CONTROL_CLASS} min-w-0 flex-1 ${
                    errors.phone ? "border-red-600 focus-visible:ring-red-600" : ""
                  }`}
                />
              </div>
              {errors.phone && (
                <p
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                >
                  {errors.phone}
                </p>
              )}
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={cancelEdit}
                className={`${CONTROL_CLASS} flex-1 font-semibold`}
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={submitting}
                className={`${PRIMARY_CLASS} flex-1 disabled:opacity-60`}
              >
                {submitting ? "Guardando..." : "Guardar cambios"}
              </button>
            </div>
          </form>
        )}

        {/* Cerrar sesión */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
          <h3 className="mb-3 text-base font-semibold">Sesión</h3>
          <button
            type="button"
            onClick={() => void onLogout()}
            className={`${CONTROL_CLASS} w-full font-semibold text-red-600 hover:bg-red-500/10 dark:text-red-400`}
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    </section>
  );
}

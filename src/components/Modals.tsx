import React, { useState } from "react";
import { getSuggestedMeetingPoint } from "../data/initialResources";
import { Resource, StoredAccount, UserProfile } from "../types";
import { NeighborBadge } from "../utils/badges";
import { validateEmail, validatePersonName, validatePhoneDigits } from "../utils/validators";
import { Icon } from "./Icon";
import { CONTROL_CLASS, FutureBadge, Modal, Photo, PRIMARY_CLASS } from "./ui";

interface AuthGateProps {
  cloudMode: boolean;
  accounts: StoredAccount[];
  dark: boolean;
  onToggleDark: () => void;
  onLogin: (email: string, password: string) => Promise<void>;
  onCreateAccount: (input: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<string | void>;
}

interface AuthErrors {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
  form?: string;
}

export function AuthGate({
  cloudMode,
  accounts,
  dark,
  onToggleDark,
  onLogin,
  onCreateAccount,
}: AuthGateProps) {
  const [authTab, setAuthTab] = useState<"login" | "register">(() =>
    cloudMode || accounts.length > 0 ? "login" : "register",
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [infoMessage, setInfoMessage] = useState("");
  const [errors, setErrors] = useState<AuthErrors>({});

  const switchTab = (nextTab: "login" | "register") => {
    setAuthTab(nextTab);
    setErrors({});
    setInfoMessage("");
    setPassword("");
    setConfirmPassword("");
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const cleanEmail = email.trim().toLowerCase();
    const nextErrors: AuthErrors = {};

    const emailCheck = validateEmail(cleanEmail);
    if (!emailCheck.valid) {
      nextErrors.email = emailCheck.error;
    }
    if (!password) {
      nextErrors.password = "Escribe tu contraseña.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setInfoMessage("");
    try {
      await onLogin(cleanEmail, password);
    } catch (err) {
      setErrors({
        form: err instanceof Error ? err.message : "No se pudo iniciar sesión.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const cleanName = name.trim().replace(/\s+/g, " ");
    const cleanEmail = email.trim();
    const digits = phone.replace(/\D/g, "");
    const nextErrors: AuthErrors = {};

    const nameCheck = validatePersonName(cleanName);
    if (!nameCheck.valid) {
      nextErrors.name = nameCheck.error;
    }

    const emailCheck = validateEmail(cleanEmail);
    if (!emailCheck.valid) {
      nextErrors.email = emailCheck.error;
    } else if (
      !cloudMode &&
      accounts.some((acc) => acc.email.trim().toLowerCase() === cleanEmail.toLowerCase())
    ) {
      nextErrors.email = "Ya existe una cuenta registrada con este correo.";
    }

    const phoneCheck = validatePhoneDigits(digits);
    if (!phoneCheck.valid) {
      nextErrors.phone = phoneCheck.error;
    }

    if (password.length < 6) {
      nextErrors.password = "La contraseña debe tener al menos 6 caracteres.";
    }
    if (confirmPassword !== password) {
      nextErrors.confirmPassword = "Las contraseñas no coinciden.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});
    setInfoMessage("");
    try {
      const notice = await onCreateAccount({
        name: cleanName,
        email: cleanEmail,
        phone: digits,
        password,
      });
      if (notice) {
        setAuthTab("login");
        setPassword("");
        setConfirmPassword("");
        setInfoMessage(notice);
      }
    } catch (err) {
      setErrors({
        form: err instanceof Error ? err.message : "No se pudo crear la cuenta.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] font-sans text-[var(--text)]">
      <header className="border-b border-[var(--border)] bg-[var(--card)]">
        <div className="mx-auto flex h-20 max-w-[1200px] items-center justify-between px-5">
          <div className="flex items-center gap-2 text-[28px] font-extrabold tracking-[-1.4px]">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-white">
              <Icon name="pin" className="h-7 w-7" />
            </span>
            <span>
              Cerca<span className="text-[var(--accent)]">X</span>
            </span>
            <span className="ml-2 hidden border-l border-[var(--border)] pl-4 text-xs font-medium tracking-normal text-[var(--muted)] sm:block">
              Tu comunidad, más cerca.
            </span>
          </div>

          <button
            type="button"
            aria-label={dark ? "Activar modo claro" : "Activar modo oscuro"}
            aria-pressed={dark}
            onClick={onToggleDark}
            className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border)] hover:bg-teal-500/8"
          >
            <Icon name={dark ? "sun" : "moon"} />
          </button>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-8">
        <section className="w-full max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-xl sm:p-8">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-600/10 px-3 py-1 text-xs font-semibold text-[var(--accent)]">
              <span className="h-2 w-2 rounded-full bg-teal-600" />
              Cunduacán, Tabasco · UJAT
            </div>
          </div>

          <h1 className="text-[26px] font-bold tracking-tight sm:text-[28px]">
            {authTab === "login" ? "Inicia sesión en CercaX" : "Crea tu cuenta en CercaX"}
          </h1>
          <p className="mb-5 mt-2 text-sm leading-relaxed text-[var(--muted)]">
            Comparte herramientas, espacios y conocimientos con vecinos y estudiantes cerca de ti.
          </p>

          <div
            role="tablist"
            aria-label="Acceso a CercaX"
            className="mb-6 grid grid-cols-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={authTab === "login"}
              onClick={() => switchTab("login")}
              className={`min-h-11 rounded-lg text-sm font-semibold transition-colors ${
                authTab === "login"
                  ? "bg-teal-700 text-white shadow-sm"
                  : "text-[var(--muted)] hover:text-[var(--text)]"
              }`}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={authTab === "register"}
              onClick={() => switchTab("register")}
              className={`min-h-11 rounded-lg text-sm font-semibold transition-colors ${
                authTab === "register"
                  ? "bg-teal-700 text-white shadow-sm"
                  : "text-[var(--muted)] hover:text-[var(--text)]"
              }`}
            >
              Crear cuenta
            </button>
          </div>

          {infoMessage && (
            <div
              role="status"
              className="mb-4 rounded-lg border border-teal-600/30 bg-teal-600/10 px-4 py-3 text-xs font-medium text-[var(--accent)]"
            >
              {infoMessage}
            </div>
          )}

          {errors.form && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-700 dark:text-red-300"
            >
              {errors.form}
            </div>
          )}

          {authTab === "login" ? (
            <form noValidate className="space-y-4" onSubmit={handleLoginSubmit}>
              <div>
                <label htmlFor="login-email" className="block text-sm font-semibold">
                  Correo electrónico
                </label>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email || errors.form) {
                      setErrors((prev) => ({ ...prev, email: undefined, form: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(errors.email)}
                  placeholder="tu.correo@ejemplo.com"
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
                <label htmlFor="login-password" className="block text-sm font-semibold">
                  Contraseña
                </label>
                <div className="relative mt-2">
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password || errors.form) {
                        setErrors((prev) => ({ ...prev, password: undefined, form: undefined }));
                      }
                    }}
                    aria-invalid={Boolean(errors.password)}
                    placeholder="Tu contraseña"
                    className={`${CONTROL_CLASS} w-full pr-12 ${
                      errors.password ? "border-red-600 focus-visible:ring-red-600" : ""
                    }`}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--muted)] hover:bg-teal-500/10"
                  >
                    <Icon name={showPassword ? "eyeOff" : "eye"} />
                  </button>
                </div>
                {errors.password && (
                  <p
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                  >
                    {errors.password}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={`${PRIMARY_CLASS} mt-2 w-full disabled:opacity-60`}
              >
                {submitting ? "Verificando..." : "Iniciar sesión"}
              </button>

              <p className="text-center text-xs text-[var(--muted)]">
                ¿Aún no tienes cuenta?{" "}
                <button
                  type="button"
                  onClick={() => switchTab("register")}
                  className="font-semibold text-[var(--accent)] hover:underline"
                >
                  Crear cuenta nueva
                </button>
              </p>
            </form>
          ) : (
            <form noValidate className="space-y-4" onSubmit={handleRegisterSubmit}>
              <div>
                <label htmlFor="register-name" className="block text-sm font-semibold">
                  Nombre completo
                </label>
                <input
                  id="register-name"
                  name="name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  aria-invalid={Boolean(errors.name)}
                  placeholder="Ej. Sofía Morales"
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
                <label htmlFor="register-email" className="block text-sm font-semibold">
                  Correo electrónico
                </label>
                <input
                  id="register-email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  aria-invalid={Boolean(errors.email)}
                  placeholder="tu.correo@ejemplo.com"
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
                <label htmlFor="register-phone" className="block text-sm font-semibold">
                  Número de WhatsApp (10 dígitos)
                </label>
                <div className="mt-2 flex items-center gap-2">
                  <span
                    className={`${CONTROL_CLASS} flex items-center font-medium text-[var(--muted)]`}
                  >
                    +52
                  </span>
                  <input
                    id="register-phone"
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
                    placeholder="9141234567"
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

              <div>
                <label htmlFor="register-password" className="block text-sm font-semibold">
                  Contraseña (mínimo 6 caracteres)
                </label>
                <div className="relative mt-2">
                  <input
                    id="register-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                    }}
                    aria-invalid={Boolean(errors.password)}
                    placeholder="Mínimo 6 caracteres"
                    className={`${CONTROL_CLASS} w-full pr-12 ${
                      errors.password ? "border-red-600 focus-visible:ring-red-600" : ""
                    }`}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--muted)] hover:bg-teal-500/10"
                  >
                    <Icon name={showPassword ? "eyeOff" : "eye"} />
                  </button>
                </div>
                {errors.password && (
                  <p
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                  >
                    {errors.password}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="register-confirm-password" className="block text-sm font-semibold">
                  Confirmar contraseña
                </label>
                <input
                  id="register-confirm-password"
                  name="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (errors.confirmPassword) {
                      setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(errors.confirmPassword)}
                  placeholder="Repite tu contraseña"
                  className={`${CONTROL_CLASS} mt-2 w-full ${
                    errors.confirmPassword ? "border-red-600 focus-visible:ring-red-600" : ""
                  }`}
                />
                {errors.confirmPassword && (
                  <p
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                  >
                    {errors.confirmPassword}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={`${PRIMARY_CLASS} mt-2 w-full disabled:opacity-60`}
              >
                {submitting ? "Creando cuenta..." : "Crear cuenta y entrar"}
              </button>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}

interface SignupModalProps {
  cloudMode: boolean;
  user: UserProfile;
  onSave: (user: UserProfile) => Promise<void> | void;
  onLogout: () => Promise<void> | void;
  onClose: () => void;
}

export function SignupModal({ cloudMode, user, onSave, onLogout, onClose }: SignupModalProps) {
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
    } catch (err) {
      setErrors({
        form: err instanceof Error ? err.message : "No se pudo actualizar el perfil.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal title="Tu perfil en CercaX" close={onClose}>
      <p className="mb-6 text-sm leading-relaxed text-[var(--muted)]">
        Administra tu perfil o cierra sesión para cambiar de cuenta.
      </p>
      <form noValidate className="space-y-4" onSubmit={handleSubmit}>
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
            <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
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
            <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="profile-phone" className="block text-sm font-semibold">
            Número de WhatsApp (10 dígitos)
          </label>
          <div className="mt-2 flex items-center gap-2">
            <span className={`${CONTROL_CLASS} flex items-center font-medium text-[var(--muted)]`}>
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
            <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
              {errors.phone}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className={`${PRIMARY_CLASS} mt-2 w-full disabled:opacity-60`}
        >
          {submitting ? "Guardando..." : "Actualizar perfil"}
        </button>

        <button
          type="button"
          onClick={() => void onLogout()}
          className={`${CONTROL_CLASS} w-full font-semibold text-red-600 hover:bg-red-500/10 dark:text-red-400`}
        >
          Cerrar sesión
        </button>
      </form>
    </Modal>
  );
}

interface AgreementModalProps {
  resource: Resource;
  initialMode: string;
  onSave: (mode: string, meeting: string) => void;
  onClose: () => void;
}

export function AgreementModal({ resource, initialMode, onSave, onClose }: AgreementModalProps) {
  const [meeting, setMeeting] = useState("");
  const [meetingError, setMeetingError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanMeeting = meeting.trim();
    if (!cleanMeeting) {
      setMeetingError("Indica el punto de encuentro y la fecha.");
      return;
    }
    onSave(initialMode, cleanMeeting);
  };

  return (
    <Modal title="Registrar acuerdo vecinal" close={onClose}>
      <div className="mb-5 rounded-lg bg-teal-600/10 p-4">
        <p className="text-sm font-semibold">{resource.title}</p>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Con {resource.owner} · {resource.colony}
        </p>
      </div>

      <form noValidate onSubmit={handleSubmit}>
        <div className="mb-5">
          <p className="mb-2 text-sm font-semibold">Modalidad del intercambio</p>
          <div className="flex min-h-16 items-center gap-3 rounded-lg border border-teal-600 bg-teal-600/8 p-4 text-sm">
            <span className="font-medium">{initialMode}</span>
            <span className="ml-auto text-xs text-[var(--muted)]">Definida por el publicador</span>
          </div>
        </div>

        <div>
          <label htmlFor="agreement-meeting" className="block text-sm font-semibold">
            Punto de encuentro y fecha
          </label>
          <input
            id="agreement-meeting"
            name="meeting"
            value={meeting}
            onChange={(e) => {
              setMeeting(e.target.value);
              if (meetingError) setMeetingError("");
            }}
            aria-invalid={Boolean(meetingError)}
            aria-describedby={meetingError ? "agreement-meeting-error" : undefined}
            placeholder="Hoy 4:00 PM en Parque Central"
            className={`${CONTROL_CLASS} mt-2 w-full ${
              meetingError ? "border-red-600 focus-visible:ring-red-600" : ""
            }`}
          />
          {meetingError && (
            <p
              id="agreement-meeting-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
            >
              {meetingError}
            </p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-xs">
          <span className="text-[var(--muted)]">Tarifa de servicio CercaX</span>
          <span className="font-semibold text-[var(--accent)]">$0 MXN (fase MVP)</span>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[var(--muted)]">
          Elige un lugar público. En fase MVP no procesamos pagos en línea ni cobramos comisión;
          acuerda los detalles directamente y continúa en WhatsApp.
        </p>

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className={`${CONTROL_CLASS} flex-1 font-semibold`}
          >
            Cancelar
          </button>
          <button type="submit" className={`${PRIMARY_CLASS} flex-1`}>
            Guardar acuerdo
          </button>
        </div>
      </form>
    </Modal>
  );
}

interface DetailModalProps {
  resource: Resource;
  isOwn: boolean;
  ownerBadges: NeighborBadge[];
  onChat: (resource: Resource) => void;
  onRegister: (resource: Resource) => void;
  onDeleteOwn: (resourceId: number) => void;
  onClose: () => void;
}

export function DetailModal({
  resource,
  isOwn,
  ownerBadges,
  onChat,
  onRegister,
  onDeleteOwn,
  onClose,
}: DetailModalProps) {
  return (
    <Modal title="Detalle del recurso" close={onClose}>
      <Photo resource={resource} className="mb-4 aspect-video w-full rounded-xl" />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[var(--accent)]">
          {resource.category} · {resource.mode}
        </span>
        {isOwn && (
          <span className="rounded-md bg-teal-700 px-2.5 py-1 text-xs font-semibold text-white">
            Tu publicación
          </span>
        )}
      </div>
      <h3 className="my-3 text-[22px] font-bold">{resource.title}</h3>
      <p className="whitespace-pre-line text-sm leading-relaxed text-[var(--muted)]">
        {resource.description}
      </p>

      <div className="my-5 rounded-lg border border-[var(--border)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold">
            {resource.owner} <span className="text-[var(--accent)]">· ★ {resource.rating}</span>
          </p>
          <span className="text-xs text-[var(--muted)]">
            a {resource.distance} m · {resource.colony}
          </span>
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {ownerBadges.map((badge) => (
            <span
              key={badge.id}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badge.badgeClass}`}
            >
              <Icon name={badge.icon} className="h-3 w-3" />
              <span>{badge.label}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold">Ubicación aproximada y punto de encuentro</h3>
        <FutureBadge label="Mejora futura (v2)" />
      </div>

      <div className="relative mb-3 flex h-40 items-center justify-center overflow-hidden rounded-xl border border-teal-700/15 bg-[#e8eee5]">
        <div className="absolute h-36 w-36 rounded-full border-2 border-dashed border-teal-600/40 bg-teal-600/10" />
        <div className="z-10 text-center text-teal-900">
          <Icon name="pin" className="mx-auto mb-2 h-8 w-8" />
          <p className="text-sm font-medium">{resource.colony} · Radio 200 m</p>
        </div>
      </div>

      <p className="mb-5 rounded-lg bg-teal-600/8 p-3 text-sm font-medium text-[var(--accent)]">
        Punto sugerido: {getSuggestedMeetingPoint(resource.colony)}
      </p>

      {isOwn ? (
        <div className="space-y-3">
          <p className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 text-xs text-[var(--muted)]">
            Este recurso fue publicado por ti, por eso no puedes contactarte ni registrar un acuerdo
            contigo mismo.
          </p>
          <button
            type="button"
            onClick={() => onDeleteOwn(resource.id)}
            className={`${CONTROL_CLASS} flex w-full items-center justify-center gap-2 font-semibold text-red-600 hover:bg-red-500/10 dark:text-red-400`}
          >
            <Icon name="trash" className="h-4 w-4" />
            <span>Eliminar mi publicación</span>
          </button>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => onChat(resource)}
              className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-[#25D366] px-3 text-sm font-semibold text-[#073c24] transition-colors hover:bg-green-400"
            >
              <Icon name="chat" />
              <span>Contactar por WhatsApp</span>
            </button>
            <button
              type="button"
              onClick={() => onRegister(resource)}
              className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg border border-teal-600 bg-teal-600/8 px-3 text-sm font-semibold text-[var(--accent)] hover:bg-teal-600/15"
            >
              <Icon name="check" />
              <span>Registrar acuerdo</span>
            </button>
          </div>

          <p className="mt-2 text-center text-xs text-[var(--muted)]">
            La conversación continúa directamente en WhatsApp.
          </p>
        </>
      )}
    </Modal>
  );
}

interface RatingModalProps {
  onRate: (stars: number) => void;
  onClose: () => void;
}

export function RatingModal({ onRate, onClose }: RatingModalProps) {
  return (
    <Modal title="¿Cómo fue tu experiencia?" close={onClose}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-[var(--muted)]">
          Al calificar, tu acuerdo se marcará como finalizado.
        </p>
        <FutureBadge label="Mejora futura (v2)" />
      </div>

      <div className="flex justify-center gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`Calificar con ${n} estrellas`}
            onClick={() => onRate(n)}
            className="flex h-14 w-14 flex-col items-center justify-center rounded-lg border border-[var(--border)] text-xl text-amber-500 transition-colors hover:bg-amber-500/15"
          >
            <span>★</span>
            <span className="text-xs font-semibold text-[var(--text)]">{n}</span>
          </button>
        ))}
      </div>
    </Modal>
  );
}

interface CancelAgreementModalProps {
  title?: string;
  description?: string;
  label?: string;
  placeholder?: string;
  confirmLabel?: string;
  onConfirm: (reason: string) => void;
  onClose: () => void;
}

export function CancelAgreementModal({
  title = "Cancelar servicio",
  description = "Indica el motivo por el cual se cancela este acuerdo. Quedará registrado en el historial.",
  label = "Motivo de cancelación",
  placeholder = "Ej. Ya no necesito el recurso / No pudimos coincidir en el horario",
  confirmLabel = "Confirmar cancelación",
  onConfirm,
  onClose,
}: CancelAgreementModalProps) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = reason.trim();
    if (clean.length < 5) {
      setError("Escribe el motivo (mínimo 5 caracteres).");
      return;
    }
    onConfirm(clean);
  };

  return (
    <Modal title={title} close={onClose}>
      <p className="mb-4 text-sm text-[var(--muted)]">{description}</p>
      <form noValidate onSubmit={handleSubmit}>
        <label htmlFor="cancel-reason" className="block text-sm font-semibold">
          {label}
        </label>
        <textarea
          id="cancel-reason"
          rows={3}
          maxLength={300}
          value={reason}
          onChange={(e) => {
            setReason(e.target.value);
            if (error) setError("");
          }}
          placeholder={placeholder}
          className={`${CONTROL_CLASS} mt-2 min-h-24 w-full resize-y py-2.5 ${
            error ? "border-red-600 focus-visible:ring-red-600" : ""
          }`}
        />
        {error && (
          <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className={`${CONTROL_CLASS} flex-1 font-semibold`}
          >
            Volver
          </button>
          <button
            type="submit"
            className="min-h-12 flex-1 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-700"
          >
            {confirmLabel}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function CommunityModal({
  onOpenSignup,
  onOpenPlans,
  onClose,
}: {
  onOpenSignup: () => void;
  onOpenPlans: () => void;
  onClose: () => void;
}) {
  return (
    <Modal title="Tu comunidad, más cerca." close={onClose}>
      <p className="text-sm leading-7 text-[var(--muted)]">
        CercaX conecta a vecinos y estudiantes de Cunduacán (UJAT y colonias cercanas) para
        compartir herramientas, espacios y conocimientos. Acuerda siempre en un lugar público y
        confirma las condiciones por WhatsApp.
      </p>
      <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
        <strong>MVP 100 % operativo:</strong> registro, filtros, publicación, contacto por WhatsApp
        y seguimiento de acuerdos funcionan completamente. Funciones como GPS en tiempo real y
        reputación verificada están señaladas como mejoras futuras (v2).
      </p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <button type="button" onClick={onOpenPlans} className={`${PRIMARY_CLASS} flex-1`}>
          Ver planes CercaX Plus
        </button>
        <button
          type="button"
          onClick={onOpenSignup}
          className={`${CONTROL_CLASS} flex-1 font-semibold`}
        >
          Ver mi perfil
        </button>
      </div>
    </Modal>
  );
}

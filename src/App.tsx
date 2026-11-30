import { useEffect, useState } from "react";
import { AgreementsView, AgreementTab } from "./components/AgreementsView";
import { getCategoryIconName, Icon } from "./components/Icon";
import {
  AgreementModal,
  AuthGate,
  CancelAgreementModal,
  CommunityModal,
  DetailModal,
  RatingModal,
  SignupModal,
} from "./components/Modals";
import { NeighborhoodMap, SIMULATED_GPS_MESSAGE } from "./components/NeighborhoodMap";
import { MyPublicationsView } from "./components/MyPublicationsView";
import { PlansView } from "./components/PlansView";
import { ProfileView } from "./components/ProfileView";
import { PublishDraft, PublishView } from "./components/PublishView";
import { CONTROL_CLASS, Photo, PRIMARY_CLASS } from "./components/ui";
import {
  buildWhatsAppUrl,
  DEFAULT_USER,
  getDefaultDistanceForColony,
  getFirstName,
  getUserInitials,
  isOwnResource,
  loadStoredAccounts,
  loadStoredAgreements,
  loadStoredFeaturedIds,
  loadStoredPlan,
  loadStoredResources,
  loadStoredTheme,
  loadStoredUser,
  normalizeAgreementMode,
} from "./data/initialResources";
import { isSupabaseConfigured, supabase } from "./lib/supabase";
import {
  cloudCreateAgreement,
  cloudCreateResource,
  cloudDeleteAgreement,
  cloudDeleteResource,
  cloudFetchAgreements,
  cloudFetchResources,
  cloudGetCurrentUser,
  cloudSignIn,
  cloudSignOut,
  cloudSignUp,
  cloudUpdateAgreement,
  cloudUpdateProfile,
  cloudUpdateResource,
  cloudUpdateUserResourcesPlan,
  mapAuthUserToProfile,
} from "./services/cercaxApi";
import {
  Agreement,
  AppView,
  CATEGORIES,
  COLONIES,
  ModalType,
  PlanTier,
  Resource,
  STORAGE_KEYS,
  StoredAccount,
  UserProfile,
} from "./types";
import { getResourceOwnerBadges, getUserBadgeSummary } from "./utils/badges";

const NAV_ITEMS: { view: AppView; label: string; mobileLabel: string; icon: string }[] = [
  { view: "Explorar", label: "Explorar", mobileLabel: "Explorar", icon: "grid" },
  { view: "Mapa", label: "Mapa", mobileLabel: "Mapa", icon: "map" },
  { view: "Publicar", label: "Publicar recurso", mobileLabel: "Publicar", icon: "plus" },
  {
    view: "Mis Publicaciones",
    label: "Mis Publicaciones",
    mobileLabel: "Publicados",
    icon: "folder",
  },
  { view: "Mis Acuerdos", label: "Mis Acuerdos", mobileLabel: "Acuerdos", icon: "check" },
  { view: "Perfil", label: "Mi Perfil", mobileLabel: "Perfil", icon: "user" },
];

const DESKTOP_NAV_ITEMS: { view: AppView; label: string; icon: string }[] = [
  ...NAV_ITEMS.slice(0, 5),
  { view: "Planes", label: "Planes Plus", icon: "sparkles" },
  NAV_ITEMS[5],
];

export function App() {
  const [dark, setDark] = useState<boolean>(loadStoredTheme);
  const [view, setView] = useState<AppView>("Explorar");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [colony, setColony] = useState<string>("");
  const [query, setQuery] = useState<string>("");
  const [radius, setRadius] = useState<string>("2");
  const [mapZoom, setMapZoom] = useState<number>(1);

  const [accounts, setAccounts] = useState<StoredAccount[]>(() =>
    isSupabaseConfigured ? [] : loadStoredAccounts(),
  );
  const [user, setUser] = useState<UserProfile>(() =>
    isSupabaseConfigured ? DEFAULT_USER : loadStoredUser(),
  );
  const [resources, setResources] = useState<Resource[]>(() =>
    isSupabaseConfigured ? [] : loadStoredResources(),
  );
  const [agreements, setAgreements] = useState<Agreement[]>(() =>
    isSupabaseConfigured ? [] : loadStoredAgreements(),
  );
  const [authReady, setAuthReady] = useState<boolean>(() => !isSupabaseConfigured);

  const [selectedId, setSelectedId] = useState<number>(() =>
    isSupabaseConfigured ? 0 : (loadStoredResources()[0]?.id ?? 1),
  );
  const [modal, setModal] = useState<ModalType>("");
  const [toast, setToast] = useState<string>("");
  const [agreementMode, setAgreementMode] = useState<string>("Préstamo gratuito");
  const [agreementTab, setAgreementTab] = useState<AgreementTab>("activos");
  const [ratingTargetId, setRatingTargetId] = useState<number | null>(null);
  const [cancelTargetId, setCancelTargetId] = useState<number | null>(null);
  const [rejectTargetId, setRejectTargetId] = useState<number | null>(null);
  const [plan, setPlan] = useState<PlanTier>(loadStoredPlan);
  const [featuredIds, setFeaturedIds] = useState<number[]>(loadStoredFeaturedIds);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, dark ? "dark" : "light");
    } catch {
      // Ignore storage quota errors for theme preference
    }
  }, [dark]);

  useEffect(() => {
    if (isSupabaseConfigured) return;
    try {
      localStorage.setItem(STORAGE_KEYS.resources, JSON.stringify(resources));
    } catch {
      setToast("No se pudieron guardar los recursos en este navegador.");
    }
  }, [resources]);

  useEffect(() => {
    if (isSupabaseConfigured) return;
    try {
      localStorage.setItem(STORAGE_KEYS.agreements, JSON.stringify(agreements));
    } catch {
      setToast("No se pudieron guardar los acuerdos en este navegador.");
    }
  }, [agreements]);

  useEffect(() => {
    if (isSupabaseConfigured) return;
    try {
      if (user.registered) {
        sessionStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
      } else {
        sessionStorage.removeItem(STORAGE_KEYS.user);
      }
    } catch {
      setToast("No se pudieron guardar tu perfil en este navegador.");
    }
  }, [user]);

  useEffect(() => {
    if (isSupabaseConfigured) return;
    try {
      localStorage.setItem(STORAGE_KEYS.accounts, JSON.stringify(accounts));
    } catch {
      setToast("No se pudieron guardar las cuentas en este navegador.");
    }
  }, [accounts]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let active = true;

    const loadCloudSession = async () => {
      try {
        const currentUser = await cloudGetCurrentUser();
        if (!active) return;
        if (currentUser && currentUser.id) {
          setUser(currentUser);
          const [cloudResources, cloudAgreements] = await Promise.all([
            cloudFetchResources(),
            cloudFetchAgreements(currentUser.id),
          ]);
          if (!active) return;
          setResources(cloudResources);
          setAgreements(cloudAgreements);
          if (cloudResources[0]) setSelectedId(cloudResources[0].id);
        }
      } catch (err) {
        if (active) {
          setToast(
            err instanceof Error ? err.message : "No se pudo cargar la sesión desde Supabase.",
          );
        }
      } finally {
        if (active) setAuthReady(true);
      }
    };

    void loadCloudSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!active) return;
      if (event === "SIGNED_OUT" || !session?.user) {
        setUser(DEFAULT_USER);
        setResources([]);
        setAgreements([]);
        return;
      }
      if (event === "SIGNED_IN") {
        const profile = await mapAuthUserToProfile(session.user);
        if (!active) return;
        setUser(profile);
      }
    });

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.plan, plan);
    } catch {
      // Ignore storage quota errors
    }
  }, [plan]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.featuredIds, JSON.stringify(featuredIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [featuredIds]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleRefreshData = async (silent = false) => {
    if (refreshing || !user.registered) return;
    setRefreshing(true);
    try {
      if (isSupabaseConfigured && user.id) {
        const [cloudResources, cloudAgreements] = await Promise.all([
          cloudFetchResources(),
          cloudFetchAgreements(user.id),
        ]);
        setResources(cloudResources);
        setAgreements(cloudAgreements);
      } else {
        setResources(loadStoredResources());
        setAgreements(loadStoredAgreements());
      }
      if (!silent) {
        setToast("Datos actualizados.");
      }
    } catch (err) {
      if (!silent) {
        setToast(err instanceof Error ? err.message : "No se pudieron actualizar los datos.");
      }
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!user.registered) return;
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void handleRefreshData(true);
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [user.registered, user.id]);

  const isResourceFeatured = (resource: Resource) =>
    isSupabaseConfigured
      ? Boolean(resource.featured)
      : Boolean(resource.featured || featuredIds.includes(resource.id));

  const normalizedQuery = query.trim().toLowerCase();
  const maxMeters = Number(radius) * 1000;

  const filtered = resources
    .filter((r) => {
      const matchesCategory = category === CATEGORIES[0] || category === r.category;
      const matchesColony = !colony || r.colony === colony;
      const matchesRadius = r.distance <= maxMeters;
      const matchesQuery =
        !normalizedQuery ||
        `${r.title} ${r.description} ${r.colony} ${r.owner}`
          .toLowerCase()
          .includes(normalizedQuery);
      return matchesCategory && matchesColony && matchesRadius && matchesQuery;
    })
    .sort((a, b) => Number(isResourceFeatured(b)) - Number(isResourceFeatured(a)));

  const activeSelected =
    filtered.find((r) => r.id === selectedId) ??
    filtered[0] ??
    resources.find((r) => r.id === selectedId) ??
    resources[0];

  const hasActiveFilters =
    category !== CATEGORIES[0] || colony !== "" || query.trim() !== "" || radius !== "2";

  const resetFilters = () => {
    setCategory(CATEGORIES[0]);
    setColony("");
    setQuery("");
    setRadius("2");
  };

  const handleOpenWhatsApp = (resource: Resource) => {
    if (isOwnResource(resource, user)) {
      setToast("Este recurso es tuyo; no necesitas contactarte contigo mismo.");
      return;
    }
    window.open(buildWhatsAppUrl(resource), "_blank", "noopener,noreferrer");
    setToast("La conversación continúa directamente en WhatsApp.");
  };

  const handleOpenAgreementModal = (resource: Resource) => {
    if (isOwnResource(resource, user)) {
      setToast("No puedes registrar un acuerdo sobre tu propio recurso.");
      return;
    }
    setSelectedId(resource.id);
    setAgreementMode(normalizeAgreementMode(resource.mode));
    setModal("agreement");
  };

  const handleSaveAgreement = async (mode: string, meeting: string) => {
    if (!activeSelected) return;
    if (isSupabaseConfigured && user.id) {
      try {
        const created = await cloudCreateAgreement({
          userId: user.id,
          requesterName: user.name,
          resource: activeSelected,
          mode,
          meeting,
        });
        setAgreements((prev) => [created, ...prev]);
        setModal("");
        setAgreementTab("activos");
        setToast("Acuerdo guardado. Encuéntralo en Mis Acuerdos.");
      } catch (err) {
        setToast(err instanceof Error ? err.message : "No se pudo guardar el acuerdo.");
      }
      return;
    }

    const nextAgreement: Agreement = {
      id: Date.now(),
      requesterName: user.name,
      resource: activeSelected,
      mode,
      meeting,
      date: new Date().toLocaleString("es-MX"),
      status: "pendiente",
      done: false,
    };
    setAgreements((prev) => [nextAgreement, ...prev]);
    setModal("");
    setAgreementTab("activos");
    setToast("Acuerdo guardado. Encuéntralo en Mis Acuerdos.");
  };

  const handlePublishResource = async (draft: PublishDraft) => {
    if (isSupabaseConfigured) {
      const created = await cloudCreateResource({
        title: draft.title,
        category: draft.category,
        description: draft.description,
        colony: draft.colony,
        mode: draft.mode,
        photoFile: draft.photoFile,
        photoDataUrl: draft.photoDataUrl,
        featured: draft.featured,
        ownerPlan: plan,
        user,
      });
      if (draft.featured) {
        setFeaturedIds((prev) => (prev.includes(created.id) ? prev : [created.id, ...prev]));
      }
      setResources((prev) => [created, ...prev]);
      setSelectedId(created.id);
      resetFilters();
      setView("Mis Publicaciones");
      setToast(
        draft.featured
          ? "Publicado y destacado. Tu recurso ya aparece primero en Explorar."
          : "Publicado. Tu recurso ya es visible para la comunidad.",
      );
      return;
    }

    const newResource: Resource = {
      id: Date.now(),
      title: draft.title,
      category: draft.category,
      description: draft.description,
      owner: user.name,
      ownerEmail: user.email,
      ownerPhone: user.phone,
      initials: getUserInitials(user.name),
      distance: getDefaultDistanceForColony(draft.colony),
      colony: draft.colony,
      mode: draft.mode,
      image: draft.photoDataUrl,
      rating: "Nuevo",
      isUserCreated: true,
      featured: draft.featured,
      ownerPlan: plan,
    };
    if (draft.featured) {
      setFeaturedIds((prev) => [newResource.id, ...prev]);
    }
    setResources((prev) => [newResource, ...prev]);
    setSelectedId(newResource.id);
    resetFilters();
    setView("Mis Publicaciones");
    setToast(
      draft.featured
        ? "Publicado y destacado. Tu recurso ya aparece primero en Explorar."
        : "Publicado. Tu recurso ya aparece en Mis Publicaciones y en Explorar.",
    );
  };

  const handleChangePlan = async (nextPlan: PlanTier) => {
    setPlan(nextPlan);
    setResources((prev) =>
      prev.map((r) => (isOwnResource(r, user) ? { ...r, ownerPlan: nextPlan } : r)),
    );
    if (isSupabaseConfigured && user.id) {
      try {
        await cloudUpdateUserResourcesPlan(user.id, nextPlan);
      } catch {
        // Keep local demo state even if cloud update fails
      }
    }
    setToast(
      nextPlan === "plus"
        ? "Modo demo CercaX Plus activado (sin cobro real en fase MVP)."
        : "Volviste al Plan Comunidad gratuito.",
    );
  };

  const handleToggleFeatured = async (resourceId: number) => {
    const target = resources.find((r) => r.id === resourceId);
    if (!target) return;
    const currentlyFeatured = isResourceFeatured(target);

    if (!currentlyFeatured && plan !== "plus") {
      setView("Planes");
      setToast("Activa el demo de CercaX Plus para destacar tus publicaciones.");
      return;
    }

    const nextFeatured = !currentlyFeatured;
    if (isSupabaseConfigured) {
      try {
        await cloudUpdateResource(resourceId, {
          is_featured: nextFeatured,
          owner_plan: plan,
        });
      } catch (err) {
        setToast(err instanceof Error ? err.message : "No se pudo actualizar el destacado.");
        return;
      }
    }

    if (currentlyFeatured) {
      setFeaturedIds((prev) => prev.filter((id) => id !== resourceId));
      setResources((prev) =>
        prev.map((r) => (r.id === resourceId ? { ...r, featured: false } : r)),
      );
      setToast("Se quitó el destacado de tu publicación.");
    } else {
      setFeaturedIds((prev) => (prev.includes(resourceId) ? prev : [resourceId, ...prev]));
      setResources((prev) =>
        prev.map((r) => (r.id === resourceId ? { ...r, featured: true, ownerPlan: plan } : r)),
      );
      setToast("Publicación destacada. Ahora aparece primero en Explorar.");
    }
  };

  const handleDeleteResource = async (resourceId: number) => {
    if (isSupabaseConfigured) {
      try {
        await cloudDeleteResource(resourceId);
      } catch (err) {
        setToast(err instanceof Error ? err.message : "No se pudo eliminar la publicación.");
        return;
      }
    }
    setResources((prev) => prev.filter((r) => r.id !== resourceId));
    setFeaturedIds((prev) => prev.filter((id) => id !== resourceId));
    setModal("");
    setToast("Publicación eliminada.");
  };

  const handleCreateAccount = async (input: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }): Promise<string | void> => {
    if (isSupabaseConfigured) {
      const result = await cloudSignUp(input);
      if (result.needsEmailConfirmation || !result.user || !result.user.id) {
        return "Cuenta creada. Revisa tu correo para confirmarla y luego inicia sesión.";
      }
      setUser(result.user);
      const [cloudResources, cloudAgreements] = await Promise.all([
        cloudFetchResources(),
        cloudFetchAgreements(result.user.id),
      ]);
      setResources(cloudResources);
      setAgreements(cloudAgreements);
      if (cloudResources[0]) setSelectedId(cloudResources[0].id);
      setToast(`¡Bienvenido a CercaX, ${getFirstName(result.user.name)}!`);
      return;
    }

    const newAccount: StoredAccount = {
      id: Date.now(),
      ...input,
    };
    setAccounts((prev) => [...prev, newAccount]);
    setUser({
      name: newAccount.name,
      email: newAccount.email,
      phone: newAccount.phone,
      registered: true,
    });
    setToast(`¡Bienvenido, ${getFirstName(newAccount.name)}! Cuenta creada.`);
  };

  const handleLogin = async (email: string, password: string) => {
    if (isSupabaseConfigured) {
      const loggedUser = await cloudSignIn(email, password);
      setUser(loggedUser);
      if (loggedUser.id) {
        const [cloudResources, cloudAgreements] = await Promise.all([
          cloudFetchResources(),
          cloudFetchAgreements(loggedUser.id),
        ]);
        setResources(cloudResources);
        setAgreements(cloudAgreements);
        if (cloudResources[0]) setSelectedId(cloudResources[0].id);
      }
      setToast(`¡Hola de nuevo, ${getFirstName(loggedUser.name)}!`);
      return;
    }

    const found = accounts.find(
      (acc) => acc.email.trim().toLowerCase() === email && acc.password === password,
    );
    if (!found) {
      throw new Error(
        accounts.length === 0
          ? 'No hay cuentas creadas en este navegador. Cambia a "Crear cuenta" para registrarte.'
          : "Correo o contraseña incorrectos.",
      );
    }

    setUser({
      name: found.name,
      email: found.email,
      phone: found.phone,
      registered: true,
    });
    setToast(`¡Hola de nuevo, ${getFirstName(found.name)}!`);
  };

  const handleSaveUser = async (nextUser: UserProfile) => {
    if (isSupabaseConfigured) {
      const updated = await cloudUpdateProfile(nextUser);
      setUser(updated);
      setModal("");
      setToast(`Perfil actualizado, ${getFirstName(updated.name)}.`);
      return;
    }

    const previousEmail = user.email.toLowerCase();
    setUser(nextUser);
    setAccounts((prev) =>
      prev.map((acc) =>
        acc.email.toLowerCase() === previousEmail
          ? { ...acc, name: nextUser.name, email: nextUser.email, phone: nextUser.phone }
          : acc,
      ),
    );
    setModal("");
    setToast(`Perfil actualizado, ${getFirstName(nextUser.name)}.`);
  };

  const handleLogout = async () => {
    if (isSupabaseConfigured) {
      await cloudSignOut();
      setResources([]);
      setAgreements([]);
    }
    setUser(DEFAULT_USER);
    setModal("");
    setView("Explorar");
    setToast("Sesión cerrada.");
  };

  const handleRateAgreement = async (stars: number) => {
    const target = agreements.find((a) => a.id === ratingTargetId);
    if (!target) return;
    const isOwner = isOwnResource(target.resource, user);
    const alreadyRated = isOwner ? target.ownerRating !== undefined : target.rating !== undefined;
    if (alreadyRated) {
      setModal("");
      setToast("La calificación ya fue enviada y no se puede modificar.");
      return;
    }

    if (isSupabaseConfigured && ratingTargetId !== null) {
      try {
        await cloudUpdateAgreement(
          ratingTargetId,
          isOwner ? { done: true, owner_rating: stars } : { done: true, rating: stars },
        );
      } catch (err) {
        setToast(err instanceof Error ? err.message : "No se pudo guardar la calificación.");
        return;
      }
    }
    setAgreements((prev) =>
      prev.map((a) =>
        a.id === ratingTargetId
          ? isOwner
            ? { ...a, done: true, ownerRating: stars }
            : { ...a, done: true, rating: stars }
          : a,
      ),
    );
    setModal("");
    setAgreementTab("completados");
    setToast("Calificación guardada.");
  };

  const handleMarkAgreementCompleted = async (agreementId: number) => {
    if (isSupabaseConfigured) {
      try {
        await cloudUpdateAgreement(agreementId, { done: true });
      } catch (err) {
        setToast(err instanceof Error ? err.message : "No se pudo completar el acuerdo.");
        return;
      }
    }
    setAgreements((prev) => prev.map((a) => (a.id === agreementId ? { ...a, done: true } : a)));
    setAgreementTab("completados");
    setToast("Acuerdo marcado como completado.");
  };

  const handleCancelAgreement = async (reason: string) => {
    if (cancelTargetId === null) return;
    if (isSupabaseConfigured) {
      try {
        await cloudUpdateAgreement(cancelTargetId, {
          done: true,
          status: "cancelado",
          cancel_reason: reason,
        });
      } catch (err) {
        setToast(err instanceof Error ? err.message : "No se pudo cancelar el servicio.");
        return;
      }
    }
    setAgreements((prev) =>
      prev.map((a) =>
        a.id === cancelTargetId
          ? { ...a, done: true, status: "cancelado", cancelReason: reason }
          : a,
      ),
    );
    setModal("");
    setCancelTargetId(null);
    setAgreementTab("completados");
    setToast("Servicio cancelado.");
  };

  const handleAcceptAgreement = async (agreementId: number) => {
    if (isSupabaseConfigured) {
      try {
        await cloudUpdateAgreement(agreementId, { status: "aceptado" });
      } catch (err) {
        setToast(err instanceof Error ? err.message : "No se pudo aceptar la solicitud.");
        return;
      }
    }
    setAgreements((prev) =>
      prev.map((a) => (a.id === agreementId ? { ...a, status: "aceptado" } : a)),
    );
    setToast("Acuerdo aceptado.");
  };

  const handleRejectAgreement = async (reason: string) => {
    if (rejectTargetId === null) return;
    if (isSupabaseConfigured) {
      try {
        await cloudUpdateAgreement(rejectTargetId, {
          done: true,
          status: "rechazado",
          cancel_reason: reason,
        });
      } catch (err) {
        setToast(err instanceof Error ? err.message : "No se pudo rechazar la solicitud.");
        return;
      }
    }
    setAgreements((prev) =>
      prev.map((a) =>
        a.id === rejectTargetId
          ? { ...a, done: true, status: "rechazado", cancelReason: reason }
          : a,
      ),
    );
    setModal("");
    setRejectTargetId(null);
    setAgreementTab("rechazados");
    setToast("Solicitud rechazada.");
  };

  const handleDeleteAgreement = async (agreementId: number) => {
    if (isSupabaseConfigured) {
      try {
        await cloudDeleteAgreement(agreementId);
      } catch (err) {
        setToast(err instanceof Error ? err.message : "No se pudo eliminar el acuerdo.");
        return;
      }
    }
    setAgreements((prev) => prev.filter((a) => a.id !== agreementId));
    setToast("Acuerdo eliminado.");
  };

  const firstName = getFirstName(user.name);
  const initials = getUserInitials(user.name);
  const myResources = resources.filter((r) => isOwnResource(r, user));
  const myFeaturedCount = myResources.filter((r) => isResourceFeatured(r)).length;
  const userBadges = getUserBadgeSummary({
    myResourcesCount: myResources.length,
    agreements,
    currentUser: user,
    plan,
  });

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] font-sans text-[var(--text)]">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] px-8 py-6 text-center shadow-lg">
          <p className="text-base font-semibold">Conectando con CercaX...</p>
          <p className="mt-1 text-xs text-[var(--muted)]">Cargando tu sesión y comunidad</p>
        </div>
      </div>
    );
  }

  if (!user.registered) {
    return (
      <AuthGate
        cloudMode={isSupabaseConfigured}
        accounts={accounts}
        dark={dark}
        onToggleDark={() => setDark((prev) => !prev)}
        onLogin={handleLogin}
        onCreateAccount={handleCreateAccount}
      />
    );
  }

  const renderCardActions = (resource: Resource, compact = false) => {
    if (isOwnResource(resource, user)) {
      return (
        <div className="space-y-2">
          <div className="rounded-lg border border-teal-600/25 bg-teal-600/8 px-3 py-2.5 text-xs font-medium text-[var(--accent)]">
            Tu publicación · No puedes registrar un acuerdo sobre tu propio recurso.
          </div>
          <div className={`flex gap-2 ${compact ? "flex-col" : "flex-col sm:flex-row"}`}>
            <button
              type="button"
              onClick={() => setView("Mis Publicaciones")}
              className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-[var(--border)] px-3 text-xs font-semibold hover:bg-teal-500/8"
            >
              <Icon name="folder" className="h-4 w-4 text-[var(--accent)]" />
              <span>Ver en Mis Publicaciones</span>
            </button>
            <button
              type="button"
              onClick={() => handleDeleteResource(resource.id)}
              className="flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-red-600 hover:bg-red-500/10 dark:text-red-400"
            >
              <Icon name="trash" className="h-4 w-4" />
              <span>Eliminar</span>
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-2">
        <div className={`flex gap-2 ${compact ? "flex-col" : "flex-col sm:flex-row"}`}>
          <button
            type="button"
            onClick={() => handleOpenWhatsApp(resource)}
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-[#25D366] px-3 text-sm font-semibold text-[#073c24] transition-colors hover:bg-green-400"
          >
            <Icon name="chat" />
            <span>Contactar por WhatsApp</span>
          </button>
          <button
            type="button"
            onClick={() => handleOpenAgreementModal(resource)}
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg border border-teal-600 bg-teal-600/8 px-3 text-sm font-semibold text-[var(--accent)] transition-colors hover:bg-teal-600/15"
          >
            <Icon name="check" />
            <span>Registrar acuerdo</span>
          </button>
        </div>
        <p className="text-[11px] text-[var(--muted)]">
          La conversación continúa directamente en WhatsApp.
        </p>
      </div>
    );
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[var(--bg)] font-sans text-[var(--text)] selection:bg-teal-200 dark:selection:bg-teal-800">
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--card)]">
        <div className="mx-auto flex h-20 max-w-[1600px] items-center justify-between gap-4 px-5 lg:px-9">
          <button
            type="button"
            onClick={() => setView("Explorar")}
            aria-label="CercaX, inicio"
            className="flex min-h-12 items-center gap-2 text-[28px] font-extrabold tracking-[-1.4px]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-white">
              <Icon name="pin" className="h-7 w-7" />
            </span>
            <span>
              Cerca<span className="text-[var(--accent)]">X</span>
            </span>
            <span className="ml-2 hidden border-l border-[var(--border)] pl-4 text-xs font-medium tracking-normal text-[var(--muted)] xl:block">
              Tu comunidad, más cerca.
            </span>
          </button>

          <div className="hidden items-center gap-2 rounded-full bg-teal-600/8 px-4 py-2 text-sm md:flex">
            <span className="h-2 w-2 rounded-full bg-teal-600" />
            <span className="font-semibold">Cunduacán Centro</span>
            <span className="text-[var(--muted)]">· Radio {radius} km</span>
            <Icon name="pin" className="ml-2 h-4 w-4 text-[var(--accent)]" />
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setView("Planes")}
              aria-current={view === "Planes" ? "page" : undefined}
              className={`flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                view === "Planes" || plan === "plus"
                  ? "border-amber-500/40 bg-amber-500/15 text-[var(--future-text)]"
                  : "border-[var(--border)] bg-[var(--card)] text-[var(--text)] hover:bg-teal-500/8"
              }`}
            >
              <Icon name="sparkles" className="h-3.5 w-3.5 text-[var(--future-text)]" />
              <span>{plan === "plus" ? "Plus" : "Planes"}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleRefreshData(false)}
              disabled={refreshing}
              aria-label="Actualizar datos"
              title="Actualizar datos"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] hover:bg-teal-500/8 disabled:opacity-60 sm:h-12 sm:w-12"
            >
              <Icon name="refresh" className={refreshing ? "animate-spin text-[var(--accent)]" : ""} />
            </button>

            <button
              type="button"
              aria-label={dark ? "Activar modo claro" : "Activar modo oscuro"}
              aria-pressed={dark}
              onClick={() => setDark((prev) => !prev)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] hover:bg-teal-500/8 sm:h-12 sm:w-12"
            >
              <Icon name={dark ? "sun" : "moon"} />
            </button>

            <span className="hidden h-7 border-l border-[var(--border)] md:block" />

            <button
              type="button"
              onClick={() => setView("Perfil")}
              aria-label="Ir a mi perfil"
              className="flex h-11 w-11 items-center justify-center rounded-full border-4 border-teal-100 bg-[#dceee7] text-sm font-bold text-teal-900 dark:border-teal-900/50"
            >
              {initials}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1600px]">
        <aside className="sticky top-20 hidden h-[calc(100dvh-80px)] w-[224px] shrink-0 flex-col border-r border-[var(--border)] bg-[var(--card)] px-4 py-8 lg:flex">
          <span className="mb-4 px-4 text-xs font-semibold tracking-[2px] text-[var(--muted)]">
            TU VECINDARIO
          </span>

          <nav aria-label="Navegación de escritorio" className="space-y-2">
            {DESKTOP_NAV_ITEMS.map((item) => (
              <button
                key={item.view}
                type="button"
                onClick={() => setView(item.view)}
                aria-current={view === item.view ? "page" : undefined}
                className={`flex min-h-12 w-full items-center gap-3 rounded-lg px-4 text-sm font-semibold transition-colors ${
                  view === item.view
                    ? "bg-teal-700 text-white shadow-md shadow-teal-800/10"
                    : "text-[var(--muted)] hover:bg-teal-500/8"
                }`}
              >
                <Icon name={item.icon} />
                <span>{item.label}</span>
                {item.view === "Mis Publicaciones" && myResources.length > 0 && (
                  <span className="ml-auto rounded-full bg-teal-600/15 px-2 py-0.5 text-xs font-bold">
                    {myResources.length}
                  </span>
                )}
                {item.view === "Mis Acuerdos" && agreements.length > 0 && (
                  <span className="ml-auto rounded-full bg-teal-600/15 px-2 py-0.5 text-xs font-bold">
                    {agreements.length}
                  </span>
                )}
                {item.view === "Planes" && plan === "plus" && (
                  <span
                    className={`ml-auto rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      view === "Planes"
                        ? "bg-white/20 text-white"
                        : "bg-amber-500/15 text-[var(--future-text)]"
                    }`}
                  >
                    Activo
                  </span>
                )}
              </button>
            ))}
          </nav>

          <div className="mt-auto rounded-xl border border-teal-700/15 bg-teal-600/8 p-4">
            <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-teal-700/10 text-[var(--accent)]">
              <Icon name="shield" />
            </span>
            <h3 className="text-sm font-semibold">Entre vecinos, mejor.</h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
              Comparte lo que tienes. Encuentra lo que necesitas.
            </p>
            <button
              type="button"
              onClick={() => setModal("community")}
              className="mt-2 min-h-11 text-sm font-semibold text-[var(--accent)] hover:underline"
            >
              Conoce CercaX ↗
            </button>
          </div>

          <span className="mt-5 px-3 text-xs text-[var(--muted)]">
            Hecho para Cunduacán, Tabasco
          </span>
        </aside>

        <main className="min-w-0 flex-1 px-4 pb-28 pt-7 md:px-7 lg:px-8">
          {(view === "Explorar" || view === "Mapa") && (
            <>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[var(--muted)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                    PEQUEÑAS DISTANCIAS, GRANDES CONEXIONES
                  </div>
                  <h1 className="text-[28px] font-bold tracking-tight md:text-[30px]">
                    Hola, {firstName} <span className="font-normal">☀</span>
                  </h1>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    Lo que necesitas, está más cerca de lo que crees.
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="Vista de recursos"
                  className="flex rounded-xl border border-[var(--border)] bg-[var(--card)] p-1"
                >
                  {(["Explorar", "Mapa"] as const).map((v, i) => (
                    <button
                      key={v}
                      type="button"
                      role="tab"
                      aria-selected={view === v}
                      onClick={() => setView(v)}
                      className={`flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors ${
                        view === v ? "bg-teal-700 text-white shadow-sm" : "text-[var(--muted)]"
                      }`}
                    >
                      <Icon name={i ? "map" : "grid"} />
                      <span>{i ? "Mapa" : "Lista"}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-6 flex items-center gap-4 rounded-xl border border-teal-700/15 bg-teal-600/[.06] px-5 py-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-700/10 text-[var(--accent)]">
                  <Icon name="home" className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <h2 className="text-sm font-semibold">Una comunidad que comparte, crece.</h2>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    ¿Tienes algo que pueda ayudar a un vecino? Dale una segunda vida.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setView("Publicar")}
                  className="hidden min-h-12 items-center gap-2 whitespace-nowrap text-sm font-semibold text-[var(--accent)] hover:underline sm:flex"
                >
                  <span>Publicar un recurso</span>
                  <Icon name="arrow" />
                </button>
              </div>

              <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {CATEGORIES.map((c, i) => (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={category === c}
                      onClick={() => setCategory(c)}
                      className={`flex min-h-12 shrink-0 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors ${
                        category === c
                          ? "border-teal-700 bg-teal-700 text-white"
                          : "border-[var(--border)] bg-[var(--card)] text-[var(--muted)] hover:bg-teal-500/5"
                      }`}
                    >
                      <Icon name={["grid", "tool", "home", "book"][i]} className="h-4 w-4" />
                      <span>{c}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-[var(--muted)]">
                  <strong className="text-[var(--text)]">{filtered.length} recursos</strong>{" "}
                  disponibles cerca de ti
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="min-h-11 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-xs font-semibold text-[var(--accent)] hover:bg-teal-500/8"
                    >
                      Limpiar filtros
                    </button>
                  )}

                  <select
                    aria-label="Filtrar por colonia"
                    value={colony}
                    onChange={(e) => setColony(e.target.value)}
                    className={`${CONTROL_CLASS} min-h-11 max-w-full`}
                  >
                    <option value="">Todas las colonias (&lt; {radius} km)</option>
                    {COLONIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div
                className={`grid gap-6 ${
                  view === "Explorar" ? "xl:grid-cols-[minmax(0,1fr)_minmax(320px,.78fr)]" : ""
                }`}
              >
                {view === "Explorar" && (
                  <div className="grid min-w-0 content-start gap-5 sm:grid-cols-2">
                    {filtered.map((r) => (
                      <article
                        key={r.id}
                        className="group min-w-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-[0_3px_12px_#142f2508] transition-shadow hover:shadow-lg"
                      >
                        <button
                          type="button"
                          className="relative block w-full text-left"
                          onClick={() => {
                            setSelectedId(r.id);
                            setModal("detail");
                          }}
                        >
                          <Photo resource={r} className="aspect-[1.75] w-full" />
                          <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-md bg-[var(--card)] px-2 py-1 text-xs font-medium text-[var(--text)] shadow-sm">
                            <Icon
                              name={getCategoryIconName(r.category)}
                              className="h-3.5 w-3.5 text-[var(--accent)]"
                            />
                            {r.category === CATEGORIES[1] ? "Herramientas" : r.category}
                          </span>
                          <div className="absolute right-3 top-3 flex flex-col items-end gap-1.5">
                            {isResourceFeatured(r) && (
                              <span className="inline-flex items-center gap-1 rounded-md bg-amber-500 px-2 py-1 text-[11px] font-bold text-slate-950 shadow-sm">
                                <Icon name="sparkles" className="h-3 w-3" />
                                <span>Destacado</span>
                              </span>
                            )}
                            {isOwnResource(r, user) && (
                              <span className="rounded-md bg-teal-700 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
                                Tu publicación
                              </span>
                            )}
                          </div>
                          <span className="absolute bottom-3 left-3 flex items-center gap-1 rounded-md bg-white/95 px-2 py-1 text-xs font-medium text-slate-800 shadow-sm">
                            <Icon name="pin" className="h-3 w-3 text-teal-700" />a {r.distance} m ·{" "}
                            {r.colony.replace("Colonia", "Col.")}
                          </span>
                        </button>

                        <div className="p-4">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedId(r.id);
                              setModal("detail");
                            }}
                            className="min-h-11 text-left text-base font-semibold leading-snug hover:text-[var(--accent)]"
                          >
                            {r.title}
                          </button>

                          <p className="mt-1 line-clamp-2 min-h-10 text-sm leading-5 text-[var(--muted)]">
                            {r.description}
                          </p>

                          <span
                            className={`mt-3 inline-block rounded-md px-2.5 py-1 text-xs font-semibold ${
                              r.mode === "Préstamo gratuito"
                                ? "bg-emerald-500/12 text-[var(--accent)]"
                                : "bg-amber-500/15 text-[var(--future-text)]"
                            }`}
                          >
                            {r.mode === "Préstamo gratuito" ? "↔ " : "$ "}
                            {r.mode}
                          </span>

                          <div className="my-4 flex items-center gap-2.5 border-t border-[var(--border)] pt-3">
                            <span
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                                r.id % 2
                                  ? "bg-[#ede5da] text-amber-900"
                                  : "bg-[#e4e8f7] text-indigo-900"
                              }`}
                            >
                              {r.initials}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-semibold">{r.owner}</p>
                              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[var(--muted)]">
                                <span className="inline-flex items-center gap-0.5 font-medium">
                                  <span className="text-amber-500">★</span>
                                  <span>{r.rating}</span>
                                </span>
                                {getResourceOwnerBadges({
                                  resource: r,
                                  isOwn: isOwnResource(r, user),
                                  isFeatured: isResourceFeatured(r),
                                  userBadges,
                                }).map((badge) => (
                                  <span
                                    key={badge.id}
                                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${badge.badgeClass}`}
                                  >
                                    <Icon name={badge.icon} className="h-2.5 w-2.5" />
                                    <span>{badge.label}</span>
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>

                          {renderCardActions(r)}
                        </div>
                      </article>
                    ))}

                    {filtered.length === 0 && (
                      <div className="col-span-full rounded-xl border border-dashed border-[var(--border)] bg-[var(--card)] p-8 text-center">
                        <Icon name="search" className="mx-auto mb-3 h-8 w-8 text-[var(--accent)]" />
                        <h2 className="text-base font-semibold">
                          No hay recursos con estos filtros
                        </h2>
                        <p className="mt-2 text-sm text-[var(--muted)]">
                          No encontramos coincidencias para tu búsqueda actual. Cambia la categoría,
                          elige otra colonia o limpia los filtros para ver todo el catálogo.
                        </p>
                        <button
                          type="button"
                          onClick={resetFilters}
                          className={`${PRIMARY_CLASS} mt-4`}
                        >
                          Limpiar filtros
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <div className={`${view === "Explorar" ? "hidden xl:block" : ""} min-w-0`}>
                  <div className="sticky top-24 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)]">
                    <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
                      <h2 className="flex items-center gap-2 text-sm font-semibold">
                        <Icon name="map" className="h-4 w-4 text-[var(--accent)]" />
                        <span>Tu comunidad en el mapa</span>
                      </h2>

                      <select
                        aria-label="Radio de búsqueda"
                        className="min-h-11 rounded-md bg-transparent px-2 text-xs font-semibold text-[var(--accent)] outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                        value={radius}
                        onChange={(e) => {
                          setRadius(e.target.value);
                          setToast(SIMULATED_GPS_MESSAGE);
                        }}
                      >
                        <option value="2" className="bg-[var(--card)] text-[var(--text)]">
                          Radio: 2 km
                        </option>
                        <option value="1.5" className="bg-[var(--card)] text-[var(--text)]">
                          Radio: 1.5 km
                        </option>
                        <option value="0.5" className="bg-[var(--card)] text-[var(--text)]">
                          Radio: 500 m
                        </option>
                      </select>
                    </div>

                    <NeighborhoodMap
                      resources={filtered}
                      selectedId={activeSelected?.id ?? null}
                      onSelect={(r) => setSelectedId(r.id)}
                      zoom={mapZoom}
                      onZoomIn={() =>
                        setMapZoom((z) => Math.min(1.6, Number((z + 0.2).toFixed(1))))
                      }
                      onZoomOut={() =>
                        setMapZoom((z) => Math.max(0.8, Number((z - 0.2).toFixed(1))))
                      }
                      onCenterGps={() => {
                        setMapZoom(1);
                        setToast(SIMULATED_GPS_MESSAGE);
                      }}
                      query={query}
                      onQueryChange={setQuery}
                      large={view === "Mapa"}
                    />

                    {filtered.length > 0 && activeSelected ? (
                      <div className="p-4">
                        <div className="mb-3 flex items-center gap-3">
                          <Photo
                            resource={activeSelected}
                            className="h-16 w-16 shrink-0 rounded-lg"
                          />
                          <button
                            type="button"
                            className="min-h-12 flex-1 text-left"
                            onClick={() => setModal("detail")}
                          >
                            <h3 className="text-sm font-semibold">{activeSelected.title}</h3>
                            <p className="mt-1 text-xs text-[var(--muted)]">
                              a {activeSelected.distance} m · ~
                              {Math.ceil(activeSelected.distance / 80)} min caminando
                            </p>
                            <p className="mt-1 text-xs text-[var(--accent)]">
                              ★ {activeSelected.rating} · {activeSelected.colony}
                            </p>
                          </button>
                          <Icon name="arrow" className="h-4 w-4 text-[var(--muted)]" />
                        </div>
                        {renderCardActions(activeSelected, true)}
                      </div>
                    ) : (
                      <div className="p-4 text-center">
                        <p className="text-sm font-medium">Sin recursos en esta zona o filtro</p>
                        <button
                          type="button"
                          onClick={resetFilters}
                          className="mt-2 min-h-10 text-xs font-semibold text-[var(--accent)] hover:underline"
                        >
                          Restablecer filtros
                        </button>
                      </div>
                    )}

                    <div className="flex items-center justify-center gap-2 border-t border-[var(--border)] px-3 py-3 text-xs text-[var(--muted)]">
                      <Icon name="shield" className="h-4 w-4 text-[var(--accent)]" />
                      <span>Tu ubicación exacta siempre es privada.</span>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-center gap-2 text-xs text-[var(--muted)]">
                    <span className="h-2 w-2 rounded-full bg-emerald-600" />
                    <span>Economía colaborativa local para Cunduacán.</span>
                  </div>
                </div>
              </div>
            </>
          )}

          {view === "Publicar" && (
            <PublishView
              cloudMode={isSupabaseConfigured}
              isPlus={plan === "plus"}
              onPublish={handlePublishResource}
              onOpenPlans={() => setView("Planes")}
              onNotify={setToast}
            />
          )}

          {view === "Mis Publicaciones" && (
            <MyPublicationsView
              resources={myResources}
              isPlus={plan === "plus"}
              isResourceFeatured={isResourceFeatured}
              onToggleFeatured={handleToggleFeatured}
              onViewDetail={(resource) => {
                setSelectedId(resource.id);
                setModal("detail");
              }}
              onDelete={handleDeleteResource}
              onGoPublish={() => setView("Publicar")}
            />
          )}

          {view === "Mis Acuerdos" && (
            <AgreementsView
              agreements={agreements}
              currentUser={user}
              activeTab={agreementTab}
              onTabChange={setAgreementTab}
              onChat={handleOpenWhatsApp}
              onOpenRating={(agreementId) => {
                setRatingTargetId(agreementId);
                setModal("rating");
              }}
              onMarkCompleted={handleMarkAgreementCompleted}
              onOpenCancel={(agreementId) => {
                setCancelTargetId(agreementId);
                setModal("cancel");
              }}
              onAcceptAgreement={handleAcceptAgreement}
              onOpenReject={(agreementId) => {
                setRejectTargetId(agreementId);
                setModal("reject");
              }}
              onExplore={() => setView("Explorar")}
            />
          )}

          {view === "Planes" && (
            <PlansView
              currentPlan={plan}
              onChangePlan={handleChangePlan}
              onGoPublish={() => setView("Publicar")}
              onGoProfile={() => setView("Perfil")}
            />
          )}

          {view === "Perfil" && (
            <ProfileView
              user={user}
              plan={plan}
              badgeSummary={userBadges}
              onOpenPlans={() => setView("Planes")}
              onSave={handleSaveUser}
              onLogout={handleLogout}
              onNotify={setToast}
              myResourcesCount={myResources.length}
              myFeaturedCount={myFeaturedCount}
              myAgreementsCount={agreements.length}
            />
          )}
        </main>
      </div>

      <nav
        aria-label="Navegación principal"
        className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-[var(--border)] bg-[var(--card)] px-2 pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {NAV_ITEMS.map((item) => (
          <button
            key={item.view}
            type="button"
            onClick={() => setView(item.view)}
            aria-current={view === item.view ? "page" : undefined}
            className={`flex min-h-20 flex-1 flex-col items-center justify-center gap-1 text-xs font-medium ${
              view === item.view ? "text-[var(--accent)]" : "text-[var(--muted)]"
            }`}
          >
            <span
              className={`rounded-full px-4 py-1 ${view === item.view ? "bg-teal-600/12" : ""}`}
            >
              <Icon name={item.icon} />
            </span>
            <span>{item.mobileLabel}</span>
          </button>
        ))}
      </nav>

      {modal === "agreement" && activeSelected && (
        <AgreementModal
          resource={activeSelected}
          initialMode={agreementMode}
          onSave={handleSaveAgreement}
          onClose={() => setModal("")}
        />
      )}

      {modal === "detail" && activeSelected && (
        <DetailModal
          resource={activeSelected}
          isOwn={isOwnResource(activeSelected, user)}
          ownerBadges={getResourceOwnerBadges({
            resource: activeSelected,
            isOwn: isOwnResource(activeSelected, user),
            isFeatured: isResourceFeatured(activeSelected),
            userBadges,
          })}
          onChat={handleOpenWhatsApp}
          onRegister={handleOpenAgreementModal}
          onDeleteOwn={handleDeleteResource}
          onClose={() => setModal("")}
        />
      )}

      {modal === "signup" && (
        <SignupModal
          cloudMode={isSupabaseConfigured}
          user={user}
          onSave={handleSaveUser}
          onLogout={handleLogout}
          onClose={() => setModal("")}
        />
      )}

      {modal === "rating" && (
        <RatingModal onRate={handleRateAgreement} onClose={() => setModal("")} />
      )}

      {modal === "cancel" && (
        <CancelAgreementModal
          onConfirm={handleCancelAgreement}
          onClose={() => {
            setModal("");
            setCancelTargetId(null);
          }}
        />
      )}

      {modal === "reject" && (
        <CancelAgreementModal
          title="Rechazar solicitud"
          description="Indica al vecino el motivo por el cual rechazas esta solicitud."
          label="Motivo del rechazo"
          placeholder="Ej. El recurso ya está prestado en esa fecha / No disponible"
          confirmLabel="Confirmar rechazo"
          onConfirm={handleRejectAgreement}
          onClose={() => {
            setModal("");
            setRejectTargetId(null);
          }}
        />
      )}

      {modal === "community" && (
        <CommunityModal
          onOpenSignup={() => setModal("signup")}
          onOpenPlans={() => {
            setModal("");
            setView("Planes");
          }}
          onClose={() => setModal("")}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 left-1/2 z-[60] flex w-[calc(100%-32px)] max-w-lg -translate-x-1/2 items-center justify-between gap-3 rounded-xl bg-teal-900 px-5 py-4 text-sm font-medium text-white shadow-xl lg:bottom-7"
        >
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast("")}
            aria-label="Cerrar aviso"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full hover:bg-white/10"
          >
            <Icon name="cross" className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default App;

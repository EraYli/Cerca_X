import { isOwnResource } from "../data/initialResources";
import { Agreement, PlanTier, Resource, UserProfile } from "../types";

export type NeighborBadgeId = "nuevo" | "activo" | "confiable" | "verificado" | "plus";

export interface NeighborBadge {
  id: NeighborBadgeId;
  label: string;
  icon: "user" | "check" | "shield" | "sparkles";
  tier: "free" | "plus";
  requirement: string;
  badgeClass: string;
}

export const ALL_NEIGHBOR_BADGES: NeighborBadge[] = [
  {
    id: "nuevo",
    label: "Vecino Nuevo",
    icon: "user",
    tier: "free",
    requirement: "Automática al crear tu cuenta en CercaX.",
    badgeClass: "border border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]",
  },
  {
    id: "activo",
    label: "Vecino Activo",
    icon: "check",
    tier: "free",
    requirement: "Publica al menos 1 recurso o registra 1 acuerdo.",
    badgeClass: "border border-teal-600/25 bg-teal-600/10 text-[var(--accent)]",
  },
  {
    id: "confiable",
    label: "Vecino Confiable",
    icon: "check",
    tier: "free",
    requirement: "Completa acuerdos con calificación promedio de 4.5 ★ o más.",
    badgeClass: "border border-emerald-600/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  },
  {
    id: "verificado",
    label: "Vecino Verificado",
    icon: "shield",
    tier: "plus",
    requirement: "Verificación de identidad rigurosa incluida en CercaX Plus.",
    badgeClass: "border border-sky-600/30 bg-sky-500/12 text-sky-700 dark:text-sky-300",
  },
  {
    id: "plus",
    label: "Vecino Plus",
    icon: "sparkles",
    tier: "plus",
    requirement: "Incluida con suscripción CercaX Plus para mayor visibilidad.",
    badgeClass: "border border-amber-500/35 bg-amber-500/15 text-[var(--future-text)]",
  },
];

const BADGE_MAP: Record<NeighborBadgeId, NeighborBadge> = Object.fromEntries(
  ALL_NEIGHBOR_BADGES.map((b) => [b.id, b]),
) as Record<NeighborBadgeId, NeighborBadge>;

export interface UserBadgeSummary {
  reputationBadge: NeighborBadge;
  activeBadges: NeighborBadge[];
  unlockedIds: Set<NeighborBadgeId>;
  averageRating: number | null;
}

export function getUserBadgeSummary(params: {
  myResourcesCount: number;
  agreements: Agreement[];
  currentUser: UserProfile;
  plan: PlanTier;
}): UserBadgeSummary {
  const { myResourcesCount, agreements, currentUser, plan } = params;

  const receivedRatings: number[] = [];
  for (const a of agreements) {
    if (!a.done) continue;
    const isOwner = isOwnResource(a.resource, currentUser);
    const score = isOwner ? a.rating : a.ownerRating;
    if (typeof score === "number" && score > 0) {
      receivedRatings.push(score);
    }
  }

  const averageRating =
    receivedRatings.length > 0
      ? Number(
          (receivedRatings.reduce((acc, n) => acc + n, 0) / receivedRatings.length).toFixed(1),
        )
      : null;

  const unlockedIds = new Set<NeighborBadgeId>(["nuevo"]);

  if (myResourcesCount >= 1 || agreements.length >= 1) {
    unlockedIds.add("activo");
  }
  if (averageRating !== null && averageRating >= 4.5) {
    unlockedIds.add("activo");
    unlockedIds.add("confiable");
  }
  if (plan === "plus") {
    unlockedIds.add("verificado");
    unlockedIds.add("plus");
  }

  const reputationBadge = unlockedIds.has("confiable")
    ? BADGE_MAP.confiable
    : unlockedIds.has("activo")
      ? BADGE_MAP.activo
      : BADGE_MAP.nuevo;

  const activeBadges: NeighborBadge[] = [reputationBadge];
  if (unlockedIds.has("verificado")) activeBadges.push(BADGE_MAP.verificado);
  if (unlockedIds.has("plus")) activeBadges.push(BADGE_MAP.plus);

  return {
    reputationBadge,
    activeBadges,
    unlockedIds,
    averageRating,
  };
}

export function getResourceOwnerBadges(params: {
  resource: Resource;
  isOwn: boolean;
  isFeatured: boolean;
  userBadges: UserBadgeSummary;
}): NeighborBadge[] {
  const { resource, isOwn, isFeatured, userBadges } = params;

  if (isOwn) {
    return userBadges.activeBadges;
  }

  const numericRating = Number.parseFloat(resource.rating);
  const reputationBadge =
    !Number.isNaN(numericRating) && numericRating >= 4.5
      ? BADGE_MAP.confiable
      : !Number.isNaN(numericRating) && numericRating > 0
        ? BADGE_MAP.activo
        : BADGE_MAP.nuevo;

  const badges: NeighborBadge[] = [reputationBadge];
  if (resource.ownerPlan === "plus" || isFeatured) {
    badges.push(BADGE_MAP.verificado, BADGE_MAP.plus);
  }
  return badges;
}

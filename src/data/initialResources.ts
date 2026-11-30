import {
  Agreement,
  CATEGORIES,
  PlanTier,
  Resource,
  STORAGE_KEYS,
  StoredAccount,
  UserProfile,
} from "../types";

export const INITIAL_RESOURCES: Resource[] = [
  {
    id: 1,
    title: "Taladro percutor Bosch",
    category: CATEGORIES[1],
    description:
      "Para ese proyecto que tienes pendiente. Incluye brocas y estuche, ¡listo para usar!",
    owner: "Carlos Méndez",
    initials: "CM",
    distance: 350,
    colony: "Colonia Centro",
    mode: "Préstamo gratuito",
    image: "photo-1504148455328-c376907d081c",
    rating: "4.9",
  },
  {
    id: 2,
    title: "Cochera techada por día",
    category: CATEGORIES[2],
    description: "Un lugar seguro y a la sombra para tu auto, a unos pasos del centro.",
    owner: "María López",
    initials: "ML",
    distance: 600,
    colony: "Colonia Centro",
    mode: "Efectivo",
    image: "photo-1590674899484-d5640e854abe",
    rating: "4.8",
    featured: true,
    ownerPlan: "plus",
  },
  {
    id: 3,
    title: "Asesoría en Bases de Datos MySQL",
    category: CATEGORIES[3],
    description: "¿Se te complican las consultas? Te ayudo con tus proyectos y tareas de la uni.",
    owner: "Diego Hernández",
    initials: "DH",
    distance: 800,
    colony: "UJAT",
    mode: "Transferencia SPEI",
    image: "photo-1516321318423-f06f85e504b3",
    rating: "5.0",
  },
  {
    id: 4,
    title: "Proyector Epson HD",
    category: CATEGORIES[1],
    description: "Para una exposición o una tarde de películas. Incluye cable HDMI y control.",
    owner: "Ana García",
    initials: "AG",
    distance: 250,
    colony: "Esmeralda",
    mode: "Préstamo gratuito",
    image: "photo-1587825140708-dfaf72ae4b04",
    rating: "4.9",
  },
  {
    id: 5,
    title: "Escalera de aluminio 3 m",
    category: CATEGORIES[1],
    description: "Ligera y resistente para tus arreglos en casa. Disponible los fines de semana.",
    owner: "Luis Pérez",
    initials: "LP",
    distance: 1100,
    colony: "Colonia Sur",
    mode: "Préstamo gratuito",
    image: "photo-1581578731548-c64695cc6952",
    rating: "4.8",
  },
];

export const DEFAULT_USER: UserProfile = {
  name: "",
  email: "",
  phone: "",
  registered: false,
};

const FIXED_PIN_POSITIONS: Record<number, [number, number]> = {
  1: [43, 35],
  2: [71, 26],
  3: [70, 67],
  4: [29, 65],
  5: [25, 24],
};

const COLONY_COORDS: Record<string, [number, number]> = {
  "Colonia Centro": [42, 33],
  UJAT: [64, 70],
  "Colonia Sur": [73, 83],
  Esmeralda: [26, 72],
  "Las Flores": [55, 25],
  Guadalupe: [35, 55],
  Miramar: [70, 40],
  "San Fernando": [20, 45],
  "Carlos A. Madrazo": [58, 55],
  "El Manguito": [80, 30],
  "La Esperanza": [30, 80],
  "José María Pino Suárez": [50, 68],
};

const COLONY_DISTANCES: Record<string, number> = {
  "Colonia Centro": 300,
  UJAT: 750,
  "Colonia Sur": 1050,
  Esmeralda: 450,
  "Las Flores": 500,
  Guadalupe: 650,
  Miramar: 800,
  "San Fernando": 550,
  "Carlos A. Madrazo": 700,
  "El Manguito": 900,
  "La Esperanza": 1000,
  "José María Pino Suárez": 850,
};

export function getResourceMapPosition(resource: Resource, index: number): [number, number] {
  if (FIXED_PIN_POSITIONS[resource.id]) {
    return FIXED_PIN_POSITIONS[resource.id];
  }
  const base = COLONY_COORDS[resource.colony] ?? [50, 50];
  const offsetX = ((index % 3) - 1) * 7;
  const offsetY = (Math.floor(index / 3) % 2 === 0 ? -1 : 1) * 5;
  return [
    Math.min(86, Math.max(14, base[0] + offsetX)),
    Math.min(84, Math.max(18, base[1] + offsetY)),
  ];
}

export function getDefaultDistanceForColony(colony: string): number {
  return COLONY_DISTANCES[colony] ?? 400;
}

export function getSuggestedMeetingPoint(colony: string): string {
  if (colony === "UJAT") return "Explanada UJAT";
  if (colony === "Esmeralda") return "Parque de la Colonia Esmeralda";
  if (colony === "Colonia Sur") return "Plaza Sur de Cunduacán";
  if (colony === "Las Flores") return "Parque de Las Flores";
  if (colony === "Guadalupe") return "Iglesia de Guadalupe";
  if (colony === "Miramar") return "Esquina de Miramar y Av. Principal";
  if (colony === "San Fernando") return "Cancha de San Fernando";
  if (colony === "Carlos A. Madrazo") return "Entrada Col. Madrazo";
  if (colony === "El Manguito") return "Tienda de la esquina El Manguito";
  if (colony === "La Esperanza") return "Parque de La Esperanza";
  if (colony === "José María Pino Suárez") return "Plaza Pino Suárez";
  return "Parque Central de Cunduacán";
}

export function getFirstName(fullName: string): string {
  const clean = fullName.trim();
  if (!clean) return "Vecino";
  return clean.split(/\s+/)[0];
}

export function getUserInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CX";
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function buildWhatsAppUrl(resource: Resource): string {
  const message = `¡Hola ${resource.owner}! Vi tu recurso "${resource.title}" en CercaX y me interesa. ¿Está disponible?`;
  const digits = resource.ownerPhone?.replace(/\D/g, "") ?? "";
  const phonePrefix = digits.length === 10 ? `52${digits}` : "";
  return `https://wa.me/${phonePrefix}?text=${encodeURIComponent(message)}`;
}

export function normalizeAgreementMode(resourceMode: string): string {
  if (resourceMode === "Efectivo") return "Efectivo contra entrega";
  return resourceMode || "Préstamo gratuito";
}

export function loadStoredResources(): Resource[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.resources);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.resources, JSON.stringify(INITIAL_RESOURCES));
      return INITIAL_RESOURCES;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    localStorage.setItem(STORAGE_KEYS.resources, JSON.stringify(INITIAL_RESOURCES));
    return INITIAL_RESOURCES;
  } catch {
    return INITIAL_RESOURCES;
  }
}

export function loadStoredAgreements(): Agreement[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.agreements);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function loadStoredUser(): UserProfile {
  try {
    localStorage.removeItem(STORAGE_KEYS.user);
    const raw = sessionStorage.getItem(STORAGE_KEYS.user);
    if (!raw) return DEFAULT_USER;
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    if (!parsed || typeof parsed.name !== "string" || !parsed.name.trim()) {
      return DEFAULT_USER;
    }
    return {
      name: parsed.name.trim(),
      email: typeof parsed.email === "string" ? parsed.email : "",
      phone: typeof parsed.phone === "string" ? parsed.phone : "",
      registered: Boolean(parsed.registered),
    };
  } catch {
    return DEFAULT_USER;
  }
}

export function loadStoredTheme(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEYS.theme) === "dark";
  } catch {
    return false;
  }
}

export function loadStoredAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.accounts);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function loadStoredPlan(): PlanTier {
  try {
    return localStorage.getItem(STORAGE_KEYS.plan) === "plus" ? "plus" : "free";
  } catch {
    return "free";
  }
}

export function loadStoredFeaturedIds(): number[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.featuredIds);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is number => typeof id === "number") : [];
  } catch {
    return [];
  }
}

export function isOwnResource(resource: Resource, user: UserProfile): boolean {
  if (!user.registered) return false;
  if (resource.ownerId && user.id) {
    return resource.ownerId === user.id;
  }
  if (resource.ownerEmail && user.email) {
    return resource.ownerEmail.toLowerCase() === user.email.toLowerCase();
  }
  return Boolean(resource.isUserCreated && resource.owner === user.name);
}

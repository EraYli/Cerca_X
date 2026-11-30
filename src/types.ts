export const CATEGORIES = ["Todos", "Objetos y Herramientas", "Espacios", "Conocimientos"] as const;

export const PUBLISH_CATEGORIES = ["Objetos y Herramientas", "Espacios", "Conocimientos"] as const;

export const COLONIES = [
  "Colonia Centro",
  "UJAT",
  "Colonia Sur",
  "Esmeralda",
  "Las Flores",
  "Guadalupe",
  "Miramar",
  "San Fernando",
  "Carlos A. Madrazo",
  "El Manguito",
  "La Esperanza",
  "José María Pino Suárez",
] as const;

export const RESOURCE_MODES = [
  "Préstamo gratuito",
  "Intercambio",
  "Renta por día",
  "Renta por hora",
  "Efectivo",
  "Transferencia SPEI",
  "Donación",
] as const;

export const STORAGE_KEYS = {
  user: "cercax-user",
  accounts: "cercax-accounts",
  resources: "cercax-resources",
  agreements: "cercax-agreements",
  theme: "cercax-theme",
  plan: "cercax-plan",
  featuredIds: "cercax-featured-ids",
} as const;

export type PlanTier = "free" | "plus";

export type AppView =
  | "Explorar"
  | "Mapa"
  | "Publicar"
  | "Mis Publicaciones"
  | "Mis Acuerdos"
  | "Planes"
  | "Perfil";
export type ModalType =
  | ""
  | "agreement"
  | "detail"
  | "signup"
  | "rating"
  | "community"
  | "cancel"
  | "reject";

export interface Resource {
  id: number;
  title: string;
  category: string;
  description: string;
  owner: string;
  ownerId?: string;
  ownerEmail?: string;
  ownerPhone?: string;
  initials: string;
  distance: number;
  colony: string;
  mode: string;
  image: string;
  rating: string;
  isUserCreated?: boolean;
  featured?: boolean;
  ownerPlan?: PlanTier;
}

export type AgreementStatus = "pendiente" | "aceptado" | "rechazado" | "cancelado";

export interface Agreement {
  id: number;
  requesterId?: string;
  requesterName?: string;
  resource: Resource;
  mode: string;
  meeting: string;
  date: string;
  status?: AgreementStatus;
  cancelReason?: string;
  done: boolean;
  rating?: number;
  ownerRating?: number;
}

export interface UserProfile {
  id?: string;
  name: string;
  email: string;
  phone: string;
  registered: boolean;
}

export interface StoredAccount {
  id: number;
  name: string;
  email: string;
  phone: string;
  password: string;
}

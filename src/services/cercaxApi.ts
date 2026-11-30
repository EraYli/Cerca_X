import { User } from "@supabase/supabase-js";
import { getDefaultDistanceForColony, getUserInitials } from "../data/initialResources";
import { supabase } from "../lib/supabase";
import { Agreement, AgreementStatus, PlanTier, Resource, UserProfile } from "../types";

interface ResourceRow {
  id: number;
  owner_id: string;
  owner_name: string;
  owner_email: string;
  owner_phone: string;
  initials: string;
  title: string;
  category: string;
  description: string;
  colony: string;
  distance: number;
  mode: string;
  image_url: string;
  rating: string;
  is_featured?: boolean;
  owner_plan?: string;
}

interface AgreementRow {
  id: number;
  requester_id?: string;
  requester_name?: string;
  resource_snapshot: Resource;
  mode: string;
  meeting: string;
  date_label: string;
  status?: AgreementStatus;
  cancel_reason?: string;
  done: boolean;
  rating: number | null;
  owner_rating?: number | null;
}

export function translateSupabaseError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error ?? "");
  const lower = message.toLowerCase();

  if (lower.includes("invalid login credentials")) {
    return "Correo o contraseña incorrectos.";
  }
  if (lower.includes("user already registered") || lower.includes("already been registered")) {
    return "Ya existe una cuenta registrada con este correo.";
  }
  if (lower.includes("email not confirmed")) {
    return "Confirma tu correo electrónico antes de iniciar sesión (revisa tu bandeja o desactiva confirmación en Supabase).";
  }
  if (lower.includes("password should be at least")) {
    return "La contraseña debe tener al menos 6 caracteres.";
  }
  if (lower.includes("failed to fetch") || lower.includes("network")) {
    return "No se pudo conectar con Supabase. Verifica tu conexión a internet y las claves en .env.local.";
  }
  if (lower.includes("database error saving new user") || lower.includes("unexpected_failure")) {
    return "Error interno al crear la cuenta. Intenta de nuevo.";
  }
  if (lower.includes("email signups are disabled")) {
    return "El registro por email está desactivado. Actívalo en Supabase → Auth → Providers → Email.";
  }
  return message || "Ocurrió un error al comunicarse con Supabase.";
}

function mapResourceRow(row: ResourceRow): Resource {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    description: row.description,
    owner: row.owner_name,
    ownerId: row.owner_id,
    ownerEmail: row.owner_email,
    ownerPhone: row.owner_phone,
    initials: row.initials,
    distance: row.distance,
    colony: row.colony,
    mode: row.mode,
    image: row.image_url,
    rating: row.rating,
    isUserCreated: true,
    featured: Boolean(row.is_featured),
    ownerPlan: row.owner_plan === "plus" ? "plus" : "free",
  };
}

function mapAgreementRow(row: AgreementRow): Agreement {
  return {
    id: row.id,
    requesterId: row.requester_id,
    requesterName: row.requester_name,
    resource: row.resource_snapshot,
    mode: row.mode,
    meeting: row.meeting,
    date: row.date_label,
    status: row.status ?? "pendiente",
    cancelReason: row.cancel_reason || undefined,
    done: row.done,
    rating: row.rating ?? undefined,
    ownerRating: row.owner_rating ?? undefined,
  };
}

export async function mapAuthUserToProfile(authUser: User): Promise<UserProfile> {
  const fallbackName =
    typeof authUser.user_metadata?.name === "string" && authUser.user_metadata.name.trim()
      ? authUser.user_metadata.name.trim()
      : (authUser.email?.split("@")[0] ?? "Vecino");
  const fallbackPhone =
    typeof authUser.user_metadata?.phone === "string" ? authUser.user_metadata.phone : "";

  if (!supabase) {
    return {
      id: authUser.id,
      name: fallbackName,
      email: authUser.email ?? "",
      phone: fallbackPhone,
      registered: true,
    };
  }

  const { data } = await supabase
    .from("profiles")
    .select("name, email, phone")
    .eq("id", authUser.id)
    .maybeSingle();

  return {
    id: authUser.id,
    name: data?.name || fallbackName,
    email: data?.email || authUser.email || "",
    phone: data?.phone || fallbackPhone,
    registered: true,
  };
}

export async function cloudGetCurrentUser(): Promise<UserProfile | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  return mapAuthUserToProfile(data.user);
}

export async function cloudSignIn(email: string, password: string): Promise<UserProfile> {
  if (!supabase) throw new Error("Supabase no está configurado.");
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    throw new Error(translateSupabaseError(error));
  }
  return mapAuthUserToProfile(data.user);
}

export async function cloudSignUp(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
}): Promise<{ user: UserProfile | null; needsEmailConfirmation: boolean }> {
  if (!supabase) throw new Error("Supabase no está configurado.");
  const { data, error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      data: {
        name: input.name,
        phone: input.phone,
      },
    },
  });

  if (error) {
    throw new Error(translateSupabaseError(error));
  }

  if (!data.session || !data.user) {
    return { user: null, needsEmailConfirmation: true };
  }

  await supabase.from("profiles").upsert({
    id: data.user.id,
    name: input.name,
    email: input.email,
    phone: input.phone,
  });

  return {
    user: {
      id: data.user.id,
      name: input.name,
      email: input.email,
      phone: input.phone,
      registered: true,
    },
    needsEmailConfirmation: false,
  };
}

export async function cloudSignOut(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function cloudUpdateProfile(user: UserProfile): Promise<UserProfile> {
  if (!supabase || !user.id) throw new Error("Sesión no válida.");
  const { error: authError } = await supabase.auth.updateUser({
    data: { name: user.name, phone: user.phone },
  });
  if (authError) throw new Error(translateSupabaseError(authError));

  const { error: profileError } = await supabase.from("profiles").upsert({
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
  });
  if (profileError) throw new Error(translateSupabaseError(profileError));

  return user;
}

export async function cloudFetchResources(): Promise<Resource[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("resources")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(translateSupabaseError(error));
  return ((data as ResourceRow[]) || []).map(mapResourceRow);
}

export async function cloudCreateResource(input: {
  title: string;
  category: string;
  description: string;
  colony: string;
  mode: string;
  photoFile: File | null;
  photoDataUrl: string;
  featured?: boolean;
  ownerPlan?: PlanTier;
  user: UserProfile;
}): Promise<Resource> {
  if (!supabase || !input.user.id) throw new Error("Inicia sesión para publicar en la nube.");

  let imageUrl = input.photoDataUrl;
  if (input.photoFile) {
    const ext =
      input.photoFile.name
        .split(".")
        .pop()
        ?.replace(/[^a-zA-Z0-9]/g, "") || "jpg";
    const filePath = `${input.user.id}/${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("resource-photos")
      .upload(filePath, input.photoFile, { upsert: false });

    if (uploadError) {
      throw new Error(`No se pudo subir la imagen: ${translateSupabaseError(uploadError)}`);
    }

    const { data: publicUrlData } = supabase.storage.from("resource-photos").getPublicUrl(filePath);
    imageUrl = publicUrlData.publicUrl;
  }

  const { data, error } = await supabase
    .from("resources")
    .insert({
      owner_id: input.user.id,
      owner_name: input.user.name,
      owner_email: input.user.email,
      owner_phone: input.user.phone,
      initials: getUserInitials(input.user.name),
      title: input.title,
      category: input.category,
      description: input.description,
      colony: input.colony,
      distance: getDefaultDistanceForColony(input.colony),
      mode: input.mode,
      image_url: imageUrl,
      rating: "Nuevo",
      is_featured: Boolean(input.featured),
      owner_plan: input.ownerPlan ?? "free",
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(translateSupabaseError(error));
  }

  return mapResourceRow(data as ResourceRow);
}

export async function cloudDeleteResource(resourceId: number): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from("resources").delete().eq("id", resourceId);
  if (error) throw new Error(translateSupabaseError(error));
}

export async function cloudUpdateResource(
  resourceId: number,
  patch: { is_featured?: boolean; owner_plan?: PlanTier },
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from("resources").update(patch).eq("id", resourceId);
  if (error) throw new Error(translateSupabaseError(error));
}

export async function cloudUpdateUserResourcesPlan(
  ownerId: string,
  ownerPlan: PlanTier,
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from("resources")
    .update({ owner_plan: ownerPlan })
    .eq("owner_id", ownerId);
  if (error) throw new Error(translateSupabaseError(error));
}

export async function cloudFetchAgreements(_userId: string): Promise<Agreement[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("agreements")
    .select(
      "id, requester_id, requester_name, resource_snapshot, mode, meeting, date_label, status, cancel_reason, done, rating, owner_rating",
    )
    .order("created_at", { ascending: false });

  if (error) throw new Error(translateSupabaseError(error));
  return ((data as AgreementRow[]) || []).map(mapAgreementRow);
}

export async function cloudCreateAgreement(input: {
  userId: string;
  requesterName: string;
  resource: Resource;
  mode: string;
  meeting: string;
}): Promise<Agreement> {
  if (!supabase) throw new Error("Supabase no está configurado.");
  const dateLabel = new Date().toLocaleString("es-MX");
  const { data, error } = await supabase
    .from("agreements")
    .insert({
      requester_id: input.userId,
      requester_name: input.requesterName,
      resource_id: input.resource.id,
      resource_snapshot: input.resource,
      mode: input.mode,
      meeting: input.meeting,
      date_label: dateLabel,
      status: "pendiente",
      done: false,
    })
    .select(
      "id, requester_id, requester_name, resource_snapshot, mode, meeting, date_label, status, cancel_reason, done, rating, owner_rating",
    )
    .single();

  if (error || !data) {
    throw new Error(translateSupabaseError(error));
  }

  return mapAgreementRow(data as AgreementRow);
}

export async function cloudUpdateAgreement(
  agreementId: number,
  patch: {
    done?: boolean;
    rating?: number;
    owner_rating?: number;
    status?: AgreementStatus;
    cancel_reason?: string;
  },
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from("agreements").update(patch).eq("id", agreementId);
  if (error) throw new Error(translateSupabaseError(error));
}

export async function cloudDeleteAgreement(agreementId: number): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from("agreements").delete().eq("id", agreementId);
  if (error) throw new Error(translateSupabaseError(error));
}

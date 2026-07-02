"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

/** Create a new interview session for a problem and jump into it. */
export async function startSession(problemId: string) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Resume an existing active session for this problem instead of stacking new ones.
  const { data: existing } = await supabase
    .from("sessions")
    .select("id")
    .eq("user_id", user.id)
    .eq("problem_id", problemId)
    .eq("status", "active")
    .order("started_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (existing) redirect(`/session/${existing.id}`);

  const { data, error } = await supabase
    .from("sessions")
    .insert({ user_id: user.id, problem_id: problemId, status: "active", mode: "interview" })
    .select("id")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Could not create session");
  }

  redirect(`/session/${data.id}`);
}

export interface UpdateProfileState {
  ok: boolean;
  message: string;
}

export async function updateProfile(
  _prev: UpdateProfileState,
  formData: FormData
): Promise<UpdateProfileState> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const fullName = String(formData.get("full_name") ?? "").trim();
  const targetRole = String(formData.get("target_role") ?? "").trim();
  const preferredLanguage = String(formData.get("preferred_language") ?? "python");

  if (!["python", "javascript"].includes(preferredLanguage)) {
    return { ok: false, message: "Unsupported language." };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: fullName || null,
      target_role: targetRole || null,
      preferred_language: preferredLanguage,
    })
    .eq("id", user.id);

  if (error) return { ok: false, message: error.message };

  revalidatePath("/settings");
  revalidatePath("/dashboard");
  return { ok: true, message: "Preferences saved." };
}

export async function signOut() {
  const supabase = createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

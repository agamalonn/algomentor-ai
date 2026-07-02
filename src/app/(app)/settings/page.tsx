import { createClient } from "@/lib/supabase/server";
import { SettingsForm } from "@/components/settings/settings-form";
import type { Profile } from "@/lib/types";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data } = await supabase.from("profiles").select("*").eq("id", user!.id).single();
  const profile = (data ?? {
    id: user!.id,
    full_name: null,
    target_role: null,
    preferred_language: "python",
    created_at: new Date().toISOString(),
  }) as Profile;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your preferences shape how the interviewer coaches you.
        </p>
      </div>
      <SettingsForm profile={profile} email={user!.email ?? ""} />
    </div>
  );
}

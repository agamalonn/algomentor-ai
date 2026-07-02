"use client";

import * as React from "react";
import { useFormState, useFormStatus } from "react-dom";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateProfile, type UpdateProfileState } from "@/lib/actions";
import { LANGUAGE_LABELS, LANGUAGES, type Profile } from "@/lib/types";

const INITIAL_STATE: UpdateProfileState = { ok: false, message: "" };

function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
      Save preferences
    </Button>
  );
}

export function SettingsForm({ profile, email }: { profile: Profile; email: string }) {
  const [state, formAction] = useFormState(updateProfile, INITIAL_STATE);
  const [language, setLanguage] = React.useState(profile.preferred_language ?? "python");

  React.useEffect(() => {
    if (!state.message) return;
    if (state.ok) toast.success(state.message);
    else toast.error(state.message);
  }, [state]);

  return (
    <form action={formAction}>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Profile</CardTitle>
          <CardDescription>Used to personalize your interview sessions and reports.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-1.5">
            <Label>Email</Label>
            <Input value={email} disabled />
            <p className="text-xs text-muted-foreground">Your sign-in email can&apos;t be changed here.</p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="full_name">Full name</Label>
            <Input
              id="full_name"
              name="full_name"
              defaultValue={profile.full_name ?? ""}
              placeholder="Ada Lovelace"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="target_role">Target role</Label>
            <Input
              id="target_role"
              name="target_role"
              defaultValue={profile.target_role ?? ""}
              placeholder="e.g. Backend Engineer at a FAANG company"
            />
            <p className="text-xs text-muted-foreground">
              The interviewer calibrates its expectations and follow-ups to this.
            </p>
          </div>

          <div className="space-y-1.5">
            <Label>Preferred language</Label>
            <input type="hidden" name="preferred_language" value={language} />
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger className="w-full sm:w-[220px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LANGUAGES.map((lang) => (
                  <SelectItem key={lang} value={lang}>
                    {LANGUAGE_LABELS[lang]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              New sessions open the editor with this language&apos;s starter code.
            </p>
          </div>

          <SaveButton />
        </CardContent>
      </Card>
    </form>
  );
}

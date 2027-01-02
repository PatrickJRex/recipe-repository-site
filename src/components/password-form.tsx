"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { Icon } from "@/components/icon";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { postJson } from "@/lib/post-json";

export function PasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const [refreshing, startTransition] = useTransition();
  const busy = checking || refreshing;

  async function unlock(event: FormEvent) {
    event.preventDefault();
    setChecking(true);
    setError("");
    const result = await postJson("/api/session", { password });
    if (result.ok) startTransition(() => router.refresh());
    else setError(result.error);
    setChecking(false);
  }

  return (
    <Card className="w-full max-w-sm">
      <CardContent>
        <form onSubmit={unlock} className="flex flex-col gap-4">
          <div className="flex items-center gap-2 font-medium">
            <Icon icon="fa-solid fa-lock" className="size-4 text-primary" aria-hidden />
            Adding and editing needs the password.
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="editor-password">Password</Label>
            <Input
              id="editor-password"
              type="password"
              autoComplete="current-password"
              className="h-10"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={error ? true : undefined}
              required
            />
          </div>
          {error && (
            <Alert variant="destructive">
              <Icon icon="fa-solid fa-triangle-exclamation" aria-hidden />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <Button
            type="submit"
            size="lg"
            className="h-10"
            disabled={!password || busy}
          >
            {busy ? "Checking…" : "Unlock editor"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

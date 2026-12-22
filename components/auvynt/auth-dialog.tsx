"use client";

import React, { useId, useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff } from "lucide-react";
import { useAuvynt } from "@/components/auvynt/auvynt-provider";
import { useApiStore } from "@/lib/api/store";
import { loginSchema, registerSchema } from "@/lib/api/schemas";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const authFormSchema = z.object({
  // This shared form schema also runs for sign-in, where the name field is
  // intentionally absent. Registration enforces the required name below.
  name: z.string().trim().max(120).optional(),
  // Sign-in does not render or submit a username. Registration validates it
  // with registerSchema when the form is submitted.
  username: z.string().trim().optional(),
  email: z.string().trim().email("Enter a valid email address.").max(254),
  password: z.string().max(128).optional(),
});
type AuthForm = z.infer<typeof authFormSchema>;

export function AuthDialog() {
  const { authModal, closeAuthModal, openAuthModal } = useAuvynt();
  const authenticate = useApiStore((store) => store.authenticate);
  const pending = useApiStore((store) => store.pending);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [resetSent, setResetSent] = useState(false);
  const form = useForm<AuthForm>({ resolver: zodResolver(authFormSchema) as Resolver<AuthForm>, mode: "onBlur", defaultValues: { name: "", username: "", email: "", password: "" } });

  const emailId = useId();
  const nameId = useId();
  const passwordId = useId();
  const errorId = useId();

  const handleSubmit = form.handleSubmit(async (values) => {
    setError("");
    if (authModal.mode === "reset") {
      setResetSent(true);
      return;
    }
    const payload = authModal.mode === "signup"
      ? { email: values.email, username: values.username ?? "", password: values.password ?? "", fullName: values.name ?? "" }
      : { email: values.email, password: values.password ?? "" };
    const validated = authModal.mode === "signup" ? registerSchema.safeParse(payload) : loginSchema.safeParse(payload);
    if (!validated.success) {
      setError(validated.error.issues.map((issue) => issue.message).join(" "));
      return;
    }
    try {
      await authenticate(authModal.mode === "signup" ? "register" : "login", validated.data as Record<string, string>);
      form.reset();
      closeAuthModal();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Authentication failed.");
    }
  });

  return (
    <Dialog
      open={authModal.open}
      onOpenChange={(open) => {
        if (!open) {
          setError("");
          setResetSent(false);
          closeAuthModal();
        }
      }}
    >
      <DialogContent className="rounded-2xl border border-border bg-background p-5 shadow-2xl sm:max-w-md sm:p-6">
        <DialogHeader className="gap-2 pr-7">
          <DialogTitle className="text-xl font-semibold tracking-tight">
            {authModal.mode === "signin" && "Sign in to Auvynt"}
            {authModal.mode === "signup" && "Create your Auvynt account"}
            {authModal.mode === "reset" && "Reset your password"}
          </DialogTitle>
          <DialogDescription>
            {authModal.mode === "signin" &&
              "Access your RSVPs, eCinema watch rooms, and digital gifts."}
            {authModal.mode === "signup" &&
              "Start discovering events, hosting watch rooms, and sending gifts."}
            {authModal.mode === "reset" &&
              "Password recovery is unavailable in this API version. This screen is a local preview and will not send an email."}
          </DialogDescription>
        </DialogHeader>

        {resetSent ? (
          <div className="space-y-4 pt-2">
            <div
              role="status"
              className="rounded-xl border border-[#63dc38]/60 bg-[#edf9e8] p-4 text-sm text-[#14360a]"
            >
              No message was sent. Password recovery is not available yet for{" "}
              <span className="font-medium">{form.getValues("email")}</span>.
            </div>
            <Button
              type="button"
              onClick={() => {
                setResetSent(false);
                openAuthModal("signin");
              }}
              className="h-11 w-full rounded-full bg-foreground text-background"
            >
              Return to Sign In
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5 pt-1 sm:space-y-4" noValidate>
            {authModal.mode === "signup" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor={nameId}>Full name</Label>
                  <Input
                    id={nameId}
                    type="text"
                    autoComplete="name"
                    placeholder="Your full name"
                    {...form.register("name")}
                    className="h-10 rounded-xl border-input shadow-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`${nameId}-username`}>Username</Label>
                  <Input id={`${nameId}-username`} autoComplete="username" placeholder="username" {...form.register("username")} className="h-10 rounded-xl border-input shadow-none" />
                  {form.formState.errors.username && <p className="text-xs text-destructive">{form.formState.errors.username.message}</p>}
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor={emailId}>Email address</Label>
              <Input
                id={emailId}
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                {...form.register("email")}
                spellCheck={false}
                required
                placeholder="you@domain.com"
                aria-invalid={error ? "true" : undefined}
                aria-describedby={error ? errorId : undefined}
                className="h-10 rounded-xl border-input shadow-none"
              />
            </div>

            {authModal.mode !== "reset" && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor={passwordId}>Password</Label>
                  {authModal.mode === "signin" && (
                    <button
                      type="button"
                      onClick={() => openAuthModal("reset")}
                      className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Input
                    id={passwordId}
                    type={showPassword ? "text" : "password"}
                    autoComplete={
                      authModal.mode === "signup"
                        ? "new-password"
                        : "current-password"
                    }
                    minLength={authModal.mode === "signup" ? 12 : undefined}
                    {...form.register("password")}
                    required
                    placeholder={authModal.mode === "signup" ? "At least 12 characters" : "Your password"}
                    className="h-10 rounded-xl border-input pr-11 shadow-none"
                  />
                  <button
                    type="button"
                    aria-pressed={showPassword}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" aria-hidden="true" />
                    ) : (
                      <Eye className="size-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            )}

            {error && (
              <p
                id={errorId}
                role="alert"
                className="text-sm font-medium text-destructive"
              >
                {error}
              </p>
            )}

            {Object.values(form.formState.errors).map((fieldError) => fieldError?.message).filter(Boolean).map((message) => (
              <p key={message} role="alert" className="text-xs text-destructive">{message}</p>
            ))}

            <Button
              type="submit"
              disabled={pending}
              className="h-10 w-full rounded-full bg-foreground text-sm font-medium text-background shadow-none hover:bg-foreground/90"
            >
              {authModal.mode === "signin" && (pending ? "Signing in…" : "Sign In")}
              {authModal.mode === "signup" && (pending ? "Creating account…" : "Create Account")}
              {authModal.mode === "reset" && "Send Reset Link"}
            </Button>

            <div className="flex items-center justify-center gap-2 pt-1 text-xs text-muted-foreground">
              {authModal.mode === "signin" ? (
                <>
                  <span>New to Auvynt?</span>
                  <button
                    type="button"
                    onClick={() => openAuthModal("signup")}
                    className="font-semibold text-foreground underline-offset-4 hover:underline"
                  >
                    Get Started Free
                  </button>
                </>
              ) : (
                <>
                  <span>Already have an account?</span>
                  <button
                    type="button"
                    onClick={() => openAuthModal("signin")}
                    className="font-semibold text-foreground underline-offset-4 hover:underline"
                  >
                    Sign In
                  </button>
                </>
              )}
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

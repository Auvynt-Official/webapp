"use client";

import React, { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useAuvynt } from "@/components/auvynt/auvynt-provider";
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

export function AuthDialog() {
  const { authModal, closeAuthModal, openAuthModal, signIn } = useAuvynt();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [resetSent, setResetSent] = useState(false);

  const emailId = useId();
  const nameId = useId();
  const passwordId = useId();
  const errorId = useId();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (authModal.mode === "reset") {
      setResetSent(true);
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    signIn(email.trim(), authModal.mode === "signup" ? name : undefined);
    setPassword("");
  };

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
      <DialogContent className="rounded-2xl border border-border bg-background p-6 shadow-none sm:max-w-md">
        <DialogHeader>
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
              "Enter your account email and we will send a verification link."}
          </DialogDescription>
        </DialogHeader>

        {resetSent ? (
          <div className="space-y-4 pt-2">
            <div
              role="status"
              className="rounded-xl border border-[#63dc38]/60 bg-[#edf9e8] p-4 text-sm text-[#14360a]"
            >
              Verification and password reset instructions have been prepared for{" "}
              <span className="font-medium">{email}</span>.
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
          <form onSubmit={handleSubmit} className="space-y-4 pt-2" noValidate>
            {authModal.mode === "signup" && (
              <div className="space-y-1.5">
                <Label htmlFor={nameId}>Full name</Label>
                <Input
                  id={nameId}
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Maya Lin"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-11 rounded-xl border-input shadow-none"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor={emailId}>Email address</Label>
              <Input
                id={emailId}
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                required
                placeholder="you@domain.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError("");
                }}
                aria-invalid={error ? "true" : undefined}
                aria-describedby={error ? errorId : undefined}
                className="h-11 rounded-xl border-input shadow-none"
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
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={
                      authModal.mode === "signup"
                        ? "new-password"
                        : "current-password"
                    }
                    minLength={8}
                    required
                    placeholder="At least 8 characters"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError("");
                    }}
                    className="h-11 rounded-xl border-input pr-11 shadow-none"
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

            <Button
              type="submit"
              className="h-11 w-full rounded-full bg-foreground text-sm font-medium text-background shadow-none hover:bg-foreground/90"
            >
              {authModal.mode === "signin" && "Sign In"}
              {authModal.mode === "signup" && "Create Account"}
              {authModal.mode === "reset" && "Send Reset Link"}
            </Button>

            {authModal.mode === "signin" && (
              <Button
                type="button"
                variant="outline"
                onClick={() => signIn("maya.lin@auvynt.io", "Maya Lin")}
                className="h-10 w-full rounded-full border-border text-xs font-medium shadow-none"
              >
                Continue as Demo Organizer (Maya Lin)
              </Button>
            )}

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

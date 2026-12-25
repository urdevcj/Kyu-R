import { useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { resetPassword } from "@/services/auth.service";
import { ROUTES } from "@/utils/constants";
import { validateEmail } from "@/utils/validators";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import ErrorMessage from "@/components/ui/ErrorMessage";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [formError, setFormError] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    const validationError = validateEmail(email);
    setEmailError(validationError ?? "");
    setFormError("");
    if (validationError) return;

    setLoading(true);
    try {
      await resetPassword(email.trim());
      setSent(true);
    } catch (error) {
      // Keep account-existence details out of the UI.
      if (error?.code === "auth/user-not-found" || error?.code === "auth/invalid-email") {
        setSent(true);
      } else if (error?.code === "auth/too-many-requests") {
        setFormError("Too many requests. Please wait a little before trying again.");
      } else {
        setFormError("We couldn't send a reset email right now. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md space-y-7">
      <Head><title>Reset your password · Kyu-R</title><meta name="description" content="Request a secure password reset link for your Kyu-R account." /></Head>
      <div className="space-y-1">
        <h1 className="md3-headline-medium text-[var(--md-sys-color-on-surface)]">
          Forgot your password?
        </h1>
        <p className="text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
          Enter your account email and we'll send a reset link.
        </p>
      </div>

      {formError && <ErrorMessage variant="banner" message={formError} />}

      {sent ? (
        <div role="status" aria-live="polite" className="space-y-4">
          <div className="rounded-[var(--md-sys-shape-corner-large)] border border-[#b8dfc2] bg-[#e8f5eb] px-4 py-4 text-sm text-[#14532d] dark:border-[#285c3c] dark:bg-[#123522] dark:text-[#a7e0b8]">
            <p className="font-semibold">Check your inbox</p>
            <p className="mt-1">
              If an account exists for {email.trim()}, we'll send a reset link. Check your spam folder too.
            </p>
          </div>
          <Button type="button" variant="primary" size="md" fullWidth onClick={() => { setSent(false); setEmailError(""); }}>
            Try another email
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Input
            id="recovery-email"
            label="Email"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(event) => { setEmail(event.target.value); setEmailError(""); setFormError(""); }}
            error={emailError}
            disabled={loading}
            fullWidth
          />
          <Button type="submit" variant="primary" size="md" fullWidth loading={loading} disabled={loading}>
            Send reset link
          </Button>
        </form>
      )}

      <p className="text-center text-sm text-[var(--md-sys-color-on-surface-variant)]">
        Remembered your password?{" "}
        <Link href={ROUTES.LOGIN} className="font-medium text-[var(--md-sys-color-primary)] transition-colors hover:underline focus-visible:outline-none focus-visible:underline">
          Back to log in
        </Link>
      </p>
    </div>
  );
}

ForgotPasswordPage.layout = "auth";

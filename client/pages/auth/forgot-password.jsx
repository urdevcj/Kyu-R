import { useState } from "react";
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
    <div className="w-full space-y-6 sm:space-y-7">
      <header className="space-y-2">
        <p className="text-sm font-semibold text-[var(--md-sys-color-primary)]">
          Account recovery
        </p>
        <h1 className="md3-headline-medium text-[var(--md-sys-color-on-surface)]">
          Reset your password
        </h1>
        <p className="text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
          Enter the email address linked to your Kyu-R account. We'll send instructions if it matches an account.
        </p>
      </header>

      {formError && <ErrorMessage variant="banner" message={formError} />}

      {sent ? (
        <section
          role="status"
          aria-live="polite"
          className="space-y-4 rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-secondary-container)] p-4 text-[var(--md-sys-color-on-secondary-container)]"
        >
          <div className="space-y-1">
            <h2 className="text-base font-semibold">Check your inbox</h2>
            <p className="text-sm leading-6">
              If an account exists for <strong>{email.trim()}</strong>, you'll receive an email with instructions to reset your password. Check your spam folder too.
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="md"
            fullWidth
            onClick={() => {
              setSent(false);
              setEmailError("");
              setFormError("");
            }}
          >
            Try another email
          </Button>
        </section>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <Input
            id="recovery-email"
            label="Email"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setEmailError("");
            }}
            error={emailError}
            disabled={loading}
            fullWidth
          />
          <Button
            type="submit"
            variant="primary"
            size="md"
            fullWidth
            loading={loading}
            disabled={loading}
          >
            Send reset link
          </Button>
        </form>
      )}

      <p className="text-center text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
        Remember your password?{" "}
        <Link
          href={ROUTES.LOGIN}
          className="font-semibold text-[var(--md-sys-color-primary)] transition-colors hover:underline focus-visible:outline-none focus-visible:underline"
        >
          Back to sign in
        </Link>
      </p>
    </div>
  );
}

ForgotPasswordPage.layout = "auth";

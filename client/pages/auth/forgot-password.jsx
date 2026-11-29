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
    <div className="w-full max-w-sm space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-50">
          Forgot your password?
        </h1>
        <p className="text-sm leading-6 text-neutral-500 dark:text-neutral-400">
          Enter the email address associated with your Kyu-R account. We'll send you a link to reset your password.
        </p>
      </div>

      {formError && <ErrorMessage variant="banner" message={formError} />}

      {sent ? (
        <div role="status" aria-live="polite" className="space-y-4">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
            <p className="font-semibold">Check your inbox</p>
            <p className="mt-1">
              If an account exists for {email.trim()}, you'll receive an email with instructions to reset your password. Check your spam folder too.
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
            onChange={(event) => { setEmail(event.target.value); setEmailError(""); }}
            error={emailError}
            disabled={loading}
            fullWidth
          />
          <Button type="submit" variant="primary" size="md" fullWidth loading={loading} disabled={loading}>
            Send reset link
          </Button>
        </form>
      )}

      <p className="text-center text-sm text-neutral-500 dark:text-neutral-400">
        Remembered your password?{" "}
        <Link href={ROUTES.LOGIN} className="font-medium text-brand hover:underline focus-visible:outline-none focus-visible:underline">
          Back to log in
        </Link>
      </p>
    </div>
  );
}

ForgotPasswordPage.layout = "auth";

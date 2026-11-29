import { useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import useAuthStore from "@/store/authStore";
import { register } from "@/services/auth.service";
import { ROUTES } from "@/utils/constants";
import {
  validateEmail,
  validatePassword,
  validateUsername,
  validateDisplayName,
} from "@/utils/validators";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import ErrorMessage from "@/components/ui/ErrorMessage";

export default function RegisterForm() {
  const router = useRouter();
  const { setUser } = useAuthStore();

  const [fields, setFields] = useState({
    displayName: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [verificationSent, setVerificationSent] = useState(false);
  const [loading, setLoading] = useState(false);

  function setField(key, value) {
    setFields((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
  }

  function validateFields() {
    const next = {};
    const displayNameErr = validateDisplayName(fields.displayName);
    const usernameErr = validateUsername(fields.username);
    const emailErr = validateEmail(fields.email);
    const passwordErr = validatePassword(fields.password);

    if (displayNameErr) next.displayName = displayNameErr;
    if (usernameErr) next.username = usernameErr;
    if (emailErr) next.email = emailErr;
    if (passwordErr) next.password = passwordErr;

    if (!fields.confirmPassword) {
      next.confirmPassword = "Please confirm your password.";
    } else if (fields.password !== fields.confirmPassword) {
      next.confirmPassword = "Passwords do not match.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!validateFields()) return;

    setFormError(null);
    setLoading(true);

    try {
      const result = await register({
        displayName: fields.displayName.trim(),
        username: fields.username.trim(),
        email: fields.email.trim(),
        password: fields.password,
      });

      if (result?.verificationRequired) {
        setVerificationSent(true);
        return;
      }

      setUser(result);
      router.push(ROUTES.DASHBOARD);
    } catch (error) {
      setFormError(error.message ?? "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full space-y-6 sm:space-y-7">
      <header className="space-y-2">
        <p className="text-sm font-semibold text-[var(--md-sys-color-primary)]">
          Create your account
        </p>
        <h1 className="md3-headline-medium text-[var(--md-sys-color-on-surface)]">
          Join Kyu-R
        </h1>
        <p className="text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
          Set up your profile to create quizzes, practice, and play with others.
        </p>
      </header>

      {formError && <ErrorMessage variant="banner" message={formError} />}

      {verificationSent ? (
        <section
          role="status"
          aria-live="polite"
          className="space-y-4 rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-secondary-container)] p-4 text-[var(--md-sys-color-on-secondary-container)]"
        >
          <div className="space-y-1">
            <h2 className="text-base font-semibold">Check your email</h2>
            <p className="text-sm leading-6">
              We sent a verification link to <strong>{fields.email.trim()}</strong>.
              Open it, then sign in to finish setting up your Kyu-R profile.
            </p>
          </div>
          <Button
            type="button"
            variant="primary"
            size="md"
            fullWidth
            onClick={() => router.push(ROUTES.LOGIN)}
          >
            Go to sign in
          </Button>
        </section>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div className="space-y-4">
            <Input
              id="register-display-name"
              label="Display name"
              type="text"
              autoComplete="name"
              value={fields.displayName}
              onChange={(event) => setField("displayName", event.target.value)}
              error={errors.displayName}
              hint="This is shown to other players."
              disabled={loading}
              fullWidth
            />

            <Input
              id="register-username"
              label="Username"
              type="text"
              autoComplete="username"
              value={fields.username}
              onChange={(event) => setField("username", event.target.value.toLowerCase())}
              error={errors.username}
              hint="Use lowercase letters, numbers, and underscores."
              disabled={loading}
              fullWidth
            />

            <Input
              id="register-email"
              label="Email"
              type="email"
              autoComplete="email"
              inputMode="email"
              value={fields.email}
              onChange={(event) => setField("email", event.target.value)}
              error={errors.email}
              disabled={loading}
              fullWidth
            />

            <Input
              id="register-password"
              label="Password"
              type="password"
              autoComplete="new-password"
              value={fields.password}
              onChange={(event) => setField("password", event.target.value)}
              error={errors.password}
              hint="Use at least 8 characters."
              disabled={loading}
              fullWidth
            />

            <Input
              id="register-confirm-password"
              label="Confirm password"
              type="password"
              autoComplete="new-password"
              value={fields.confirmPassword}
              onChange={(event) => setField("confirmPassword", event.target.value)}
              error={errors.confirmPassword}
              disabled={loading}
              fullWidth
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            fullWidth
            loading={loading}
            disabled={loading}
          >
            Create account
          </Button>
        </form>
      )}

      <p className="text-center text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
        Already have an account?{" "}
        <Link
          href={ROUTES.LOGIN}
          className="font-semibold text-[var(--md-sys-color-primary)] transition-colors hover:underline focus-visible:outline-none focus-visible:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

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
    setFields((prev) => ({ ...prev, [key]: value }));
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

  async function handleSubmit(e) {
    e.preventDefault();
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
    } catch (err) {
      setFormError(err.message ?? "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md space-y-7">
      <div className="space-y-1">
        <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-50">
          Create an account
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Join Kyu-R and start learning.
        </p>
      </div>

      {formError && (
        <ErrorMessage variant="banner" message={formError} />
      )}

      {verificationSent && (
        <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-4 text-sm text-emerald-800 shadow-sm dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
          <p className="font-semibold">Check your email to verify your account.</p>
          <p className="mt-1">We sent a verification link to {fields.email.trim()}. Open it, then sign in to finish setting up your Kyu-R profile.</p>
          <Link href={ROUTES.LOGIN} className="mt-2 inline-block font-semibold underline underline-offset-2">Go to sign in</Link>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          id="displayName"
          label="Display name"
          type="text"
          autoComplete="name"
          value={fields.displayName}
          onChange={(e) => setField("displayName", e.target.value)}
          error={errors.displayName}
          hint="This is shown to other players."
          disabled={loading || verificationSent}
          fullWidth
        />

        <Input
          id="username"
          label="Username"
          type="text"
          autoComplete="username"
          value={fields.username}
          onChange={(e) => setField("username", e.target.value.toLowerCase())}
          error={errors.username}
          hint="Lowercase letters, numbers, and underscores only."
          disabled={loading || verificationSent}
          fullWidth
        />

        <Input
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          value={fields.email}
          onChange={(e) => setField("email", e.target.value)}
          error={errors.email}
          disabled={loading || verificationSent}
          fullWidth
        />

        <Input
          id="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          value={fields.password}
          onChange={(e) => setField("password", e.target.value)}
          error={errors.password}
          hint="At least 8 characters."
          disabled={loading || verificationSent}
          fullWidth
        />

        <Input
          id="confirmPassword"
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          value={fields.confirmPassword}
          onChange={(e) => setField("confirmPassword", e.target.value)}
          error={errors.confirmPassword}
          disabled={loading || verificationSent}
          fullWidth
        />

        <Button
          type="submit"
          variant="primary"
          size="md"
          fullWidth
          loading={loading}
          disabled={loading || verificationSent}
        >
          {verificationSent ? 'Verification email sent' : 'Create account'}
        </Button>
      </form>

      <p className="text-center text-sm text-neutral-500 dark:text-neutral-400">
        Already have an account?{" "}
        <Link
          href={ROUTES.LOGIN}
          className="font-semibold text-fuchsia-700 transition-colors hover:text-violet-700 hover:underline dark:text-fuchsia-300 dark:hover:text-violet-300 focus-visible:outline-none focus-visible:underline"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}
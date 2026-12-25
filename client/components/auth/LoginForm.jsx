import { useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import useAuthStore from "@/store/authStore";
import { loginWithEmail, loginWithGoogle } from "@/services/auth.service";
import { ROUTES } from "@/utils/constants";
import { validateEmail, validatePassword } from "@/utils/validators";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Divider from "@/components/ui/Divider";
import ErrorMessage from "@/components/ui/ErrorMessage";

const GOOGLE_ICON = (
  <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
  </svg>
);

function resolveLoginRedirect(value) {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\")
  ) {
    return ROUTES.DASHBOARD;
  }

  try {
    const target = new URL(value, "https://kyu-r.invalid");
    if (target.origin !== "https://kyu-r.invalid") return ROUTES.DASHBOARD;
    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return ROUTES.DASHBOARD;
  }
}

export default function LoginForm() {
  const router = useRouter();
  const { setUser } = useAuthStore();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [emailLoading, setEmailLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const redirectTarget = resolveLoginRedirect(router.query.next);

  function validateFields() {
    const next = {};
    const emailErr = validateEmail(email);
    const passwordErr = validatePassword(password);
    if (emailErr) next.email = emailErr;
    if (passwordErr) next.password = passwordErr;
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function updateField(key, value) {
    if (key === "email") setEmail(value);
    if (key === "password") setPassword(value);
    setFormError(null);
    if (errors[key]) setErrors((current) => ({ ...current, [key]: null }));
  }

  async function handleEmailLogin(e) {
    e.preventDefault();
    if (!validateFields()) return;
    setFormError(null);
    setEmailLoading(true);
    try {
      const user = await loginWithEmail(email.trim(), password);
      setUser(user);
      router.push(redirectTarget);
    } catch (err) {
      setFormError(err.message ?? "Login failed. Please try again.");
    } finally {
      setEmailLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setFormError(null);
    setGoogleLoading(true);
    try {
      const user = await loginWithGoogle();
      setUser(user);
      router.push(redirectTarget);
    } catch (err) {
      if (err.code === "auth/popup-closed-by-user") return;
      setFormError(err.message ?? "Google sign-in failed. Please try again.");
    } finally {
      setGoogleLoading(false);
    }
  }

  const anyLoading = emailLoading || googleLoading;

  return (
    <div className="w-full max-w-md space-y-7">
      <div className="space-y-1">
        <h1 className="md3-headline-medium text-[var(--md-sys-color-on-surface)]">Welcome back</h1>
        <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">Log in to continue to Kyu-R.</p>
      </div>
      {formError && <ErrorMessage variant="banner" message={formError} />}
      <form onSubmit={handleEmailLogin} noValidate className="space-y-4">
        <Input id="email" label="Email" type="email" autoComplete="email" value={email} onChange={(e) => updateField("email", e.target.value)} error={errors.email} disabled={anyLoading} fullWidth />
        <div className="space-y-1">
          <Input id="password" label="Password" type="password" autoComplete="current-password" value={password} onChange={(e) => updateField("password", e.target.value)} error={errors.password} disabled={anyLoading} fullWidth />
          <div className="flex justify-end">
            <Link href={ROUTES.FORGOT_PASSWORD} className="text-sm font-medium text-[var(--md-sys-color-primary)] transition-colors hover:underline focus-visible:outline-none focus-visible:underline">Forgot password?</Link>
          </div>
        </div>
        <Button type="submit" variant="primary" size="md" fullWidth loading={emailLoading} disabled={anyLoading}>Log in</Button>
      </form>
      <Divider label="or" labelAlign="center" />
      <Button type="button" variant="secondary" size="md" fullWidth loading={googleLoading} disabled={anyLoading} leftIcon={GOOGLE_ICON} onClick={handleGoogleLogin}>Continue with Google</Button>
      <p className="text-center text-sm text-[var(--md-sys-color-on-surface-variant)]">
        Don't have an account?{" "}
        <Link href={ROUTES.REGISTER} className="font-medium text-[var(--md-sys-color-primary)] transition-colors hover:underline focus-visible:outline-none focus-visible:underline">Sign up</Link>
      </p>
    </div>
  );
}

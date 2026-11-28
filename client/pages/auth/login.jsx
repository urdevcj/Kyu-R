import Link from "next/link";
import LoginForm from "../../components/auth/LoginForm";
import { ROUTES } from "../../utils/constants";

export default function LoginPage() {
  return (
    <>
      <h2 className="font-display font-bold text-xl text-[var(--color-text)] mb-6">
        Sign in
      </h2>
      <LoginForm />
      <p className="mt-6 text-center text-sm text-[var(--color-text-muted)]">
        Don&apos;t have an account?{" "}
        <Link
          href={ROUTES.REGISTER}
          className="font-medium text-[var(--color-brand)] hover:text-[var(--color-brand-hover)] transition-colors"
        >
          Sign up
        </Link>
      </p>
    </>
  );
}

LoginPage.layout = "auth";

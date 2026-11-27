import Link from "next/link";
import { RegisterForm } from "../../components/auth/RegisterForm";
import { ROUTES } from "../../utils/constants";

export default function RegisterPage() {
  return (
    <>
      <h2 className="font-display font-bold text-xl text-[var(--color-text)] mb-6">
        Create an account
      </h2>

      <RegisterForm />

      <p className="mt-6 text-center text-sm text-[var(--color-text-muted)]">
        Already have an account?{" "}
        <Link
          href={ROUTES.LOGIN}
          className="font-medium text-[var(--color-brand)] hover:text-[var(--color-brand-hover)] transition-colors"
        >
          Sign in
        </Link>
      </p>
    </>
  );
}

RegisterPage.layout = "auth";
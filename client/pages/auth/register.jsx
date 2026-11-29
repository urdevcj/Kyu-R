import Link from "next/link";
import RegisterForm from "../../components/auth/RegisterForm";
import { ROUTES } from "../../utils/constants";

export default function RegisterPage() {
  return (
    <>
      <h2 className="font-display font-bold text-xl text-[var(--md-sys-color-on-surface)] mb-6">
        Create an account
      </h2>

      <RegisterForm />

      <p className="mt-6 text-center text-sm text-[var(--md-sys-color-on-surface-variant)]">
        Already have an account?{" "}
        <Link
          href={ROUTES.LOGIN}
          className="font-medium text-[var(--md-sys-color-primary)] hover:text-[var(--md-sys-color-primary)] transition-colors"
        >
          Sign in
        </Link>
      </p>
    </>
  );
}

RegisterPage.layout = "auth";
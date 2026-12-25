import Link from "next/link";
import { cn } from "../../utils/cn";
import { ROUTES } from "../../utils/constants";
import BrandMark from "../ui/BrandMark";

export default function AuthLayout({ children, className }) {
  return (
    <main className="kyu-auth-shell safe-top safe-bottom">
      <div className="kyu-auth-frame">
        <section className="kyu-auth-content" aria-label="Kyu-R account access">
          <div className="kyu-auth-form-wrap">
            <Link
              href={ROUTES.LOGIN}
              aria-label="Kyu-R home"
              className="kyu-auth-brand kyu-auth-centered-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)]"
            >
              <BrandMark className="size-10" />
              <span>Kyu-R</span>
            </Link>

            <div className={cn("kyu-auth-form-surface", className)}>
              {children}
            </div>

            <p className="kyu-auth-legal">
              By continuing, you agree to use Kyu-R responsibly and respectfully.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

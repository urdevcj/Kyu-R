import Link from "next/link";
import { cn } from "../../utils/cn";
import { ROUTES } from "../../utils/constants";
import BrandMark from "../ui/BrandMark";

export default function AuthLayout({ children, className }) {
  return (
    <main className="kyu-auth-shell safe-top safe-bottom">
      <div className="kyu-auth-frame">
        <aside className="kyu-auth-identity" aria-label="About Kyu-R">
          <div className="kyu-auth-identity-top">
            <Link
              href={ROUTES.LOGIN}
              aria-label="Kyu-R home"
              className="kyu-auth-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <BrandMark className="size-10" />
              <span>Kyu-R</span>
            </Link>
            <span className="kyu-auth-edition">A BETTER WAY TO LEARN</span>
          </div>

          <div className="kyu-auth-identity-core">
            <div className="kyu-auth-grid-art" aria-hidden="true">
              <div className="kyu-auth-grid-cell kyu-auth-grid-cell-main">
                <BrandMark className="size-16 sm:size-[4.5rem]" />
              </div>
              <div className="kyu-auth-grid-cell kyu-auth-grid-cell-accent">
                <span className="kyu-auth-grid-glyph">+</span>
              </div>
              <div className="kyu-auth-grid-cell kyu-auth-grid-cell-line">
                <span />
                <span />
                <span />
              </div>
              <div className="kyu-auth-grid-cell kyu-auth-grid-cell-dot">
                <i />
                <i />
                <i />
                <i />
              </div>
            </div>
            <div className="kyu-auth-identity-copy">
              <p>WELCOME TO KYU-R</p>
              <h2>Learn. Practice. Progress.</h2>
              <span>A focused space to build knowledge, practice with purpose, and see your progress.</span>
            </div>
          </div>

          <div className="kyu-auth-identity-bottom">
            <span>LEARN AT YOUR OWN PACE</span>
            <span className="kyu-auth-live-mark"><i /> MADE FOR EVERY SESSION</span>
          </div>
        </aside>

        <section className="kyu-auth-content">
          <div className="kyu-auth-mobile-brand">
            <Link href={ROUTES.LOGIN} aria-label="Kyu-R home" className="kyu-auth-brand">
              <BrandMark className="size-9" />
              <span>Kyu-R</span>
            </Link>
            <span className="kyu-auth-mobile-label">YOUR LEARNING SPACE</span>
          </div>

          <div className="kyu-auth-mobile-intro">
            <span>WELCOME TO KYU-R</span>
            <h1>Learn. Practice. Progress.</h1>
            <p>Build knowledge, challenge yourself, and keep moving forward.</p>
          </div>

          <div className="kyu-auth-form-wrap">
            <div className={cn("kyu-auth-form-surface", className)}>
              {children}
            </div>
            <p className="kyu-auth-legal">
              By continuing, you agree to use Kyu-R responsibly and respectfully.
            </p>
          </div>

          <div className="kyu-auth-content-footer" aria-hidden="true">
            <span>KYU-R</span>
            <span>LEARN · COMPETE · GROW</span>
          </div>
        </section>
      </div>
    </main>
  );
}

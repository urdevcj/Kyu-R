import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import PageHeader from "../../components/layout/PageHeader";
import AccountSettingsForm from "../../components/profile/AccountSettingsForm";
import AppearanceSettings from "../../components/profile/AppearanceSettings";
import PrivacySettings from "../../components/profile/PrivacySettings";
import Spinner from "../../components/ui/Spinner";
import Button from "../../components/ui/Button";
import { useProfile } from "../../hooks/useProfile";
import Link from "next/link";
import { useAuthStore, useUiStore } from "../../store";
import { logout } from "../../services/auth.service";
import { ROUTES } from "../../utils/constants";

const MIN_LOGOUT_LOADING_MS = 1900;

export default function SettingsPage() {
  const router = useRouter();
  const { profile, loading, fetchProfile } = useProfile();
  const clearAuth = useAuthStore((state) => state.clear);
  const isAdmin = useAuthStore((state) => state.isAdmin);
  const setGlobalLoading = useUiStore((state) => state.setGlobalLoading);
  const clearGlobalLoading = useUiStore((state) => state.clearGlobalLoading);
  const toast = useUiStore((state) => state.toast);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    setGlobalLoading("Signing you out…");
    const startedAt = Date.now();

    try {
      await logout();
      clearAuth();
      await router.push(ROUTES.LOGIN);
    } catch (error) {
      toast.error(error?.message || "Could not sign out. Please try again.");
    } finally {
      const remaining = MIN_LOGOUT_LOADING_MS - (Date.now() - startedAt);
      if (remaining > 0) await new Promise((resolve) => setTimeout(resolve, remaining));
      clearGlobalLoading();
      setLoggingOut(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6 pb-8">
      <PageHeader title="Account Settings" description="Update your display name and preferences." />
      {loading && !profile ? (
        <div className="flex justify-center py-12"><Spinner size="md" color="neutral" label="Loading account settings..." /></div>
      ) : profile ? (
        <AccountSettingsForm user={profile} />
      ) : (
        <p className="text-sm text-neutral-500">Your account profile could not be loaded. Refresh the page and try again.</p>
      )}

      <AppearanceSettings />
      {profile && <PrivacySettings profileVisibility={profile.profileVisibility} />}

      {isAdmin?.() && (
        <section className="overflow-hidden rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] shadow-sm xl:hidden">
          <Link
            href={ROUTES.ADMIN}
            className="group flex items-center gap-3 p-4 transition-colors hover:bg-[var(--md-sys-color-surface-container)] sm:p-5"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-primary)]">
              <AdminIcon />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-bold text-[var(--md-sys-color-on-surface)]">Admin dashboard</h2>
              <p className="mt-1 text-sm leading-5 text-[var(--md-sys-color-on-surface-variant)]">Manage Kyu-R and access administration tools.</p>
            </div>
            <span aria-hidden="true" className="text-lg text-[var(--md-sys-color-on-surface-variant)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--md-sys-color-primary)]">→</span>
          </Link>
        </section>
      )}

      <section className="overflow-hidden rounded-2xl border border-[var(--md-sys-color-error)]/20 bg-[var(--md-sys-color-surface)] shadow-sm">
        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--md-sys-color-error)]/10 text-[var(--md-sys-color-error)]">
            <LogoutIcon />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-bold text-[var(--md-sys-color-on-surface)]">Sign out</h2>
            <p className="mt-1 text-sm leading-5 text-[var(--md-sys-color-on-surface-variant)]">Sign out of your Kyu-R account on this device.</p>
          </div>
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={handleLogout}
            loading={loggingOut}
            disabled={loggingOut}
            leftIcon={<LogoutIcon />}
            className="w-full shrink-0 sm:w-auto"
          >
            {loggingOut ? "Signing out…" : "Sign out"}
          </Button>
        </div>
      </section>
    </div>
  );
}

function AdminIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
      <path d="M12 3 20 6v5c0 5-3.4 8.2-8 10-4.6-1.8-8-5-8-10V6l8-3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
      <path d="M10 17l5-5-5-5M15 12H3" />
      <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
    </svg>
  );
}

SettingsPage.layout = "main";

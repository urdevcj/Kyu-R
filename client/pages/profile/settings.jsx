import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import PageHeader from "../../components/layout/PageHeader";
import AccountSettingsForm from "../../components/profile/AccountSettingsForm";
import AppearanceSettings from "../../components/profile/AppearanceSettings";
import PrivacySettings from "../../components/profile/PrivacySettings";
import Button from "../../components/ui/Button";
import { KyuIcon } from "../../components/icons";
import { useProfile } from "../../hooks/useProfile";
import { useAuthStore, useUiStore } from "../../store";
import { logout } from "../../services/auth.service";
import { ROUTES } from "../../utils/constants";

const MIN_LOGOUT_LOADING_MS = 1900;

function AccountSettingsSkeleton() {
  return (
    <section className="rounded-2xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] p-4 sm:p-6" aria-label="Loading profile settings" aria-busy="true">
      <span className="sr-only">Loading account settings</span>
      <div className="space-y-2"><div className="kyu-profile-skeleton h-6 w-40 rounded-md" /><div className="kyu-profile-skeleton h-4 w-64 max-w-full rounded-full" /></div>
      <div className="mt-6 flex items-center gap-4 rounded-xl border border-[var(--kyu-border)] p-3"><div className="kyu-profile-skeleton size-12 rounded-full" /><div className="space-y-2"><div className="kyu-profile-skeleton h-4 w-28 rounded-full" /><div className="kyu-profile-skeleton h-3 w-40 max-w-full rounded-full" /></div></div>
      <div className="mt-6 space-y-4">{[0, 1, 2].map((item) => <div key={item} className="space-y-2"><div className="kyu-profile-skeleton h-4 w-24 rounded-full" /><div className="kyu-profile-skeleton h-11 w-full rounded-xl" /></div>)}</div>
    </section>
  );
}

function PrivacySettingsSkeleton() {
  return (
    <section aria-label="Loading privacy settings" aria-busy="true" className="rounded-2xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] p-4 sm:p-5">
      <span className="sr-only">Loading privacy settings</span>
      <div className="flex items-center gap-3"><div className="kyu-profile-skeleton size-10 rounded-full" /><div className="flex-1 space-y-2"><div className="kyu-profile-skeleton h-4 w-24 rounded-full" /><div className="kyu-profile-skeleton h-4 w-56 max-w-full rounded-full" /></div></div>
      <div className="mt-5 grid grid-cols-2 gap-2"><div className="kyu-profile-skeleton h-20 rounded-xl" /><div className="kyu-profile-skeleton h-20 rounded-xl" /></div>
    </section>
  );
}

const SETTINGS_NAV = [
  { href: "#settings-profile", label: "Profile", icon: "user" },
  { href: "#settings-appearance", label: "Appearance", icon: "appearance" },
  { href: "#settings-privacy", label: "Privacy", icon: "shield" },
  { href: "#settings-more", label: "More", icon: "more" },
];

export default function SettingsPage() {
  const router = useRouter();
  const { profile, profileError, loading, fetchProfile } = useProfile();
  const clearAuth = useAuthStore((state) => state.clear);
  const setGlobalLoading = useUiStore((state) => state.setGlobalLoading);
  const clearGlobalLoading = useUiStore((state) => state.clearGlobalLoading);
  const toast = useUiStore((state) => state.toast);
  const [loggingOut, setLoggingOut] = useState(false);
  const [profileRequestSettled, setProfileRequestSettled] = useState(false);

  useEffect(() => {
    fetchProfile().finally(() => setProfileRequestSettled(true));
  }, [fetchProfile]);

  async function handleProfileRetry() {
    setProfileRequestSettled(false);
    try {
      await fetchProfile();
    } finally {
      setProfileRequestSettled(true);
    }
  }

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
    <div className="kyu-settings-motion mx-auto w-full max-w-3xl space-y-5 pb-10 sm:space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <PageHeader
          title="Settings"
          description="Manage your profile, preferences, and privacy."
          leading={<span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]"><KyuIcon name="settings" className="size-5" /></span>}
        />
        <Link href={ROUTES.PROFILE} className="inline-flex min-h-10 shrink-0 items-center gap-2 self-start rounded-xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] px-3 text-sm font-semibold text-[var(--kyu-ink)] transition-colors hover:border-[var(--kyu-purple)] hover:text-[var(--kyu-purple)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)] sm:self-auto">
          <KyuIcon name="arrowBack" className="size-4" /> Back to profile
        </Link>
      </header>

      <nav aria-label="Settings sections" className="kyu-settings-nav flex gap-1 overflow-x-auto rounded-xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] p-1.5">
        {SETTINGS_NAV.map((item) => (
          <a key={item.href} href={item.href} className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-[var(--kyu-muted)] transition-colors hover:bg-[var(--kyu-purple-soft)] hover:text-[var(--kyu-purple)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)]">
            <KyuIcon name={item.icon} className="size-4" />{item.label}
          </a>
        ))}
      </nav>

      <div className="space-y-5">
        <section id="settings-profile" className="scroll-mt-24">
          {profile ? <AccountSettingsForm user={profile} /> : !profileRequestSettled || loading ? <AccountSettingsSkeleton /> : (
            <div role="alert" className="flex flex-col gap-3 rounded-2xl border border-[var(--kyu-error)]/25 bg-[var(--kyu-card)] p-4 text-sm text-[var(--kyu-ink)] sm:flex-row sm:items-center sm:justify-between">
              <p>{profileError || "Your account profile could not be loaded. Try again."}</p>
              <Button type="button" variant="secondary" size="sm" onClick={handleProfileRetry}>Try again</Button>
            </div>
          )}
        </section>

        <AppearanceSettings />

        <section id="settings-privacy" className="scroll-mt-24">
          {profile ? <PrivacySettings profileVisibility={profile.profileVisibility} /> : !profileRequestSettled || loading ? <PrivacySettingsSkeleton /> : null}
        </section>

        <section id="settings-more" aria-label="More settings" className="scroll-mt-24 overflow-hidden rounded-2xl border border-[var(--kyu-border)] bg-[var(--kyu-card)]">
          <Link href={ROUTES.ABOUT_US} className="group flex min-h-[4.5rem] items-center gap-3 p-4 transition-colors hover:bg-[var(--color-bg-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--kyu-focus)]">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]"><KyuIcon name="info" className="size-4" /></span>
            <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-[var(--kyu-ink)]">About Kyu-R</span><span className="mt-0.5 block text-xs text-[var(--kyu-muted)]">Platform information and policies.</span></span>
            <KyuIcon name="chevronRight" className="size-4 shrink-0 text-[var(--kyu-muted)] transition-transform group-hover:translate-x-0.5" />
          </Link>
          <div className="flex flex-col gap-3 border-t border-[var(--kyu-border)] p-4 sm:flex-row sm:items-center">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--kyu-error)]/10 text-[var(--kyu-error)]"><KyuIcon name="logout" className="size-4" /></span>
            <div className="min-w-0 flex-1"><h2 className="text-sm font-semibold text-[var(--kyu-ink)]">Sign out</h2><p className="mt-0.5 text-xs text-[var(--kyu-muted)]">Sign out of Kyu-R on this device.</p></div>
            <Button type="button" variant="secondary" size="md" onClick={handleLogout} loading={loggingOut} disabled={loggingOut} leftIcon={<KyuIcon name="logout" className="size-4" />} className="w-full border-[var(--kyu-error)]/30 text-[var(--kyu-error)] hover:bg-[var(--kyu-error)]/5 sm:w-auto">
              {loggingOut ? "Signing out…" : "Sign out"}
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}

SettingsPage.layout = "main";

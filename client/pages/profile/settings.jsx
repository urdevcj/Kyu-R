import { useEffect, useState } from "react";
import KyuIcon from "@/components/icons";
import { useRouter } from "next/router";
import Link from "next/link";
import PageHeader from "../../components/layout/PageHeader";
import AccountSettingsForm from "../../components/profile/AccountSettingsForm";
import AppearanceSettings from "../../components/profile/AppearanceSettings";
import PrivacySettings from "../../components/profile/PrivacySettings";
import Button from "../../components/ui/Button";
import { useProfile } from "../../hooks/useProfile";
import { useAuthStore, useUiStore } from "../../store";
import { logout } from "../../services/auth.service";
import { ROUTES } from "../../utils/constants";

const MIN_LOGOUT_LOADING_MS = 1900;


function AccountSettingsSkeleton() {
  return (
    <section className="kyu-settings-account-state flex flex-col gap-6 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-6" aria-label="Loading profile settings" aria-busy="true">
      <span className="sr-only">Loading account settings</span>
      <div className="space-y-2">
        <div className="kyu-profile-skeleton h-6 w-40 rounded-md" />
        <div className="kyu-profile-skeleton h-5 w-64 max-w-full rounded-full" />
      </div>
      <div className="flex items-center gap-4 rounded-xl border border-[var(--md-sys-color-outline-variant)] p-3">
        <div className="kyu-profile-skeleton h-12 w-12 rounded-full" />
        <div className="space-y-1">
          <div className="kyu-profile-skeleton h-5 w-28 rounded-full" />
          <div className="kyu-profile-skeleton h-4 w-40 max-w-full rounded-full" />
        </div>
      </div>
      <div className="space-y-4">
        {[0, 1].map((item) => (
          <div key={item} className="flex flex-col gap-1.5">
            <div className="kyu-profile-skeleton h-5 w-24 rounded-full" />
            <div className="kyu-profile-skeleton h-11 w-full rounded-xl" />
            <div className="kyu-profile-skeleton h-4 w-56 max-w-full rounded-full" />
          </div>
        ))}
        <div className="flex flex-col gap-1.5">
          <div className="kyu-profile-skeleton h-5 w-24 rounded-full" />
          <div className="kyu-profile-skeleton min-h-[5.875rem] w-full rounded-xl" />
          <div className="kyu-profile-skeleton h-4 w-64 max-w-full rounded-full" />
        </div>
      </div>
      <div className="flex justify-end">
        <div className="kyu-profile-skeleton h-11 w-28 rounded-full" />
      </div>
    </section>
  );
}

function PrivacySettingsSkeleton() {
  return (
    <section aria-label="Loading privacy settings" aria-busy="true" className="overflow-hidden rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-4 sm:p-5">
      <span className="sr-only">Loading privacy settings</span>
      <div className="flex items-center gap-3">
        <div className="kyu-profile-skeleton h-10 w-10 rounded-full" />
        <div className="flex-1 space-y-2">
          <div className="kyu-profile-skeleton h-5 w-20 rounded-full" />
          <div className="kyu-profile-skeleton h-5 w-56 max-w-full rounded-full" />
        </div>
      </div>
      <div className="mt-5 space-y-3">
        <div className="kyu-profile-skeleton h-5 w-32 rounded-full" />
        <div className="grid grid-cols-2 gap-2">
          <div className="kyu-profile-skeleton h-20 rounded-xl" />
          <div className="kyu-profile-skeleton h-20 rounded-xl" />
        </div>
      </div>
    </section>
  );
}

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
    <div className="kyu-settings-motion mx-auto w-full max-w-3xl space-y-7 pb-8">
      <div className="kyu-settings-header"><PageHeader title="Account Settings" description="Update your display name and preferences." leading={<span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]"><KyuIcon name="settings" className="size-5" /></span>} /></div>
      {profile ? (
        <AccountSettingsForm user={profile} />
      ) : !profileRequestSettled || loading ? (
        <AccountSettingsSkeleton />
      ) : (
        <section role="alert" className="kyu-settings-account-state flex flex-col gap-3 rounded-2xl border border-[var(--md-sys-color-error)]/25 bg-[var(--md-sys-color-error-container)] p-4 text-sm text-[var(--md-sys-color-on-error-container)] sm:flex-row sm:items-center sm:justify-between">
          <p>{profileError || "Your account profile could not be loaded. Try again."}</p>
          <Button type="button" variant="secondary" size="sm" onClick={handleProfileRetry}>Try again</Button>
        </section>
      )}

      <AppearanceSettings />
      {profile ? (
        <PrivacySettings profileVisibility={profile.profileVisibility} />
      ) : !profileRequestSettled || loading ? (
        <PrivacySettingsSkeleton />
      ) : null}

      <section className="kyu-settings-about overflow-hidden rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)]">
        <Link
          href={ROUTES.ABOUT_US}
          className="group flex min-h-16 items-center gap-3 p-4 transition-colors hover:bg-[var(--md-sys-color-surface-container)] sm:p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--md-sys-color-primary)]"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]">
            <AboutIcon />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-bold text-[var(--md-sys-color-on-surface)]">About Kyu-R</h2>
            <p className="mt-1 text-sm leading-5 text-[var(--md-sys-color-on-surface-variant)]">About the platform.</p>
          </div>
          <KyuIcon name="chevronRight" className="size-5 shrink-0 text-[var(--md-sys-color-on-surface-variant)] transition-[color,transform] group-hover:translate-x-0.5 group-hover:text-[var(--md-sys-color-primary)]" />
        </Link>
      </section>

      <section className="kyu-settings-signout overflow-hidden rounded-2xl border border-[var(--md-sys-color-error)]/20 bg-[var(--md-sys-color-surface)] shadow-sm">
        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--md-sys-color-error)]/10 text-[var(--md-sys-color-error)]">
            <LogoutIcon />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-bold text-[var(--md-sys-color-on-surface)]">Sign out</h2>
            <p className="mt-1 text-sm leading-5 text-[var(--md-sys-color-on-surface-variant)]">Sign out on this device.</p>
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

function AboutIcon() {
  return <KyuIcon name="info" className="h-5 w-5" />;
}

function LogoutIcon() {
  return <KyuIcon name="logout" className="h-4 w-4" />;
}

SettingsPage.layout = "main";

import { useEffect } from "react";
import PageHeader from "../../components/layout/PageHeader";
import AccountSettingsForm from "../../components/profile/AccountSettingsForm";
import Spinner from "../../components/ui/Spinner";
import { useProfile } from "../../hooks/useProfile";

export default function SettingsPage() {
  const { profile, loading, fetchProfile } = useProfile();

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  return (
    <div className="max-w-lg space-y-6">
      <PageHeader title="Account Settings" description="Update your display name and preferences." />
      {loading && !profile ? (
        <div className="flex justify-center py-12"><Spinner size="md" color="neutral" label="Loading account settings..." /></div>
      ) : profile ? (
        <AccountSettingsForm user={profile} />
      ) : (
        <p className="text-sm text-neutral-500">Your account profile could not be loaded. Refresh the page and try again.</p>
      )}
    </div>
  );
}

SettingsPage.layout = "main";

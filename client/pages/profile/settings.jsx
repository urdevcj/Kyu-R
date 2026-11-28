import { useEffect } from "react";
import PageHeader from "../../components/layout/PageHeader";
import { AccountSettingsForm } from "../../components/profile/AccountSettingsForm";
import { useProfile } from "../../hooks/useProfile";

export default function SettingsPage() {
  const { profile, loading, fetchProfile, updateProfile } = useProfile();

  useEffect(() => {
    fetchProfile();
  }, []);

  return (
    <div className="max-w-lg space-y-6">
      <PageHeader
        title="Account Settings"
        description="Update your display name and preferences."
      />

      <AccountSettingsForm
        profile={profile}
        loading={loading}
        onSave={updateProfile}
      />
    </div>
  );
}

SettingsPage.layout = "main";
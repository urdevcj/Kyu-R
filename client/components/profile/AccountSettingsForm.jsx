import { useState } from "react";
import { updateMyProfile, changeUsername } from "@/services/user.service";
import { useToast } from "@/hooks/useToast";
import { validateDisplayName, validateUsername } from "@/utils/validators";
import { cn } from "@/utils/cn";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Avatar from "@/components/ui/Avatar";
import Divider from "@/components/ui/Divider";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { useAuthStore } from "@/store";

const MAX_BIO_LENGTH = 160;

export default function AccountSettingsForm({ user = {}, className }) {
  const { addToast } = useToast();
  const setGlobalProfile = useAuthStore((state) => state.setProfile);
  const [savedUser, setSavedUser] = useState(user ?? {});

  const [fields, setFields] = useState({
    displayName: user.displayName ?? "",
    username: user.username ?? "",
    bio: user.bio ?? "",
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [loading, setLoading] = useState(false);

  const isDirty =
    fields.displayName !== (savedUser.displayName ?? "") ||
    fields.username !== (savedUser.username ?? "") ||
    fields.bio !== (savedUser.bio ?? "");

  function setField(key, value) {
    setFields((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: null }));
  }

  function validate() {
    const next = {};
    const displayNameErr = validateDisplayName(fields.displayName);
    const usernameErr = validateUsername(fields.username);
    if (displayNameErr) next.displayName = displayNameErr;
    if (usernameErr) next.username = usernameErr;
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate() || !isDirty) return;

    setFormError(null);
    setLoading(true);

    try {
      const profileUpdated = await updateMyProfile({
        displayName: fields.displayName.trim(),
        bio: fields.bio.trim(),
      });
      let usernameUpdated = null;
      const nextUsername = fields.username.trim().toLowerCase();
      if (nextUsername !== (savedUser.username ?? "")) {
        usernameUpdated = await changeUsername(nextUsername);
      }
      const updated = { ...(profileUpdated?.user ?? profileUpdated), ...(usernameUpdated?.user ?? usernameUpdated) };
      const nextProfile = { ...savedUser, ...updated };
      setSavedUser(nextProfile);
      setGlobalProfile(nextProfile);
      addToast({ variant: "success", message: "Profile updated." });
    } catch (err) {
      // Username taken is the most common server rejection here.
      setFormError(err.message ?? "Failed to save changes. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setFields({
      displayName: savedUser.displayName ?? "",
      username: savedUser.username ?? "",
      bio: savedUser.bio ?? "",
    });
    setErrors({});
    setFormError(null);
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={cn("kyu-settings-account flex flex-col gap-6 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-6", className)}
    >
      <div className="kyu-settings-account-heading flex flex-col gap-1">
        <h2 className="text-lg font-bold tracking-tight text-[var(--md-sys-color-on-surface)]">
          Profile settings
        </h2>
        <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">
          Update your display name, username, and bio.
        </p>
      </div>

      {formError && (
        <div className="kyu-settings-form-error"><ErrorMessage variant="banner" message={formError} /></div>
      )}

      {/* Avatar preview — display only, upload not yet implemented */}
      <div className="kyu-settings-avatar flex items-center gap-4 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container)] p-3 sm:p-4">
        <Avatar
          src={savedUser.avatarUrl}
          name={fields.displayName || savedUser.displayName || "?"}
          size="lg"
          isCurrentUser
        />
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium text-[var(--md-sys-color-on-surface)]">
            Profile photo
          </span>
          <span className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
            Your profile photo is provided by your Google Account.
          </span>
        </div>
      </div>

      <Divider decorative />

      <div className="kyu-settings-fields flex flex-col gap-4">
        <Input
          id="settings-displayName"
          label="Display name"
          type="text"
          value={fields.displayName}
          onChange={(e) => setField("displayName", e.target.value)}
          error={errors.displayName}
          hint="Shown to other players during games."
          maxLength={50}
          showCount
          disabled={loading}
          fullWidth
        />

        <Input
          id="settings-username"
          label="Username"
          type="text"
          value={fields.username}
          onChange={(e) => setField("username", e.target.value.toLowerCase())}
          error={errors.username}
          hint="Lowercase letters, numbers, and underscores only."
          maxLength={30}
          showCount
          disabled={loading}
          fullWidth
        />

        <Textarea
          id="settings-bio"
          label="Bio"
          value={fields.bio}
          onChange={(e) => setField("bio", e.target.value)}
          error={errors.bio}
          hint="Tell other players a little about yourself. Optional."
          maxLength={MAX_BIO_LENGTH}
          showCount
          rows={3}
          disabled={loading}
          fullWidth
        />
      </div>

      <div className="kyu-settings-actions flex flex-wrap items-center justify-end gap-3 border-t border-[var(--md-sys-color-outline-variant)] pt-4">
        {isDirty && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleReset}
            disabled={loading}
          >
            Discard
          </Button>
        )}

        <Button
          type="submit"
          variant="primary"
          size="sm"
          loading={loading}
          disabled={loading || !isDirty}
          className="text-white"
        >
          Save changes
        </Button>
      </div>
    </form>
  );
}
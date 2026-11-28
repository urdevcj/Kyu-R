import { useState } from "react";
import useAuthStore from "@/store/authStore";
import { updateMyProfile } from "@/services/user.service";
import { useToast } from "@/hooks/useToast";
import { validateDisplayName, validateUsername } from "@/utils/validators";
import { cn } from "@/utils/cn";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Avatar from "@/components/ui/Avatar";
import Divider from "@/components/ui/Divider";
import ErrorMessage from "@/components/ui/ErrorMessage";

const MAX_BIO_LENGTH = 160;

export default function AccountSettingsForm({ user, className }) {
  const { setUser } = useAuthStore();
  const { addToast } = useToast();

  const [fields, setFields] = useState({
    displayName: user.displayName ?? "",
    username: user.username ?? "",
    bio: user.bio ?? "",
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [loading, setLoading] = useState(false);

  const isDirty =
    fields.displayName !== (user.displayName ?? "") ||
    fields.username !== (user.username ?? "") ||
    fields.bio !== (user.bio ?? "");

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
      const updated = await updateMyProfile({
        displayName: fields.displayName.trim(),
        username: fields.username.trim().toLowerCase(),
        bio: fields.bio.trim(),
      });

      setUser((prev) => ({ ...prev, ...updated }));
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
      displayName: user.displayName ?? "",
      username: user.username ?? "",
      bio: user.bio ?? "",
    });
    setErrors({});
    setFormError(null);
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={cn("flex flex-col gap-6", className)}
    >
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-50">
          Profile settings
        </h2>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Update your display name, username, and bio.
        </p>
      </div>

      {formError && (
        <ErrorMessage variant="banner" message={formError} />
      )}

      {/* Avatar preview — display only, upload not yet implemented */}
      <div className="flex items-center gap-4">
        <Avatar
          src={user.avatarUrl}
          name={fields.displayName || user.displayName || "?"}
          size="lg"
        />
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium text-neutral-900 dark:text-neutral-50">
            Profile photo
          </span>
          <span className="text-xs text-neutral-400 dark:text-neutral-500">
            Avatar upload coming soon.
          </span>
        </div>
      </div>

      <Divider decorative />

      <div className="flex flex-col gap-4">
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

      <div className="flex items-center justify-end gap-3">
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
        >
          Save changes
        </Button>
      </div>
    </form>
  );
}
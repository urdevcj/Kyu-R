import { useState } from "react";
import { useRouter } from "next/router";
import { createRoom } from "@/services/room.service";
import { ROUTES, GAME_MODES } from "@/utils/constants";
import { cn } from "@/utils/cn";
import Button from "@/components/ui/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";
import GameModeSelector from "@/components/room/GameModeSelector";
import QuizSelectionPanel from "@/components/room/QuizSelectionPanel";
import RoomVisibilityToggle from "@/components/room/RoomVisibilityToggle";
import PlayerLimitInput from "@/components/room/PlayerLimitInput";

const DEFAULT_FORM = {
  quizIds: [],
  gameMode: GAME_MODES.RUSH,
  isPublic: true,
  playerLimit: 8,
};

function SectionHeading({ number, title, description }) {
  return (
    <div className="mb-4 flex items-start gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-secondary-container)] text-xs font-semibold tabular-nums text-[var(--md-sys-color-on-secondary-container)]">
        {number}
      </span>
      <div className="min-w-0">
        <h3 className="text-base font-semibold text-[var(--md-sys-color-on-surface)]">{title}</h3>
        {description && (
          <p className="mt-0.5 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

export default function CreateRoomForm({ className }) {
  const router = useRouter();
  const [form, setForm] = useState(DEFAULT_FORM);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [loading, setLoading] = useState(false);

  function setField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: null }));
    if (formError) setFormError(null);
  }

  function validate() {
    const next = {};
    if (form.quizIds.length === 0) next.quizIds = "Select at least one quiz before creating a room.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate() || loading) return;

    setFormError(null);
    setLoading(true);

    try {
      // The server schema expects mode and a manual quizSource selection.
      const payload = {
        mode: form.gameMode,
        isPublic: form.isPublic,
        playerLimit: form.playerLimit,
        quizSource: {
          type: "manual",
          quizIds: form.quizIds,
        },
      };

      const { room } = await createRoom(payload);
      router.push(ROUTES.ROOM_LOBBY(room.id));
    } catch (err) {
      setFormError(err.message ?? "Failed to create room. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={loading}
      className={cn("flex min-w-0 flex-col gap-4", className)}
    >
      {formError && (
        <div role="alert" aria-live="assertive">
          <ErrorMessage variant="banner" message={formError} />
        </div>
      )}

      <section
        aria-labelledby="room-quiz-heading"
        className="rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-4 sm:p-5"
      >
        <div id="room-quiz-heading">
          <SectionHeading
            number="01"
            title="Choose your quiz"
            description="Select one or more community-published quizzes for this session."
          />
        </div>
        <QuizSelectionPanel
          selectedQuizIds={form.quizIds}
          onToggle={(quizId) => setField(
            "quizIds",
            form.quizIds.includes(quizId)
              ? form.quizIds.filter((id) => id !== quizId)
              : [...form.quizIds, quizId]
          )}
          error={errors.quizIds}
        />
      </section>

      <section
        aria-labelledby="room-mode-heading"
        className="rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-4 sm:p-5"
      >
        <div id="room-mode-heading">
          <SectionHeading
            number="02"
            title="Choose a game mode"
            description="Decide how everyone will move through the quiz."
          />
        </div>
        <GameModeSelector
          value={form.gameMode}
          onChange={(mode) => setField("gameMode", mode)}
          disabled={loading}
        />
      </section>

      <section
        aria-labelledby="room-settings-heading"
        className="rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-4 sm:p-5"
      >
        <div id="room-settings-heading">
          <SectionHeading
            number="03"
            title="Room settings"
            description="Control who can join and how many players can participate."
          />
        </div>
        <div className="space-y-5">
          <RoomVisibilityToggle
            value={form.isPublic}
            onChange={(isPublic) => setField("isPublic", isPublic)}
            disabled={loading}
          />
          <div className="border-t border-[var(--md-sys-color-outline-variant)]" />
          <PlayerLimitInput
            value={form.playerLimit}
            onChange={(limit) => setField("playerLimit", limit)}
            disabled={loading}
          />
        </div>
      </section>

      <div className="flex flex-col gap-3 border-t border-[var(--md-sys-color-outline-variant)] pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="order-2 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)] sm:order-1">
          You can invite players after your room is created.
        </p>
        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={loading}
          disabled={loading}
          className="order-1 min-h-12 w-full shrink-0 sm:order-2 sm:w-auto sm:min-w-48"
        >
          Create room
          <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
            <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Button>
      </div>
    </form>
  );
}

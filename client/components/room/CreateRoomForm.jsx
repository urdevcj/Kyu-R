import { useState } from "react";
import KyuIcon from "@/components/icons";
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
    <div className="mb-5 flex items-start gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--kyu-purple-soft)] text-sm font-extrabold tabular-nums text-[var(--kyu-purple)]">
        {number}
      </span>
      <div className="min-w-0 pt-0.5">
        <h3 className="text-base font-extrabold tracking-tight text-[var(--kyu-ink)]">{title}</h3>
        {description && <p className="mt-1 text-sm leading-5 text-[var(--kyu-muted)]">{description}</p>}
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
    if (form.quizIds.length === 0) next.quizIds = "Select at least one quiz.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate() || loading) return;

    setFormError(null);
    setLoading(true);

    try {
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
      setFormError(err.message ?? "Could not create the room. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={loading}
      className={cn("flex min-w-0 flex-col gap-5 sm:gap-6", className)}
    >
      {formError && (
        <div role="alert" aria-live="assertive">
          <ErrorMessage variant="banner" message={formError} />
        </div>
      )}

      <section
        aria-labelledby="room-quiz-heading"
        className="min-w-0 rounded-2xl border border-[var(--kyu-border)] bg-[var(--color-bg-muted)] p-4 sm:p-5"
      >
        <div id="room-quiz-heading">
          <SectionHeading
            number="01"
            title="Choose quizzes"
            description="Select one or more published quizzes for this room."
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
        className="min-w-0 rounded-2xl border border-[var(--kyu-border)] bg-[var(--color-bg-muted)] p-4 sm:p-5"
      >
        <div id="room-mode-heading">
          <SectionHeading
            number="02"
            title="Choose a game mode"
            description="Set how players move through the quiz."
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
        className="min-w-0 rounded-2xl border border-[var(--kyu-border)] bg-[var(--color-bg-muted)] p-4 sm:p-5"
      >
        <div id="room-settings-heading">
          <SectionHeading
            number="03"
            title="Room settings"
            description="Choose who can join and set the player capacity."
          />
        </div>
        <div className="space-y-5">
          <RoomVisibilityToggle
            value={form.isPublic}
            onChange={(isPublic) => setField("isPublic", isPublic)}
            disabled={loading}
          />
          <div className="border-t border-[var(--kyu-border)]" />
          <PlayerLimitInput
            value={form.playerLimit}
            onChange={(limit) => setField("playerLimit", limit)}
            disabled={loading}
          />
        </div>
      </section>

      <div className="flex flex-col gap-3 border-t border-[var(--kyu-border)] pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="order-2 text-xs leading-5 text-[var(--kyu-muted)] sm:order-1">
          You can share the room code after setup.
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
          <KyuIcon name="arrowRight" className="h-4 w-4" />
        </Button>
      </div>
    </form>
  );
}

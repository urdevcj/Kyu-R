import { useState } from 'react';
import { useRouter } from 'next/router';
import { createRoom } from '@/services/room.service';
import { useToast } from '@/hooks/useToast';
import { ROUTES, GAME_MODES, PLAYER_LIMIT_MIN, PLAYER_LIMIT_MAX } from '@/utils/constants';
import { cn } from '@/utils/cn';
import Button from '@/components/ui/Button';
import Divider from '@/components/ui/Divider';
import ErrorMessage from '@/components/ui/ErrorMessage';
import GameModeSelector from '@/components/room/GameModeSelector';
import QuizSelectionPanel from '@/components/room/QuizSelectionPanel';
import RoomVisibilityToggle from '@/components/room/RoomVisibilityToggle';
import PlayerLimitInput from '@/components/room/PlayerLimitInput';

const DEFAULT_FORM = {
  quizId:      null,
  gameMode:    GAME_MODES.RUSH,
  isPublic:    true,
  playerLimit: 8,
};

export default function CreateRoomForm({ className }) {
  const router = useRouter();
  const { addToast } = useToast();

  const [form, setForm]         = useState(DEFAULT_FORM);
  const [errors, setErrors]     = useState({});
  const [formError, setFormError] = useState(null);
  const [loading, setLoading]   = useState(false);

  function setField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: null }));
  }

  function validate() {
    const next = {};
    if (!form.quizId) next.quizId = 'Select a quiz before creating a room.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    setFormError(null);
    setLoading(true);

    try {
      // The server schema uses `mode` not `gameMode`, and quizSource
      // wraps the quiz ID in the manual selection shape it expects.
      const payload = {
        mode:        form.gameMode,
        isPublic:    form.isPublic,
        playerLimit: form.playerLimit,
        quizSource: {
          type:    'manual',
          quizIds: [form.quizId],
        },
      };

      const { room } = await createRoom(payload);
      router.push(ROUTES.ROOM_LOBBY(room.id));
    } catch (err) {
      // The server returns specific messages for cap violations and validation failures.
      setFormError(err.message ?? 'Failed to create room. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={cn('flex flex-col gap-6', className)}
    >
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-50">
          Create a room
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Configure your session and invite players to join.
        </p>
      </div>

      {formError && (
        <ErrorMessage variant="banner" message={formError} />
      )}

      <div className="flex flex-col gap-1.5">
        <QuizSelectionPanel
          selectedQuizId={form.quizId}
          onSelect={(quizId) => setField('quizId', quizId)}
          error={errors.quizId}
        />
      </div>

      <Divider decorative />

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-neutral-900 dark:text-neutral-50">
          Game mode
        </span>
        <GameModeSelector
          value={form.gameMode}
          onChange={(mode) => setField('gameMode', mode)}
          disabled={loading}
        />
      </div>

      <Divider decorative />

      <div className="flex flex-col gap-4">
        <span className="text-sm font-medium text-neutral-900 dark:text-neutral-50">
          Room settings
        </span>

        <RoomVisibilityToggle
          value={form.isPublic}
          onChange={(isPublic) => setField('isPublic', isPublic)}
          disabled={loading}
        />

        <PlayerLimitInput
          value={form.playerLimit}
          onChange={(limit) => setField('playerLimit', limit)}
          disabled={loading}
        />
      </div>

      <Button
        type="submit"
        variant="primary"
        size="md"
        fullWidth
        loading={loading}
        disabled={loading}
      >
        Create room
      </Button>
    </form>
  );
}
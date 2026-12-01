import { cn } from "@/utils/cn";
import { GAME_MODES } from "@/utils/constants";
import Badge from "@/components/ui/Badge";

const GAME_MODE_CONFIG = {
  [GAME_MODES.RUSH]: {
    label: "Rush",
    description: "Everyone answers the same question at the same time.",
  },
  [GAME_MODES.NORMAL]: {
    label: "Normal",
    description: "Players move through questions independently at their own pace.",
  },
};

const VISIBILITY_CONFIG = {
  public: {
    label: "Public",
    description: "Discoverable through Quick Join.",
    variant: "success",
  },
  private: {
    label: "Private",
    description: "Accessible with the room code.",
    variant: "default",
  },
};

function SettingRow({ label, value, description, badge }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1">
      <div className="min-w-0">
        <span className="block text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-[var(--md-sys-color-on-surface-variant)]">
          {label}
        </span>
        {description && (
          <span className="mt-1 block max-w-[13.75rem] text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
            {description}
          </span>
        )}
      </div>
      <div className="shrink-0 text-right">
        {badge ?? (
          <span className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">
            {value}
          </span>
        )}
      </div>
    </div>
  );
}

export default function RoomSettingsPanel({ room, className }) {
  const { gameMode, isPublic, playerLimit, questionCount, quizTitle } = room;
  const modeConfig = GAME_MODE_CONFIG[gameMode] ?? GAME_MODE_CONFIG[GAME_MODES.RUSH];
  const visibilityConfig = isPublic ? VISIBILITY_CONFIG.public : VISIBILITY_CONFIG.private;

  return (
    <section
      aria-labelledby="room-settings-title"
      className={cn(
        "relative flex min-w-0 flex-col gap-4 overflow-hidden rounded-[1.75rem] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 shadow-[0_0.5rem_1.75rem_rgb(20_20_40/0.045)] transition-shadow duration-300 sm:p-5",
        className
      )}
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">Session overview</p>
        <h2 id="room-settings-title" className="mt-1 font-display text-lg font-bold text-[var(--md-sys-color-on-surface)]">
          Room details
        </h2>
      </div>

      <div className="flex min-w-0 flex-col divide-y divide-[var(--md-sys-color-outline-variant)]">
        {quizTitle && (
          <div className="pb-4">
            <SettingRow label="Selected quiz" value={quizTitle} />
          </div>
        )}
        <div className={cn("py-4", !quizTitle && "pt-0")}>
          <SettingRow label="Game mode" value={modeConfig.label} description={modeConfig.description} />
        </div>
        <div className="py-4">
          <SettingRow
            label="Room visibility"
            description={visibilityConfig.description}
            badge={<Badge variant={visibilityConfig.variant} style="subtle" size="sm">{visibilityConfig.label}</Badge>}
          />
        </div>
        <div className="py-4">
          <SettingRow label="Player capacity" value={`${playerLimit} players`} />
        </div>
        {questionCount !== undefined && (
          <div className="pt-4">
            <SettingRow label="Quiz length" value={`${questionCount} ${questionCount === 1 ? "question" : "questions"}`} />
          </div>
        )}
      </div>
    </section>
  );
}

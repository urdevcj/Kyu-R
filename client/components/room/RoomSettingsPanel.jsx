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
    description: "Players race through questions independently at their own pace.",
  },
};

const VISIBILITY_CONFIG = {
  public: {
    label: "Public",
    description: "Discoverable via Quick Join.",
    variant: "success",
  },
  private: {
    label: "Private",
    description: "Accessible by room code only.",
    variant: "default",
  },
};

function SettingRow({ label, value, description, badge }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex flex-col gap-0.5">
        <span className="text-xs font-medium uppercase tracking-wide text-neutral-400 dark:text-neutral-500">
          {label}
        </span>
        {description && (
          <span className="text-xs text-neutral-500 dark:text-neutral-400">
            {description}
          </span>
        )}
      </div>

      <div className="shrink-0">
        {badge ?? (
          <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">
            {value}
          </span>
        )}
      </div>
    </div>
  );
}

export default function RoomSettingsPanel({ room, className }) {
  const {
    gameMode,
    isPublic,
    playerLimit,
    questionCount,
    quizTitle,
  } = room;

  const modeConfig =
    GAME_MODE_CONFIG[gameMode] ?? GAME_MODE_CONFIG[GAME_MODES.RUSH];
  const visibilityConfig = isPublic
    ? VISIBILITY_CONFIG.public
    : VISIBILITY_CONFIG.private;

  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-4",
        "dark:border-neutral-800 dark:bg-neutral-900",
        className
      )}
    >
      <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">
        Room settings
      </span>

      <div className="flex flex-col gap-4 divide-y divide-neutral-100 dark:divide-neutral-800">
        {quizTitle && (
          <SettingRow
            label="Quiz"
            value={quizTitle}
          />
        )}

        <div className={cn(quizTitle && "pt-4")}>
          <SettingRow
            label="Game mode"
            description={modeConfig.description}
            value={modeConfig.label}
          />
        </div>

        <div className="pt-4">
          <SettingRow
            label="Visibility"
            description={visibilityConfig.description}
            badge={
              <Badge
                variant={visibilityConfig.variant}
                style="subtle"
                size="sm"
              >
                {visibilityConfig.label}
              </Badge>
            }
          />
        </div>

        <div className="pt-4">
          <SettingRow
            label="Player limit"
            value={`${playerLimit} players`}
          />
        </div>

        {questionCount !== undefined && (
          <div className="pt-4">
            <SettingRow
              label="Questions"
              value={`${questionCount} ${questionCount === 1 ? "question" : "questions"}`}
            />
          </div>
        )}
      </div>
    </div>
  );
}
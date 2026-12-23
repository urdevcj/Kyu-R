import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";
import { formatRelativeTime, formatDateTime } from "@/utils/formatters";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";

const RESTORE_ICON = <KyuIcon name="replay" className="h-4 w-4" />;

const HISTORY_ICON = <KyuIcon name="clock" className="h-10 w-10" />;

function VersionEntry({ version, isCurrent, onRestore, restoring }) {
  return (
    <div
      className={cn(
        "flex flex-col gap-2 rounded-lg border p-3 transition-colors",
        isCurrent
          ? "border-brand/30 bg-brand/5 dark:border-brand/20 dark:bg-brand/10"
          : "border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="text-xs font-medium text-neutral-900 dark:text-neutral-50">
            {isCurrent ? "Current version" : formatRelativeTime(version.savedAt)}
          </span>
          <span
            title={formatDateTime(version.savedAt)}
            className="text-xs text-neutral-400 dark:text-neutral-500 cursor-default"
          >
            {formatDateTime(version.savedAt)}
          </span>
        </div>

        {!isCurrent && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            leftIcon={RESTORE_ICON}
            onClick={() => onRestore(version.id)}
            loading={restoring === version.id}
            disabled={!!restoring}
          >
            Restore
          </Button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Avatar
          src={version.savedBy?.avatarUrl}
          googlePhotoUrl={version.savedBy?.googlePhotoUrl}
          name={version.savedBy?.displayName ?? "Unknown"}
          size="xs"
        />
        <span className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
          {version.savedBy?.displayName ?? "Unknown"}
        </span>
      </div>

      {version.questionCount !== undefined && (
        <span className="text-xs text-neutral-400 dark:text-neutral-500">
          {version.questionCount}{" "}
          {version.questionCount === 1 ? "question" : "questions"}
        </span>
      )}
    </div>
  );
}

export default function VersionHistoryPanel({
  versions,
  currentVersionId,
  loading = false,
  restoring = null,
  onRestore,
  className,
}) {
  const isEmpty = !versions || versions.length === 0;

  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-4",
        "dark:border-neutral-800 dark:bg-neutral-900",
        className
      )}
    >
      <div className="flex flex-col gap-0.5">
        <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">
          Version history
        </span>
        <p className="text-xs text-neutral-500 dark:text-neutral-400">
          Restore a previous version of this quiz.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-8">
          <Spinner size="sm" color="neutral" label="Loading versions..." />
        </div>
      ) : isEmpty ? (
        <div className="flex flex-col items-center gap-2 py-8 text-center">
          <span className="text-neutral-300 dark:text-neutral-600">
            {HISTORY_ICON}
          </span>
          <p className="text-xs text-neutral-400 dark:text-neutral-500">
            No previous versions saved yet.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {versions.map((version) => (
            <VersionEntry
              key={version.id}
              version={version}
              isCurrent={version.id === currentVersionId}
              onRestore={onRestore}
              restoring={restoring}
            />
          ))}
        </div>
      )}
    </div>
  );
}
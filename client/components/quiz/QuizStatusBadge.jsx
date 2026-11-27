import Badge from "@/components/ui/Badge";

const STATUS_CONFIG = {
  draft: {
    variant: "warning",
    label: "Draft",
    dot: true,
  },
  published: {
    variant: "success",
    label: "Published",
    dot: true,
  },
  unpublished: {
    variant: "error",
    label: "Unpublished",
    dot: true,
  },
};

export default function QuizStatusBadge({ status, size = "md", style = "subtle", className }) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.draft;

  return (
    <Badge
      variant={config.variant}
      style={style}
      size={size}
      dot={config.dot}
      className={className}
    >
      {config.label}
    </Badge>
  );
}
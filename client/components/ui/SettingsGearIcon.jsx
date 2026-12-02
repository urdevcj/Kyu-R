export default function SettingsGearIcon({ className = "h-5 w-5", strokeWidth = 1.8 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M9.66 4.35 10 2.61h4l.34 1.74 1.42.59 1.47-.99 2.82 2.82-.99 1.47.59 1.42 1.74.34v4l-1.74.34-.59 1.42.99 1.47-2.82 2.82-1.47-.99-1.42.59L14 21.39h-4l-.34-1.74-1.42-.59-1.47.99-2.82-2.82.99-1.47-.59-1.42L2.61 14v-4l1.74-.34.59-1.42-.99-1.47 2.82-2.82 1.47.99 1.42-.59Z" />
      <path d="m12 8.6 2.94 1.7v3.4L12 15.4l-2.94-1.7v-3.4L12 8.6Z" />
    </svg>
  );
}

import { useAuthStore } from "@/store";

const WATERMARK_COUNT = 12;

export default function ContentWatermark() {
  const user = useAuthStore((state) => state.user);
  const profile = useAuthStore((state) => state.profile);

  if (!user) return null;

  const identity = String(
    profile?.username
      || user?.displayName
      || "Kyu-R member"
  ).trim().slice(0, 40) || "Kyu-R member";

  const label = `Kyu-R • @${identity}`;

  return (
    <div className="kyu-content-watermark" aria-hidden="true">
      {Array.from({ length: WATERMARK_COUNT }, (_, index) => (
        <span key={index}>{label}</span>
      ))}
    </div>
  );
}

import { useRoleGuard } from "../hooks/useRoleGuard";

export default function GameLayout({ children }) {
  const { isReady } = useRoleGuard();

  if (!isReady) return null;

  return (
    <div className="game-screen w-full min-w-0 overflow-x-hidden bg-[var(--color-bg)]">
      {children}
    </div>
  );
}
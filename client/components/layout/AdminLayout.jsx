import AdminNav from "../admin/AdminNav";

export default function AdminNavigation({ children }) {
  return (
    <div className="admin-workspace mx-auto w-full max-w-6xl px-[clamp(1rem,2.5vw,1.75rem)] py-[clamp(1rem,2vw,1.5rem)]">
      <AdminNav />
      <div className="admin-page-content min-w-0">{children}</div>
    </div>
  );
}

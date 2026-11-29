import AdminNav from "../admin/AdminNav";

export default function AdminNavigation({ children }) {
  return (
    <div className="min-w-0">
      <AdminNav />
      <div className="admin-page-content min-w-0">{children}</div>
    </div>
  );
}

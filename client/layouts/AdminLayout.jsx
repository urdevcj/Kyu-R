import MainLayout from "./MainLayout";
import AdminLayoutComponent from "../components/layout/AdminLayout";

export default function AdminLayout({ children }) {
  return (
    <MainLayout>
      <AdminLayoutComponent>{children}</AdminLayoutComponent>
    </MainLayout>
  );
}
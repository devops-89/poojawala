import AdminProfileContent from "@/components/layouts/adminLayout/profile/AdminProfileContent";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Profile | 1Pooja Admin",
  description: "View and manage your 1Pooja administrator profile",
};

export default function AdminProfilePage() {
  return <AdminProfileContent />;
}

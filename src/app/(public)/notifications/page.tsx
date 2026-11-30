import type { Metadata } from "next";
import { NotificationsCenter } from "@/components/notifications/NotificationsCenter";

export const metadata: Metadata = {
  title: "Notifications",
  description: "Your Hunared notifications",
};

export default function NotificationsPage() {
  return (
    <main className="min-h-[calc(100vh-3.5rem)] bg-muted/20">
      <NotificationsCenter />
    </main>
  );
}

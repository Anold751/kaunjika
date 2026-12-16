"use client";

import { usePathname } from "next/navigation";
import Toaster from "./Toaster";
import MobileBottomNav from "./MobileBottomNav";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");
  const hideBottomNav = isAdmin;

  return (
    <>
      <div className={hideBottomNav ? "" : "pb-14 lg:pb-0"}>{children}</div>
      <Toaster />
      {!hideBottomNav && <MobileBottomNav />}
    </>
  );
}
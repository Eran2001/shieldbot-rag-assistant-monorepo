import { Outlet } from "@tanstack/react-router";

import { AppShell } from "@/layouts/app-shell";

export default function DefaultLayout() {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}

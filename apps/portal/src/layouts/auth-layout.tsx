import { Suspense } from "react";
import { Outlet } from "@tanstack/react-router";
import { Button } from "@cloudflare/kumo";

import * as Icon from "@/components/icons";
import { BrandPanel } from "@/components/partials/brand-panel";
import { AppLogo } from "@/components/shared/app-logo";

import { COPYRIGHT_LINE } from "@/constant/app-data";

import { useThemeStore } from "@/stores/theme-store";

export default function AuthLayout() {
  const isDark = useThemeStore((state) => state.isDark);
  const toggleTheme = useThemeStore((state) => state.toggle);

  return (
    <div className="auth grid grid-cols-1 grid-rows-1 overflow-hidden lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      {/* overflow-y-auto: only a very small window ever needs it, so that nothing is cut off. */}
      <div className="auth-side flex flex-col overflow-y-auto py-[clamp(0.75rem,2.5vh,1.75rem)] px-6">
        {/* The logo row, the form and the line under it share one width. */}
        <div className="auth-column mr-auto ml-auto box-border flex items-center justify-between gap-3">
          <AppLogo />
          <Button variant="ghost" shape="square" aria-label="Toggle theme" onClick={toggleTheme} icon={isDark ? <Icon.Sun size={16} /> : <Icon.Moon size={16} />} />
        </div>
        <main className="auth-column mr-auto ml-auto box-border auth-card flex flex-col gap-[clamp(0.625rem,2vh,1.25rem)] py-[clamp(0.5rem,2vh,2rem)] px-0 mt-auto mb-auto">
          <Suspense fallback={null}>
            <Outlet />
          </Suspense>
        </main>
        <p className="auth-column mr-auto ml-auto box-border t-small text-center">{COPYRIGHT_LINE}</p>
      </div>
      <BrandPanel />
    </div>
  );
}

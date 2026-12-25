import { createRootRoute, createRoute, createRouter, lazyRouteComponent, Outlet, redirect } from "@tanstack/react-router";

import AuthLayout from "@/layouts/auth-layout";
import DefaultLayout from "@/layouts/default-layout";

import { CrashPage } from "@/components/shared/crash-page";
import { loadChat, loadChats, loadHandoff, loadHandoffs } from "@/lib/page-loaders";
import { requirePermission, requireSession } from "@/lib/route-guards";

/* AUTH */
const Login = lazyRouteComponent(() => import("./pages/auth/login"));
const Register = lazyRouteComponent(() => import("./pages/auth/register"));
const ForgotPassword = lazyRouteComponent(() => import("./pages/auth/forgot-password"));
const ResetPassword = lazyRouteComponent(() => import("./pages/auth/reset-password"));

/* DEFAULT */
const Chat = lazyRouteComponent(() => import("./pages/chat"));
const Handoffs = lazyRouteComponent(() => import("./pages/handoffs"));
const HandoffPage = lazyRouteComponent(() => import("./pages/handoffs/pages/handoff"));

/* ERROR */
const NotFound = lazyRouteComponent(() => import("./pages/404"));
const Unauthorized = lazyRouteComponent(() => import("./pages/401"));

const rootRoute = createRootRoute({ component: Outlet, notFoundComponent: NotFound, errorComponent: CrashPage });

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  beforeLoad: () => {
    throw redirect({ to: "/chat" });
  },
});

const authRoute = createRoute({ getParentRoute: () => rootRoute, id: "auth", component: AuthLayout });
const loginRoute = createRoute({ getParentRoute: () => authRoute, path: "/sign-in", component: Login });
const registerRoute = createRoute({ getParentRoute: () => authRoute, path: "/register", component: Register });
const forgotRoute = createRoute({ getParentRoute: () => authRoute, path: "/forgot-password", component: ForgotPassword });
const resetRoute = createRoute({
  getParentRoute: () => authRoute,
  path: "/reset-password",
  component: ResetPassword,
  validateSearch: (search: { token?: string }) => ({ token: search.token }),
});

/* Every signed-in page goes under this one. */
const appRoute = createRoute({ getParentRoute: () => rootRoute, id: "app", component: DefaultLayout, beforeLoad: requireSession });
const chatRoute = createRoute({ getParentRoute: () => appRoute, path: "/chat", component: Chat, loader: loadChats });
const openChatRoute = createRoute({ getParentRoute: () => appRoute, path: "/chat/$chatId", component: Chat, loader: loadChat });
const handoffsRoute = createRoute({ getParentRoute: () => appRoute, path: "/handoffs", component: Handoffs, loader: loadHandoffs, beforeLoad: requirePermission("handoffs.manage") });
const handoffRoute = createRoute({ getParentRoute: () => appRoute, path: "/handoffs/$handoffId", component: HandoffPage, loader: loadHandoff, beforeLoad: requirePermission("handoffs.manage") });
const unauthorizedRoute = createRoute({ getParentRoute: () => appRoute, path: "/401", component: Unauthorized });

const routeTree = rootRoute.addChildren([
  indexRoute,
  authRoute.addChildren([loginRoute, registerRoute, forgotRoute, resetRoute]),
  appRoute.addChildren([chatRoute, openChatRoute, handoffsRoute, handoffRoute, unauthorizedRoute]),
]);

export const router = createRouter({ routeTree, defaultPreload: "intent", defaultPreloadStaleTime: 0 });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

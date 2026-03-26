import { Toaster } from "@/components/ui/sonner";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
  useNavigate,
} from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { ThemeProvider } from "next-themes";
import { useEffect } from "react";
import AppShell from "./components/AppShell";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useGetCallerUserProfile } from "./hooks/useQueries";
import AdminPage from "./pages/AdminPage";
import DashboardPage from "./pages/DashboardPage";
import LoginPage from "./pages/LoginPage";
import ProfilePage from "./pages/ProfilePage";
import SearchPage from "./pages/SearchPage";
import SubjectDetailPage from "./pages/SubjectDetailPage";
import UserSetupPage from "./pages/UserSetupPage";

// ── Root ──────────────────────────────────────────────────────────────────────
function Root() {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
      <div className="min-h-dvh bg-navy-950 dark:bg-navy-950 flex items-start justify-center">
        <Outlet />
      </div>
      <Toaster />
    </ThemeProvider>
  );
}

// ── Auth gate ─────────────────────────────────────────────────────────────────
function AuthGate({ children }: { children: React.ReactNode }) {
  const { identity, isInitializing } = useInternetIdentity();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isInitializing && !identity) {
      navigate({ to: "/login" });
    }
  }, [isInitializing, identity, navigate]);

  if (isInitializing) {
    return (
      <div className="app-shell flex items-center justify-center min-h-dvh">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!identity) return null;
  return <>{children}</>;
}

// ── Profile gate ──────────────────────────────────────────────────────────────
function ProfileGate({ children }: { children: React.ReactNode }) {
  const { data: profile, isLoading, isFetched } = useGetCallerUserProfile();
  const navigate = useNavigate();

  useEffect(() => {
    if (isFetched && profile === null) {
      navigate({ to: "/setup" });
    }
  }, [isFetched, profile, navigate]);

  if (isLoading) {
    return (
      <div className="app-shell flex items-center justify-center min-h-dvh bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!profile) return null;
  return <AppShell profile={profile}>{children}</AppShell>;
}

// ── Pages with gates ──────────────────────────────────────────────────────────
function SetupRoute() {
  return (
    <AuthGate>
      <UserSetupPage />
    </AuthGate>
  );
}

function DashboardRoute() {
  return (
    <AuthGate>
      <ProfileGate>
        <DashboardPage />
      </ProfileGate>
    </AuthGate>
  );
}

function SubjectRoute() {
  return (
    <AuthGate>
      <ProfileGate>
        <SubjectDetailPage />
      </ProfileGate>
    </AuthGate>
  );
}

function SearchRoute() {
  return (
    <AuthGate>
      <ProfileGate>
        <SearchPage />
      </ProfileGate>
    </AuthGate>
  );
}

function ProfileRoute() {
  return (
    <AuthGate>
      <ProfileGate>
        <ProfilePage />
      </ProfileGate>
    </AuthGate>
  );
}

function AdminRoute() {
  return (
    <AuthGate>
      <ProfileGate>
        <AdminPage />
      </ProfileGate>
    </AuthGate>
  );
}

// ── Routes ────────────────────────────────────────────────────────────────────
const rootRoute = createRootRoute({ component: Root });

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  beforeLoad: () => {
    throw redirect({ to: "/dashboard" });
  },
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  component: LoginPage,
});

const setupRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/setup",
  component: SetupRoute,
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard",
  component: DashboardRoute,
});

const subjectRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/subject/$subjectId",
  component: SubjectRoute,
});

const searchRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/search",
  component: SearchRoute,
});

const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/profile",
  component: ProfileRoute,
});

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: AdminRoute,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  loginRoute,
  setupRoute,
  dashboardRoute,
  subjectRoute,
  searchRoute,
  profileRoute,
  adminRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}

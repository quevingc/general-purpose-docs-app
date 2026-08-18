import { Routes, Route } from "react-router-dom";
import { Suspense, lazy } from "react";
import PublicLayout from "@/components/PublicLayout";
import Home from "@/pages/public/Home";
import CategoryPage from "@/pages/public/CategoryPage";
import ProjectShowcase from "@/pages/public/ProjectShowcase";
import DocPage from "@/pages/public/DocPage";
import SearchResults from "@/pages/public/SearchResults";
import NotFound from "@/pages/public/NotFound";
import ProtectedRoute from "@/components/ProtectedRoute";

// Admin is a separate bundle: nobody but the admin ever loads Tiptap,
// the markdown editor, or any of the CMS screens.
const AdminLogin = lazy(() => import("@/pages/admin/Login"));
const AdminLayout = lazy(() => import("@/components/AdminLayout"));
const Dashboard = lazy(() => import("@/pages/admin/Dashboard"));
const CategoriesManager = lazy(() => import("@/pages/admin/CategoriesManager"));
const ProjectsManager = lazy(() => import("@/pages/admin/ProjectsManager"));
const ProjectEditor = lazy(() => import("@/pages/admin/ProjectEditor"));
const DocsManager = lazy(() => import("@/pages/admin/DocsManager"));
const DocEditor = lazy(() => import("@/pages/admin/DocEditor"));
const AdminSettings = lazy(() => import("@/pages/admin/Settings"));

function AdminFallback() {
  return (
    <div className="flex h-screen items-center justify-center bg-surface-base text-text-muted text-sm">
      Loading…
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/search" element={<SearchResults />} />
        <Route path="/c/:categorySlug" element={<CategoryPage />} />
        <Route path="/p/:categorySlug/:projectSlug" element={<ProjectShowcase />} />
        <Route path="/p/:categorySlug/:projectSlug/docs/:docSlug" element={<DocPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route
        path="/admin/login"
        element={
          <Suspense fallback={<AdminFallback />}>
            <AdminLogin />
          </Suspense>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <Suspense fallback={<AdminFallback />}>
              <AdminLayout />
            </Suspense>
          </ProtectedRoute>
        }
      >
        <Route
          index
          element={
            <Suspense fallback={<AdminFallback />}>
              <Dashboard />
            </Suspense>
          }
        />
        <Route
          path="categories"
          element={
            <Suspense fallback={<AdminFallback />}>
              <CategoriesManager />
            </Suspense>
          }
        />
        <Route
          path="projects"
          element={
            <Suspense fallback={<AdminFallback />}>
              <ProjectsManager />
            </Suspense>
          }
        />
        <Route
          path="projects/:id"
          element={
            <Suspense fallback={<AdminFallback />}>
              <ProjectEditor />
            </Suspense>
          }
        />
        <Route
          path="projects/:id/docs"
          element={
            <Suspense fallback={<AdminFallback />}>
              <DocsManager />
            </Suspense>
          }
        />
        <Route
          path="docs/:id"
          element={
            <Suspense fallback={<AdminFallback />}>
              <DocEditor />
            </Suspense>
          }
        />
        <Route
          path="settings"
          element={
            <Suspense fallback={<AdminFallback />}>
              <AdminSettings />
            </Suspense>
          }
        />
      </Route>
    </Routes>
  );
}


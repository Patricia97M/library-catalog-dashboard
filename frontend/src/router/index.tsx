import { createBrowserRouter, Navigate } from "react-router-dom";
import { lazy, Suspense } from "react";
import Layout from "../components/Layout";
import ProtectedRoute from "../components/ProtectedRoute";

const LoginPage = lazy(() => import("../features/auth/LoginPage"));
const RegisterPage = lazy(() => import("../features/auth/RegisterPage"));
const DashboardPage = lazy(() => import("../features/dashboard/DashboardPage"));
const BookListPage = lazy(() => import("../features/books/BookListPage"));
const BookCreatePage = lazy(() => import("../features/books/BookCreatePage"));
const BookDetailPage = lazy(() => import("../features/books/BookDetailPage"));
const BookEditPage = lazy(() => import("../features/books/BookEditPage"));

function SuspenseWrapper({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <div className="rounded-2xl border border-white/70 bg-white/80 px-6 py-5 shadow-[0_18px_50px_rgba(15,23,42,0.08)] backdrop-blur">
            <div className="animate-spin rounded-full border-2 border-blue-500/20 border-t-blue-600 h-8 w-8" />
          </div>
        </div>
      }
    >
      {children}
    </Suspense>
  );
}

export const router = createBrowserRouter([
  {
    path: "/login",
    element: (
      <SuspenseWrapper>
        <LoginPage />
      </SuspenseWrapper>
    ),
  },
  {
    path: "/register",
    element: (
      <SuspenseWrapper>
        <RegisterPage />
      </SuspenseWrapper>
    ),
  },
  {
    path: "/",
    element: <ProtectedRoute />,
    children: [
      {
        element: <Layout />,
        children: [
          { index: true, element: <Navigate to="/dashboard" replace /> },
          {
            path: "dashboard",
            element: (
              <SuspenseWrapper>
                <DashboardPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: "books",
            element: (
              <SuspenseWrapper>
                <BookListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: "books/new",
            element: (
              <SuspenseWrapper>
                <BookCreatePage />
              </SuspenseWrapper>
            ),
          },
          {
            path: "books/:id",
            element: (
              <SuspenseWrapper>
                <BookDetailPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: "books/:id/edit",
            element: (
              <SuspenseWrapper>
                <BookEditPage />
              </SuspenseWrapper>
            ),
          },
        ],
      },
    ],
  },
]);

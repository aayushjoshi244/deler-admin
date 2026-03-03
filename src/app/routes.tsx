import { createBrowserRouter, Navigate } from "react-router-dom";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { Layout } from "../components/Layout";
import { LoginPage } from "../pages/auth/LoginPage";
import { BrandListPage } from "../pages/brands/BrandListPage";
import { AddBrandPage } from "../pages/brands/AddBrandPage";
import { BrandDetailPage } from "../pages/brands/BrandDetailPage";
import { AddModelPage } from "../pages/brands/AddModelPage";

function ComingSoon({ title }: { title: string }) {
  return (
    <div style={{ padding: 16, border: "1px solid #eee", borderRadius: 12 }}>
      <h2 style={{ marginTop: 0 }}>{title}</h2>
      <div style={{ opacity: 0.7 }}>Coming soon</div>
    </div>
  );
}

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },

  {
    path: "/",
    element: (
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <BrandListPage /> },
      { path: "brands/new", element: <AddBrandPage /> },
      { path: "brands/:brandId", element: <BrandDetailPage /> },
      { path: "brands/:brandId/models/new", element: <AddModelPage /> },

      // placeholders for future modules
      { path: "vendors", element: <ComingSoon title="Vendors" /> },
      { path: "products", element: <ComingSoon title="Products" /> },
      { path: "orders", element: <ComingSoon title="Orders" /> },
      { path: "users", element: <ComingSoon title="Users" /> },
      { path: "settings", element: <ComingSoon title="Settings" /> },

      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);
import { createBrowserRouter, Navigate } from "react-router-dom";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { AppShell } from "../components/app/AppShell";
import { LoginPage } from "../pages/auth/LoginPage";
import { DashboardPage } from "../pages/dashboard/DashboardPage";
import { BrandListPage } from "../pages/brands/BrandListPage";
import { AddBrandPage } from "../pages/brands/AddBrandPage";
import { BrandDetailPage } from "../pages/brands/BrandDetailPage";
import { AddModelPage } from "../pages/brands/AddModelPage";
import { VendorListPage } from "../pages/vendors/VendorListPage";
import { VendorDetailPage } from "../pages/vendors/VendorDetailPage";
import { ProductListPage } from "../pages/products/ProductListPage";
import { ProductDetailPage } from "../pages/products/ProductDetailPage";
import { CategoryListPage } from "../pages/categories/CategoryListPage";
import { AddCategoryPage } from "../pages/categories/AddCategoryPage";
import { EditCategoryPage } from "../pages/categories/EditCategoryPage";
import { UserListPage } from "../pages/users/UserListPage";
import { UserDetailPage } from "../pages/users/UserDetailPage";
import { OrderListPage } from "../pages/orders/OrderListPage";
import { OrderDetailPage } from "../pages/orders/OrderDetailPage";

function ComingSoon({ title }: { title: string }) {
  return (
    <div className="card">
      <div className="cardInner">
        <div className="h1">{title}</div>
        <div className="sub">Coming soon</div>
      </div>
    </div>
  );
}

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },

  {
    path: "/",
    element: (
      <ProtectedRoute>
        <AppShell />
      </ProtectedRoute>
    ),
    children: [
      // 🔥 REAL DASHBOARD
      { index: true, element: <DashboardPage /> },

      // 🔥 BRANDS MODULE
      { path: "brands", element: <BrandListPage /> },
      { path: "brands/new", element: <AddBrandPage /> },
      { path: "brands/:brandId", element: <BrandDetailPage /> },
      { path: "brands/:brandId/models/new", element: <AddModelPage /> },

      // ✅ CATEGORIES
      { path: "categories", element: <CategoryListPage /> },
      { path: "categories/new", element: <AddCategoryPage /> },
      { path: "categories/:categoryId/edit", element: <EditCategoryPage /> },

      // ✅ VENDORS
      { path: "vendors", element: <VendorListPage /> },
      { path: "vendors/:vendorUid", element: <VendorDetailPage /> },

      // ✅ PRODUCTS
      { path: "products", element: <ProductListPage /> },
      { path: "products/:productId", element: <ProductDetailPage /> },

      // keep these later
      { path: "/users", element: <UserListPage /> },
      { path: "/users/:userId", element: <UserDetailPage /> },
      { path: "/orders", element: <OrderListPage /> },
      { path: "/orders/:userId/:orderId", element: <OrderDetailPage /> },
      { path: "settings", element: <ComingSoon title="Settings" /> },

      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);

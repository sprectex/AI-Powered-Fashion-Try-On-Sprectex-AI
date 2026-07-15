import { Navigate, RouterProvider, createBrowserRouter } from "react-router-dom";
import {
  HomeLayout,
  Landing,
  Shop,
  VirtualStudio,
  QuickTryOn,
  Search,
  Cart,
  OrderConfirmation,
  Checkout,
  OrderHistory,
  SingleProduct,
  SavedItems,
  AdminProducts,
  AdminOrders,
  AdminLogin,
} from "./pages";
import { isAdminSessionActive } from "./utils/adminSession";

const RequireAdmin = ({ children }: { children: JSX.Element }) => {
  if (!isAdminSessionActive()) {
    return <Navigate to="/admin" replace />;
  }

  return children;
};

const router = createBrowserRouter([
  {
    path: "/",
    element: <HomeLayout />,
    children: [
      { index: true, element: <Landing /> },
      { path: "shop", element: <Shop /> },
      { path: "shop/:category", element: <Shop /> },
      { path: "virtual-studio", element: <VirtualStudio /> },
      { path: "quick-try-on", element: <QuickTryOn /> },
      { path: "search", element: <Search /> },
      { path: "cart", element: <Cart /> },
      { path: "order-confirmation", element: <OrderConfirmation /> },
      { path: "order-history", element: <OrderHistory /> },
      // Aliases — avoid ErrorBoundary when users hit /order or /orders
      { path: "order", element: <Navigate to="/order-history" replace /> },
      { path: "orders", element: <Navigate to="/order-history" replace /> },
      { path: "tracking", element: <Navigate to="/order-history" replace /> },
      { path: "saved-items", element: <SavedItems /> },
      { path: "checkout", element: <Checkout /> },
      { path: "product/:id", element: <SingleProduct /> },
      { path: "admin", element: <AdminLogin /> },
      {
        path: "admin/products",
        element: (
          <RequireAdmin>
            <AdminProducts />
          </RequireAdmin>
        ),
      },
      {
        path: "admin/orders",
        element: (
          <RequireAdmin>
            <AdminOrders />
          </RequireAdmin>
        ),
      },
    ],
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
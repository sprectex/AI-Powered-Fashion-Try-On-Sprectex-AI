import { Navigate, RouterProvider, createBrowserRouter } from "react-router-dom";
import {
  HomeLayout,
  Landing,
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

/** Old multi-page shop/try-on URLs → single AI Mirror home (with optional hash). */
const ToHome = ({ hash = "" }: { hash?: string }) => (
  <Navigate to={`/${hash}`} replace />
);

const router = createBrowserRouter([
  {
    path: "/",
    element: <HomeLayout />,
    children: [
      { index: true, element: <Landing /> },
      { path: "shop", element: <ToHome hash="#catalogue" /> },
      { path: "shop/:category", element: <ToHome hash="#catalogue" /> },
      { path: "virtual-studio", element: <ToHome hash="#studio" /> },
      { path: "quick-try-on", element: <ToHome hash="#studio" /> },
      { path: "search", element: <ToHome hash="#catalogue" /> },
      { path: "product/:id", element: <ToHome hash="#catalogue" /> },
      { path: "cart", element: <ToHome /> },
      { path: "checkout", element: <ToHome /> },
      { path: "order-confirmation", element: <ToHome /> },
      { path: "order-history", element: <ToHome /> },
      { path: "order", element: <ToHome /> },
      { path: "orders", element: <ToHome /> },
      { path: "tracking", element: <ToHome /> },
      { path: "saved-items", element: <ToHome hash="#catalogue" /> },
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

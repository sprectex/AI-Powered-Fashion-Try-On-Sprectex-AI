import { RouterProvider, createBrowserRouter } from "react-router-dom";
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
} from "./pages";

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
      { path: "saved-items", element: <SavedItems /> },
      { path: "checkout", element: <Checkout /> },
      { path: "product/:id", element: <SingleProduct /> },
    ],
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
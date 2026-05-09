import { Outlet } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import FashionChatbot from "../components/FashionChatbot";
import { ScrollToTop } from "../components";

const HomeLayout = () => {
  return (
    <>
      <ScrollToTop />
      <Header />
      <Outlet />
      <Footer />
      <FashionChatbot />
    </>
  );
};
export default HomeLayout;

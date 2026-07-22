import { Outlet } from "react-router-dom";
import BrandLabel from "../components/BrandLabel";
import CustomCursor from "../components/CustomCursor";
import FashionChatbot from "../components/FashionChatbot";
import Footer from "../components/Footer";
import SmoothScroll from "../components/SmoothScroll";
import { ScrollToTop } from "../components";

const HomeLayout = () => {
  return (
    <>
      <SmoothScroll />
      <ScrollToTop />
      <CustomCursor />
      <div className="font-sans bg-obsidian text-zinc-100">
        <BrandLabel />
        <Outlet />
        <Footer />
        <FashionChatbot />
      </div>
    </>
  );
};

export default HomeLayout;

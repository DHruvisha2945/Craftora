import { Outlet } from "react-router-dom";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import CartDrawer from "@/components/common/CartDrawer";
import BackToTop from "@/components/common/BackToTop";

function CustomerLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F7F1E5] text-[#1E3557]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <BackToTop />
    </div>
  );
}

export default CustomerLayout;

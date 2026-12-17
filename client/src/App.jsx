import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import AppRoutes from "@/routes/AppRoutes";
import { Toaster } from "@/components/ui/sonner";
import { ErrorBoundary } from "@/components/common/MotionPrimitives";
import "./App.css";

function ScrollToTop() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [pathname, search]);

  return null;
}

function App() {
  return (
    <ErrorBoundary>
      <ScrollToTop />
      <AppRoutes />
      <Toaster />
    </ErrorBoundary>
  );
}

export default App;

import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/context/useAuth";
import { PageTransition } from "@/components/common/MotionPrimitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const infoMessage = location.state?.message || "";

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.email || !form.password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);
      const result = await login(form);
      const user = result?.user || result?.data?.user;
      const role = String(user?.role || "").toLowerCase();

      toast.success(`Welcome back, ${user?.name || "friend"}!`);

      if (role === "admin") {
        navigate("/admin/dashboard");
      } else if (role === "artisan") {
        navigate(
          user?.artisanStatus === "approved"
            ? "/artisan/dashboard"
            : "/artisan/pending-approval"
        );
      } else {
        navigate(location.state?.from?.pathname || "/");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to log in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition>
      <main className="grid min-h-[calc(100vh-110px)] grid-cols-1 bg-[#F7F1E5] lg:grid-cols-2">
        <section
          className="relative hidden items-end p-14 text-[#F7F1E5] lg:flex"
          style={{
            backgroundImage:
              "linear-gradient(to top, rgba(30, 53, 87, 0.92), rgba(30, 53, 87, 0.45)), url('/images/stories/craftora-story.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="max-w-md">
            <span className="font-montserrat text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C59B27]">
              Craftora · Made by Hand
            </span>
            <h1 className="mt-3 font-cormorant text-5xl font-medium text-[#F7F1E5]">
              Behind every creation, there is a creator.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#F7F1E5]/85">
              Sign in to track your orders, manage your wishlist, or tend your
              independent artisan studio.
            </p>
          </div>
        </section>

        <section className="flex items-center justify-center px-6 py-14">
          <div className="w-full max-w-md rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/70 p-8 sm:p-10">
            <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B85A3A]">
              Welcome Back
            </span>
            <h2 className="mt-2 font-cormorant text-4xl font-semibold text-[#1E3557]">
              Sign in to Craftora
            </h2>
            <p className="mt-2 text-sm text-[#1E3557]/75">
              Continue exploring authentic Indian handmade creations.
            </p>

            {infoMessage && (
              <div className="mt-4 rounded-sm border border-[#C59B27]/50 bg-[#F7F1E5] p-3 text-xs text-[#1E3557]">
                {infoMessage}
              </div>
            )}

            {error && (
              <div
                className="mt-4 rounded-sm border border-[#964428]/35 bg-[#964428]/10 p-3 text-xs font-medium text-[#964428]"
                role="alert"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-medium text-[#B85A3A] hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    className="pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#1E3557]/60 hover:text-[#1E3557]"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign In"}
                {!loading && <ArrowRight size={16} />}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-[#1E3557]/80">
              New to Craftora?{" "}
              <Link
                to="/register"
                className="font-semibold text-[#B85A3A] hover:underline"
              >
                Create an account
              </Link>
            </p>
          </div>
        </section>
      </main>
    </PageTransition>
  );
}

export default Login;

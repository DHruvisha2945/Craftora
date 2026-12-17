import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/context/useAuth";
import { PageTransition } from "@/components/common/MotionPrimitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "customer",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (form.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    try {
      setLoading(true);
      const registrationData = {
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
      };
      await register(registrationData);

      if (form.role === "artisan") {
        toast.success(
          "Artisan application submitted! Awaiting admin approval."
        );
        navigate("/artisan/pending-approval");
      } else {
        toast.success("Welcome to Craftora!");
        navigate("/");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to create your account. Please try again."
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
              "linear-gradient(to top, rgba(30, 53, 87, 0.92), rgba(30, 53, 87, 0.45)), url('/images/stories/indian-crafts.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="max-w-md">
            <span className="font-montserrat text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C59B27]">
              A Marketplace of Meaning
            </span>
            <h1 className="mt-3 font-cormorant text-5xl font-medium text-[#F7F1E5]">
              Made by hand. Meant to be cherished.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#F7F1E5]/85">
              Join as a customer to discover authentic regional creations, or
              apply as an independent artisan to open your Craftora studio.
            </p>
          </div>
        </section>

        <section className="flex items-center justify-center px-6 py-14">
          <div className="w-full max-w-md rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/70 p-8 sm:p-10">
            <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B85A3A]">
              Join Craftora
            </span>
            <h2 className="mt-2 font-cormorant text-4xl font-semibold text-[#1E3557]">
              Create Your Account
            </h2>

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
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  name="name"
                  placeholder="Your full name"
                  value={form.name}
                  onChange={handleChange}
                  autoComplete="name"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="register-email">Email Address</Label>
                <Input
                  id="register-email"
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
                <Label htmlFor="register-password">Password</Label>
                <div className="relative">
                  <Input
                    id="register-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="At least 6 characters"
                    value={form.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    className="pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#1E3557]/60"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  placeholder="Re-enter your password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label>I want to join as</Label>
                <Select
                  value={form.role}
                  onValueChange={(val) => setForm({ ...form, role: val })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="customer">
                      Customer — explore and shop
                    </SelectItem>
                    <SelectItem value="artisan">
                      Artisan — apply to sell handmade work
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={loading}
              >
                {loading ? "Creating account..." : "Create Account"}
                {!loading && <ArrowRight size={16} />}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-[#1E3557]/80">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-[#B85A3A] hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </section>
      </main>
    </PageTransition>
  );
}

export default Register;

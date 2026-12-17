
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { useAuth } from "../../context/useAuth";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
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

      if (role === "admin") navigate("/admin/dashboard");
      else if (role === "artisan") navigate("/artisan/dashboard");
      else navigate(location.state?.from?.pathname || "/");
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
    <main className="auth-page">
      <section className="auth-visual">
        <div className="auth-visual-content">
          <span className="auth-eyebrow">CRAFTORA · MADE BY HAND</span>
          <h1>Every creation<br />has a story.</h1>
          <p>Discover beautiful handmade pieces and the people behind them.</p>
        </div>
      </section>

      <section className="auth-form-side">
        <div className="auth-form-wrap">
          <Link to="/" className="auth-brand">CRAFTORA<span>.</span></Link>
          <p className="auth-kicker">WELCOME BACK</p>
          <h2>Sign in to your account</h2>
          <p className="auth-description">
            Continue exploring thoughtful handmade creations.
          </p>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />

            <label htmlFor="password">Password</label>
            <div className="auth-password-field">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="auth-switch">
            New to Craftora? <Link to="/register">Create an account</Link>
          </p>
          <Link to="/" className="auth-back-home">← Back to home</Link>
        </div>
      </section>
    </main>
  );
}

export default Login;

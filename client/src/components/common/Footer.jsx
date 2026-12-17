import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { ArrowRight } from "lucide-react";

import { useAuth } from "@/context/useAuth";
import { subscribeNewsletter } from "@/services/userService";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

function Footer() {
  const { user } = useAuth();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const accountPath = user ? "/profile" : "/login";
  const ordersPath = user ? "/my-orders" : "/login";

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    try {
      setSubmitting(true);
      const res = await subscribeNewsletter(email.trim(), "footer");
      toast.success(res.message || "Subscribed to Craftora dispatches!");
      setEmail("");
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Please enter a valid email address."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="border-t border-[#C59B27]/25 bg-[#1E3557] text-[#F7F1E5]">
      <div className="mx-auto grid w-[min(1280px,90%)] grid-cols-1 gap-10 py-16 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Link
            to="/"
            className="font-cormorant text-4xl font-bold tracking-[0.06em] text-[#F7F1E5]"
          >
            CRAFTORA<span className="text-[#C59B27]">.</span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#F7F1E5]/80">
            Made by hand. Meant to be cherished. Celebrating authentic Indian
            craftsmanship and connecting independent makers directly with thoughtful homes.
          </p>

          <form onSubmit={handleSubscribe} className="mt-6 max-w-md">
            <p className="mb-2 font-montserrat text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C59B27]">
              Studio Dispatches & Craft Stories
            </p>
            <div className="flex gap-2">
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="border-[#F7F1E5]/25 bg-[#F7F1E5]/10 text-[#F7F1E5] placeholder:text-[#F7F1E5]/55 focus-visible:border-[#C59B27]"
              />
              <Button type="submit" disabled={submitting} className="shrink-0">
                {submitting ? "Saving..." : "Join"}
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </form>
        </div>

        <div className="flex flex-col gap-2.5 text-sm">
          <h4 className="mb-1 font-montserrat text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C59B27]">
            Explore
          </h4>
          <Link to="/" className="text-[#F7F1E5]/80 hover:text-[#F7F1E5]">
            Home
          </Link>
          <Link to="/products" className="text-[#F7F1E5]/80 hover:text-[#F7F1E5]">
            Shop All
          </Link>
          <Link to="/collections" className="text-[#F7F1E5]/80 hover:text-[#F7F1E5]">
            Collections
          </Link>
          <Link to="/artisans" className="text-[#F7F1E5]/80 hover:text-[#F7F1E5]">
            Our Artisans
          </Link>
          <Link to="/about" className="text-[#F7F1E5]/80 hover:text-[#F7F1E5]">
            Our Story
          </Link>
        </div>

        <div className="flex flex-col gap-2.5 text-sm">
          <h4 className="mb-1 font-montserrat text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C59B27]">
            Your Account
          </h4>
          {!user && (
            <Link to="/register" className="text-[#F7F1E5]/80 hover:text-[#F7F1E5]">
              Create Account
            </Link>
          )}
          <Link to={accountPath} className="text-[#F7F1E5]/80 hover:text-[#F7F1E5]">
            My Account
          </Link>
          <Link to="/wishlist" className="text-[#F7F1E5]/80 hover:text-[#F7F1E5]">
            Wishlist
          </Link>
          <Link to="/cart" className="text-[#F7F1E5]/80 hover:text-[#F7F1E5]">
            Shopping Bag
          </Link>
          <Link to={ordersPath} className="text-[#F7F1E5]/80 hover:text-[#F7F1E5]">
            My Orders
          </Link>
        </div>

        <div className="flex flex-col gap-2.5 text-sm">
          <h4 className="mb-1 font-montserrat text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C59B27]">
            Policies & Care
          </h4>
          <Link to="/contact" className="text-[#F7F1E5]/80 hover:text-[#F7F1E5]">
            Contact Us
          </Link>
          <Link to="/shipping-policy" className="text-[#F7F1E5]/80 hover:text-[#F7F1E5]">
            Shipping Policy
          </Link>
          <Link to="/return-policy" className="text-[#F7F1E5]/80 hover:text-[#F7F1E5]">
            Return Policy
          </Link>
          <Link to="/privacy-policy" className="text-[#F7F1E5]/80 hover:text-[#F7F1E5]">
            Privacy Policy
          </Link>
          <Link to="/terms" className="text-[#F7F1E5]/80 hover:text-[#F7F1E5]">
            Terms & Conditions
          </Link>
        </div>
      </div>

      <div className="border-t border-[#F7F1E5]/12 py-5 text-center text-xs text-[#F7F1E5]/65">
        © {new Date().getFullYear()} Craftora · Behind every creation, there is a creator.
      </div>
    </footer>
  );
}

export default Footer;

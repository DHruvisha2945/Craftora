
import { Link } from "react-router-dom";

import { useAuth } from "../../context/useAuth";

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
      <path d="M13.5 21v-8h2.7l.4-3.1h-3.1V8c0-.9.3-1.5 1.6-1.5h1.7V3.7c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2H7.3V13h2.8v8z" />
    </svg>
  );
}

function PinterestIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
      <path d="M12 2a10 10 0 0 0-3.64 19.32c-.02-.83 0-1.82.2-2.72l1.3-5.52s-.33-.66-.33-1.64c0-1.54.9-2.69 2.03-2.69.96 0 1.42.72 1.42 1.58 0 .96-.61 2.4-.92 3.73-.26 1.12.56 2.03 1.66 2.03 1.99 0 3.53-2.1 3.53-5.13 0-2.68-1.93-4.55-4.69-4.55-3.2 0-5.08 2.4-5.08 4.88 0 .97.37 2.02.83 2.59.09.11.1.21.07.33l-.31 1.25c-.05.2-.16.24-.37.14-1.4-.65-2.28-2.7-2.28-4.35 0-3.54 2.57-6.8 7.4-6.8 3.88 0 6.9 2.77 6.9 6.47 0 3.86-2.43 6.96-5.8 6.96-1.13 0-2.2-.59-2.56-1.29l-.7 2.67c-.25.97-.94 2.18-1.4 2.92A10 10 0 1 0 12 2z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="18" cy="6" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function Footer() {
  const { user } = useAuth();

  const accountPath = user ? "/profile" : "/login";
  const ordersPath = user ? "/my-orders" : "/login";

  return (
    <footer className="craftora-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            CRAFTORA<span>.</span>
          </Link>

          <p>
            Celebrating the beauty of Indian craftsmanship.
            Every handmade creation carries a story worth sharing.
          </p>

          <div className="footer-socials">
            <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook">
              <FacebookIcon />
            </a>

            <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram">
              <InstagramIcon />
            </a>

            <a href="https://www.pinterest.com/" target="_blank" rel="noreferrer" aria-label="Pinterest">
              <PinterestIcon />
            </a>
          </div>
        </div>

        <div className="footer-column">
          <h4>EXPLORE</h4>
          <Link to="/">Home</Link>
          <Link to="/products">Shop All</Link>
          <Link to="/collections">Collections</Link>
          <Link to="/artisans">Our Artisans</Link>
        </div>

        <div className="footer-column">
          <h4>YOUR ACCOUNT</h4>
          {!user && <Link to="/register">Create Account</Link>}
          <Link to={accountPath}>My Account</Link>
          <Link to={user ? "/wishlist" : "/login"}>Wishlist</Link>
          <Link to={user ? "/cart" : "/login"}>Shopping Cart</Link>
          <Link to={ordersPath}>My Orders</Link>
        </div>

        <div className="footer-column">
          <h4>CRAFTORA</h4>
          <Link to="/about">Our Story</Link>
          <a href="mailto:hello@craftora.com">Contact Us</a>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2026 Craftora. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;

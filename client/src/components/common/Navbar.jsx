
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

import {
  Search,
  Heart,
  ShoppingBag,
  UserRound,
  Menu,
  X,
} from "lucide-react";

import { useAuth } from "../../context/useAuth";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");

  const navigate = useNavigate();
  const { user } = useAuth();

  const links = [
    { label: "Home", path: "/" },
    { label: "Shop All", path: "/products" },
    { label: "Collections", path: "/collections" },
    { label: "Our Artisans", path: "/artisans" },
    { label: "Our Story", path: "/about" },
  ];

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();

    const query = searchText.trim();

    if (!query) return;

    navigate(`/products?search=${encodeURIComponent(query)}`);

    setSearchOpen(false);
    setSearchText("");
    closeMenu();
  };

  const getAccountPath = () => {
    if (!user) return "/login";

    if (user.role === "admin") {
      return "/admin/dashboard";
    }

    if (user.role === "artisan") {
      return user.artisanStatus === "approved"
        ? "/artisan/dashboard"
        : "/artisan/pending-approval";
    }

    return "/profile";
  };

  return (
    <header className="navbar">
      <div className="announcement-bar">
        DISCOVER THE BEAUTY OF INDIAN HANDMADE CRAFTS
      </div>

      <div className="navbar-main">
        <button
          type="button"
          className="mobile-menu-button navbar-icon"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>

        <Link to="/" className="navbar-logo" onClick={closeMenu}>
          CRAFTORA
        </Link>

        <nav className={`navbar-links ${menuOpen ? "open" : ""}`}>
          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              onClick={closeMenu}
              end={link.path === "/"}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="navbar-actions">
          <button
            type="button"
            className="navbar-icon"
            aria-label="Search products"
            onClick={() => setSearchOpen((prev) => !prev)}
          >
            {searchOpen ? <X size={20} /> : <Search size={20} />}
          </button>

          <Link
            to={user ? "/wishlist" : "/login"}
            className="navbar-icon"
            aria-label="Wishlist"
          >
            <Heart size={20} />
          </Link>

          <Link
            to={user ? "/cart" : "/login"}
            className="navbar-icon"
            aria-label="Shopping cart"
          >
            <ShoppingBag size={20} />
          </Link>

          <Link
            to={getAccountPath()}
            className="navbar-icon"
            aria-label="My account"
          >
            <UserRound size={20} />
          </Link>
        </div>
      </div>

      {searchOpen && (
        <div className="navbar-search-panel">
          <form
            onSubmit={handleSearch}
            className="navbar-search-form"
          >
            <Search size={19} />

            <input
              type="search"
              placeholder="Search handmade products, categories, artisans..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              autoFocus
            />

            <button type="submit">Search</button>
          </form>
        </div>
      )}
    </header>
  );
}

export default Navbar;

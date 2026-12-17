import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Search,
  Heart,
  ShoppingBag,
  UserRound,
  Menu,
  X,
  LogOut,
  Package,
  LayoutDashboard,
  Clock,
} from "lucide-react";

import { useAuth } from "@/context/useAuth";
import { useCart } from "@/context/useCart";
import { useWishlist } from "@/context/useWishlist";
import { getSearchSuggestions } from "@/services/productService";
import { formatPrice } from "@/utils/formatPrice";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

const RECENT_SEARCHES_KEY = "craftoraRecentSearches";

function readRecentSearches() {
  try {
    const parsed = JSON.parse(localStorage.getItem(RECENT_SEARCHES_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [recentSearches, setRecentSearches] = useState(readRecentSearches);
  const [suggestions, setSuggestions] = useState(null);

  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { cartCount, setCartDrawerOpen } = useCart();
  const { wishlistCount } = useWishlist();
  const debounceRef = useRef(null);

  const links = [
    { label: "Home", path: "/" },
    { label: "Shop All", path: "/products" },
    { label: "Collections", path: "/collections" },
    { label: "Our Artisans", path: "/artisans" },
    { label: "Our Story", path: "/about" },
  ];

  useEffect(() => {
    if (!searchOpen) return;

    const trimmed = searchText.trim();
    if (!trimmed) {
      return;
    }

    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await getSearchSuggestions(trimmed);
        setSuggestions(res?.suggestions || null);
      } catch {
        setSuggestions(null);
      }
    }, 220);

    return () => clearTimeout(debounceRef.current);
  }, [searchText, searchOpen]);

  const saveRecentSearch = (term) => {
    const updated = [
      term,
      ...recentSearches.filter((t) => t.toLowerCase() !== term.toLowerCase()),
    ].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const query = searchText.trim();
    if (!query) return;

    saveRecentSearch(query);
    navigate(`/search?q=${encodeURIComponent(query)}`);
    setSearchOpen(false);
    setSearchText("");
    setMenuOpen(false);
  };

  const runQuickSearch = (term) => {
    saveRecentSearch(term);
    navigate(`/search?q=${encodeURIComponent(term)}`);
    setSearchOpen(false);
    setSearchText("");
  };

  const dashboardPath =
    user?.role === "admin"
      ? "/admin/dashboard"
      : user?.role === "artisan"
      ? user?.artisanStatus === "approved"
        ? "/artisan/dashboard"
        : "/artisan/pending-approval"
      : "/profile";

  return (
    <header className="sticky top-0 z-40 border-b border-[#1E3557]/12 bg-[#F7F1E5]/95 backdrop-blur-sm">
      <div className="bg-[#1E3557] px-4 py-2 text-center font-montserrat text-[10px] font-medium uppercase tracking-[0.18em] text-[#F7F1E5]">
        Made by hand. Meant to be cherished. &nbsp;·&nbsp; Complimentary shipping above ₹1,499
      </div>

      <div className="mx-auto flex min-h-[76px] w-[min(1360px,94%)] items-center justify-between gap-4">
        <button
          type="button"
          className="inline-flex items-center justify-center p-1 text-[#1E3557] lg:hidden"
          onClick={() => setMenuOpen(true)}
          aria-label="Open navigation menu"
        >
          <Menu size={22} />
        </button>

        <Link
          to="/"
          className="font-cormorant text-3xl font-bold tracking-[0.06em] text-[#1E3557]"
        >
          CRAFTORA<span className="text-[#B85A3A]">.</span>
        </Link>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Main navigation">
          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              className={({ isActive }) =>
                `font-montserrat text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                  isActive
                    ? "text-[#B85A3A] border-b border-[#B85A3A] pb-0.5"
                    : "text-[#1E3557] hover:text-[#B85A3A]"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#1E3557] transition-colors hover:bg-[#EFE5D3] hover:text-[#B85A3A]"
            aria-label="Search products"
          >
            {searchOpen ? <X size={19} /> : <Search size={19} />}
          </button>

          <Link
            to="/wishlist"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-[#1E3557] transition-colors hover:bg-[#EFE5D3] hover:text-[#B85A3A]"
            aria-label="Wishlist"
          >
            <Heart size={19} />
            {wishlistCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-[#B85A3A] px-1 font-montserrat text-[9px] font-bold text-[#F7F1E5]">
                {wishlistCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setCartDrawerOpen(true)}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-[#1E3557] transition-colors hover:bg-[#EFE5D3] hover:text-[#B85A3A]"
            aria-label="Shopping bag"
          >
            <ShoppingBag size={19} />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-[#1E3557] px-1 font-montserrat text-[9px] font-bold text-[#F7F1E5]">
                {cartCount}
              </span>
            )}
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="inline-flex h-9 items-center gap-1.5 rounded-full px-2 text-[#1E3557] transition-colors hover:bg-[#EFE5D3] hover:text-[#B85A3A]"
                aria-label="Account menu"
              >
                <UserRound size={19} />
                {user && (
                  <span className="hidden max-w-[90px] truncate font-dm-sans text-xs font-medium sm:inline">
                    {user.name?.split(" ")[0]}
                  </span>
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              {user ? (
                <>
                  <DropdownMenuLabel>
                    {user.name} · {user.role}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate(dashboardPath)}>
                    <LayoutDashboard className="h-4 w-4 text-[#B85A3A]" />
                    {user.role === "customer" ? "My Account" : "Dashboard"}
                  </DropdownMenuItem>
                  {user.role === "customer" && (
                    <>
                      <DropdownMenuItem onClick={() => navigate("/my-orders")}>
                        <Package className="h-4 w-4 text-[#B85A3A]" />
                        My Orders
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => navigate("/wishlist")}>
                        <Heart className="h-4 w-4 text-[#B85A3A]" />
                        Wishlist ({wishlistCount})
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => {
                      logout();
                      navigate("/");
                    }}
                    className="text-[#964428]"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </DropdownMenuItem>
                </>
              ) : (
                <>
                  <DropdownMenuLabel>Welcome to Craftora</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate("/login")}>
                    Sign In
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("/register")}>
                    Create Account
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* SEARCH OVERLAY */}
      {searchOpen && (
        <div className="border-t border-[#1E3557]/12 bg-[#EFE5D3] px-4 py-5 shadow-md">
          <div className="mx-auto max-w-3xl">
            <form onSubmit={handleSearch} className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1E3557]/55" />
                <input
                  type="search"
                  placeholder="Search handmade earrings, pottery, textiles, or artisans..."
                  value={searchText}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setSearchText(nextVal);
                    if (!nextVal.trim()) setSuggestions(null);
                  }}
                  autoFocus
                  className="h-11 w-full rounded-sm border border-[#1E3557]/20 bg-[#F7F1E5] pl-10 pr-10 text-sm text-[#1E3557] focus:border-[#B85A3A] focus:outline-none"
                />
                {searchText && (
                  <button
                    type="button"
                    onClick={() => setSearchText("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#1E3557]/55 hover:text-[#1E3557]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <Button type="submit">Search</Button>
            </form>

            {suggestions && searchText.trim() ? (
              <div className="mt-4 grid grid-cols-1 gap-4 rounded-sm border border-[#1E3557]/12 bg-[#F7F1E5] p-4 sm:grid-cols-2">
                <div>
                  <p className="mb-2 font-montserrat text-[10px] font-semibold uppercase tracking-[0.15em] text-[#B85A3A]">
                    Matching Creations
                  </p>
                  {suggestions.products?.length > 0 ? (
                    <ul className="space-y-2">
                      {suggestions.products.map((prod) => (
                        <li key={prod._id}>
                          <Link
                            to={`/products/${prod._id}`}
                            onClick={() => setSearchOpen(false)}
                            className="flex items-center gap-3 rounded-xs p-1.5 hover:bg-[#EFE5D3]"
                          >
                            {prod.images?.[0] && (
                              <img
                                src={prod.images[0]}
                                alt={prod.name}
                                className="h-10 w-8 object-cover"
                              />
                            )}
                            <div>
                              <p className="text-sm font-medium text-[#1E3557]">
                                {prod.name}
                              </p>
                              <p className="text-xs text-[#1E3557]/70">
                                {formatPrice(prod.price)}
                              </p>
                            </div>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-[#1E3557]/60">No direct product matches</p>
                  )}
                </div>

                <div className="space-y-4">
                  <div>
                    <p className="mb-2 font-montserrat text-[10px] font-semibold uppercase tracking-[0.15em] text-[#B85A3A]">
                      Categories
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {suggestions.categories?.length > 0 ? (
                        suggestions.categories.map((cat) => (
                          <Link
                            key={cat._id}
                            to={`/products?category=${encodeURIComponent(cat.name)}`}
                            onClick={() => setSearchOpen(false)}
                            className="rounded-sm border border-[#1E3557]/15 bg-[#EFE5D3] px-2.5 py-1 text-xs text-[#1E3557] hover:border-[#B85A3A]"
                          >
                            {cat.name}
                          </Link>
                        ))
                      ) : (
                        <span className="text-xs text-[#1E3557]/60">—</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="mb-2 font-montserrat text-[10px] font-semibold uppercase tracking-[0.15em] text-[#B85A3A]">
                      Artisans & Studios
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {suggestions.shops?.map((shop) => (
                        <Link
                          key={shop._id}
                          to={`/artisans/${shop._id}`}
                          onClick={() => setSearchOpen(false)}
                          className="rounded-sm border border-[#1E3557]/15 bg-[#EFE5D3] px-2.5 py-1 text-xs text-[#1E3557] hover:border-[#B85A3A]"
                        >
                          {shop.shopName}
                        </Link>
                      ))}
                      {suggestions.artisans?.map((art) => (
                        <button
                          key={art._id}
                          type="button"
                          onClick={() => runQuickSearch(art.name)}
                          className="rounded-sm border border-[#1E3557]/15 bg-[#EFE5D3] px-2.5 py-1 text-xs text-[#1E3557] hover:border-[#B85A3A]"
                        >
                          {art.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              recentSearches.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-xs text-[#1E3557]/70">
                    <Clock className="h-3.5 w-3.5" /> Recent:
                  </span>
                  {recentSearches.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => runQuickSearch(term)}
                      className="rounded-sm border border-[#1E3557]/15 bg-[#F7F1E5] px-2.5 py-1 text-xs text-[#1E3557] hover:border-[#B85A3A]"
                    >
                      {term}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setRecentSearches([]);
                      localStorage.removeItem(RECENT_SEARCHES_KEY);
                    }}
                    className="ml-auto text-xs text-[#B85A3A] hover:underline"
                  >
                    Clear history
                  </button>
                </div>
              )
            )}
          </div>
        </div>
      )}

      {/* MOBILE NAV SHEET */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="bg-[#F7F1E5]">
          <SheetHeader className="border-b border-[#1E3557]/12 pb-4">
            <SheetTitle className="font-cormorant text-3xl font-bold tracking-wider">
              CRAFTORA<span className="text-[#B85A3A]">.</span>
            </SheetTitle>
          </SheetHeader>
          <nav className="mt-4 flex flex-col gap-3">
            {links.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === "/"}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `py-2 font-montserrat text-xs font-semibold uppercase tracking-[0.14em] ${
                    isActive ? "text-[#B85A3A]" : "text-[#1E3557]"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-6 border-t border-[#1E3557]/12 pt-5 space-y-2.5">
            {user ? (
              <>
                <Button asChild className="w-full" onClick={() => setMenuOpen(false)}>
                  <Link to={dashboardPath}>
                    {user.role === "customer" ? "My Account" : "Open Dashboard"}
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    logout();
                    setMenuOpen(false);
                    navigate("/");
                  }}
                >
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Button asChild className="w-full" onClick={() => setMenuOpen(false)}>
                  <Link to="/login">Sign In</Link>
                </Button>
                <Button asChild variant="outline" className="w-full" onClick={() => setMenuOpen(false)}>
                  <Link to="/register">Create Account</Link>
                </Button>
              </>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}

export default Navbar;

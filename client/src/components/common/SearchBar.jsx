
import { Search, X } from "lucide-react";
import { useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";

function SearchBar({
  onSearch,
  placeholder = "Search handmade products...",
}) {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  function handleSubmit(event) {
    event.preventDefault();

    const search = query.trim();

    onSearch?.(search);

    const params = new URLSearchParams();

    // Preserve category when searching from the products page
    if (location.pathname === "/products") {
      const category = searchParams.get("category");

      if (category) {
        params.set("category", category);
      }
    }

    if (search) {
      params.set("search", search);
    }

    navigate(`/products${params.toString() ? `?${params}` : ""}`);
  }

  function clearSearch() {
    setQuery("");
    onSearch?.("");

    const params = new URLSearchParams();

    if (location.pathname === "/products") {
      const category = searchParams.get("category");

      if (category) {
        params.set("category", category);
      }
    }

    navigate(`/products${params.toString() ? `?${params}` : ""}`);
  }

  return (
    <form className="craftora-search" onSubmit={handleSubmit}>
      <Search size={19} />

      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={placeholder}
        aria-label="Search products"
      />

      {query && (
        <button
          type="button"
          onClick={clearSearch}
          aria-label="Clear search"
        >
          <X size={17} />
        </button>
      )}

      <button type="submit" aria-label="Submit search">
        Search
      </button>

      <style>{`
        .craftora-search {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 10px 14px;
          border: 1px solid rgba(181, 131, 56, 0.45);
          background: var(--warm-alabaster);
          color: var(--deep-indigo);
        }

        .craftora-search input {
          flex: 1;
          min-width: 0;
          border: 0;
          outline: 0;
          background: transparent;
          color: var(--charcoal-espresso);
        }

        .craftora-search button {
          border: 0;
          background: transparent;
          color: var(--antique-brass);
          font-size: 0.75rem;
          font-weight: 700;
          cursor: pointer;
        }
      `}</style>
    </form>
  );
}

export default SearchBar;

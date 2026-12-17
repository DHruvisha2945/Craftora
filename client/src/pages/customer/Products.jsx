import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";

import { getProducts } from "@/services/productService";
import { getPublicShops } from "@/services/userService";
import {
  CURATED_COLLECTIONS,
  PRODUCT_CATEGORIES,
  PRODUCT_SORT_OPTIONS,
} from "@/utils/constants";
import ProductCard from "@/components/product/ProductCard";
import { PageTransition } from "@/components/common/MotionPrimitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Pagination } from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

function Products({ isSearchPage = false }) {
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedCategory = searchParams.get("category") || "";
  const selectedCollection = searchParams.get("collection") || "";
  const selectedArtisan = searchParams.get("artisan") || "";
  const searchTerm =
    searchParams.get("q") || searchParams.get("search") || "";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const inStockOnly = searchParams.get("inStock") === "true";
  const sort = searchParams.get("sort") || "newest";
  const page = Math.max(1, Number(searchParams.get("page") || 1));

  const [localSearch, setLocalSearch] = useState(searchTerm);
  const [localMinPrice, setLocalMinPrice] = useState(minPrice);
  const [localMaxPrice, setLocalMaxPrice] = useState(maxPrice);

  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setLocalSearch(searchTerm);
  }, [searchTerm]);

  useEffect(() => {
    setLocalMinPrice(minPrice);
    setLocalMaxPrice(maxPrice);
  }, [minPrice, maxPrice]);

  useEffect(() => {
    let active = true;
    getPublicShops()
      .then((res) => {
        if (active) setShops(res?.shops || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);

    const load = async () => {
      try {
        const res = await getProducts({
          search: searchTerm,
          category: selectedCategory,
          collection: selectedCollection,
          artisan: selectedArtisan,
          minPrice,
          maxPrice,
          inStock: inStockOnly ? "true" : "",
          sort,
          page,
          limit: 12,
        });
        if (active) {
          setProducts(res?.products || []);
          setTotal(res?.total || 0);
          setTotalPages(res?.pages || 1);
        }
      } catch {
        if (active) {
          setProducts([]);
          setTotal(0);
          setTotalPages(1);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [
    searchTerm,
    selectedCategory,
    selectedCollection,
    selectedArtisan,
    minPrice,
    maxPrice,
    inStockOnly,
    sort,
    page,
  ]);

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "" || value === false) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });
    if (!Object.prototype.hasOwnProperty.call(updates, "page")) {
      next.delete("page");
    }
    if (next.has("search") && updates.q !== undefined) {
      next.delete("search");
    }
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParams({ q: localSearch.trim(), search: "" });
  };

  const applyPriceFilter = (e) => {
    e.preventDefault();
    updateParams({ minPrice: localMinPrice, maxPrice: localMaxPrice });
  };

  const clearAllFilters = () => {
    setLocalSearch("");
    setLocalMinPrice("");
    setLocalMaxPrice("");
    setSearchParams({});
  };

  const activeCollectionObj = CURATED_COLLECTIONS.find(
    (c) => c.slug === selectedCollection
  );
  const activeArtisanObj = shops.find(
    (s) => String(s.artisan?._id) === String(selectedArtisan)
  );

  const hasFilters = Boolean(
    searchTerm ||
      selectedCategory ||
      selectedCollection ||
      selectedArtisan ||
      minPrice ||
      maxPrice ||
      inStockOnly
  );

  const renderFilterPanel = () => (
    <div className="space-y-6">
      <div>
        <h3 className="mb-3 font-montserrat text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1E3557]">
          Category
        </h3>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => updateParams({ category: "" })}
            className={`block w-full rounded-sm px-3 py-1.5 text-left text-sm transition-colors ${
              !selectedCategory
                ? "bg-[#1E3557] font-medium text-[#F7F1E5]"
                : "text-[#1E3557]/80 hover:bg-[#EFE5D3]"
            }`}
          >
            All Categories
          </button>
          {PRODUCT_CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => updateParams({ category: cat.name })}
              className={`block w-full rounded-sm px-3 py-1.5 text-left text-sm transition-colors ${
                selectedCategory.toLowerCase() === cat.name.toLowerCase()
                  ? "bg-[#1E3557] font-medium text-[#F7F1E5]"
                  : "text-[#1E3557]/80 hover:bg-[#EFE5D3]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-3 font-montserrat text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1E3557]">
          Curated Collection
        </h3>
        <Select
          value={selectedCollection || "all"}
          onValueChange={(val) =>
            updateParams({ collection: val === "all" ? "" : val })
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="All collections" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Collections</SelectItem>
            {CURATED_COLLECTIONS.map((col) => (
              <SelectItem key={col.slug} value={col.slug}>
                {col.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <h3 className="mb-3 font-montserrat text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1E3557]">
          Artisan Studio
        </h3>
        <Select
          value={selectedArtisan || "all"}
          onValueChange={(val) =>
            updateParams({ artisan: val === "all" ? "" : val })
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="All artisans" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Artisans</SelectItem>
            {shops.map((shop) => (
              <SelectItem key={shop._id} value={shop.artisan?._id || shop._id}>
                {shop.shopName} ({shop.artisan?.name})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <form onSubmit={applyPriceFilter} className="space-y-3">
        <h3 className="font-montserrat text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1E3557]">
          Price Range (₹)
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            min="0"
            placeholder="Min"
            value={localMinPrice}
            onChange={(e) => setLocalMinPrice(e.target.value)}
          />
          <Input
            type="number"
            min="0"
            placeholder="Max"
            value={localMaxPrice}
            onChange={(e) => setLocalMaxPrice(e.target.value)}
          />
        </div>
        <Button type="submit" variant="secondary" size="sm" className="w-full">
          Apply Price
        </Button>
      </form>

      <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[#1E3557]">
        <Checkbox
          checked={inStockOnly}
          onCheckedChange={(checked) =>
            updateParams({ inStock: checked === true ? "true" : "" })
          }
        />
        In Stock Only
      </label>

      {hasFilters && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={clearAllFilters}
          className="w-full"
        >
          Clear All Filters
        </Button>
      )}
    </div>
  );

  const pageTitle = isSearchPage
    ? "Search Results"
    : activeCollectionObj?.name || selectedCategory || "Shop All Handmade";

  return (
    <PageTransition>
      <div className="bg-[#F7F1E5] pb-20 pt-8">
        <div className="mx-auto w-[min(1280px,92%)]">
          <Breadcrumb className="mb-6">
            <BreadcrumbList>
              <BreadcrumbItem>
                <Link to="/" className="hover:text-[#B85A3A]">
                  Home
                </Link>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{pageTitle}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <header className="mb-10 rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/70 px-6 py-10 text-center sm:px-12">
            <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B85A3A]">
              Craftora Marketplace
            </span>
            <h1 className="mt-2 font-cormorant text-4xl font-medium text-[#1E3557] sm:text-5xl">
              {pageTitle}
            </h1>
            <p className="mx-auto mt-2.5 max-w-xl text-sm text-[#1E3557]/80">
              {searchTerm
                ? `Showing handmade creations matching "${searchTerm}".`
                : activeCollectionObj?.description ||
                  "Explore thoughtfully crafted pieces from approved Indian artisans."}
            </p>

            <form
              onSubmit={handleSearchSubmit}
              className="mx-auto mt-6 flex max-w-lg items-center gap-2"
            >
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1E3557]/55" />
                <Input
                  type="search"
                  placeholder="Search by product, craft, material, or artisan..."
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  className="pl-10 pr-9"
                />
                {localSearch && (
                  <button
                    type="button"
                    onClick={() => {
                      setLocalSearch("");
                      updateParams({ q: "", search: "" });
                    }}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#1E3557]/55 hover:text-[#1E3557]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <Button type="submit">Search</Button>
            </form>
          </header>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">
            {/* DESKTOP FILTER SIDEBAR */}
            <aside className="hidden rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/50 p-5 lg:block lg:self-start">
              {renderFilterPanel()}
            </aside>

            <div>
              {/* TOP BAR: COUNT, MOBILE FILTER TRIGGER, SORT */}
              <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-[#1E3557]/12 pb-4">
                <div className="flex items-center gap-3">
                  <Sheet
                    open={mobileFiltersOpen}
                    onOpenChange={setMobileFiltersOpen}
                  >
                    <SheetTrigger asChild>
                      <Button variant="outline" size="sm" className="lg:hidden">
                        <SlidersHorizontal className="h-4 w-4" />
                        Filters
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="overflow-y-auto">
                      <SheetHeader className="mb-4">
                        <SheetTitle>Filter Creations</SheetTitle>
                      </SheetHeader>
                      {renderFilterPanel()}
                    </SheetContent>
                  </Sheet>

                  <p className="text-sm text-[#1E3557]/80">
                    <strong className="text-[#1E3557]">{total}</strong>{" "}
                    {total === 1 ? "creation" : "creations"} found
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1E3557]/70">
                    Sort by
                  </span>
                  <Select
                    value={sort}
                    onValueChange={(value) => updateParams({ sort: value })}
                  >
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PRODUCT_SORT_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* ACTIVE FILTER CHIPS */}
              {hasFilters && (
                <div className="mb-6 flex flex-wrap items-center gap-2">
                  {searchTerm && (
                    <Badge variant="secondary" className="gap-1.5 py-1">
                      Search: {searchTerm}
                      <button
                        type="button"
                        onClick={() => updateParams({ q: "", search: "" })}
                        aria-label="Remove search filter"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  )}
                  {selectedCategory && (
                    <Badge variant="secondary" className="gap-1.5 py-1">
                      {selectedCategory}
                      <button
                        type="button"
                        onClick={() => updateParams({ category: "" })}
                        aria-label="Remove category filter"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  )}
                  {activeCollectionObj && (
                    <Badge variant="secondary" className="gap-1.5 py-1">
                      {activeCollectionObj.name}
                      <button
                        type="button"
                        onClick={() => updateParams({ collection: "" })}
                        aria-label="Remove collection filter"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  )}
                  {activeArtisanObj && (
                    <Badge variant="secondary" className="gap-1.5 py-1">
                      Studio: {activeArtisanObj.shopName}
                      <button
                        type="button"
                        onClick={() => updateParams({ artisan: "" })}
                        aria-label="Remove artisan filter"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  )}
                  {(minPrice || maxPrice) && (
                    <Badge variant="secondary" className="gap-1.5 py-1">
                      ₹{minPrice || 0} – ₹{maxPrice || "∞"}
                      <button
                        type="button"
                        onClick={() => {
                          setLocalMinPrice("");
                          setLocalMaxPrice("");
                          updateParams({ minPrice: "", maxPrice: "" });
                        }}
                        aria-label="Remove price filter"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  )}
                  {inStockOnly && (
                    <Badge variant="secondary" className="gap-1.5 py-1">
                      In Stock
                      <button
                        type="button"
                        onClick={() => updateParams({ inStock: "" })}
                        aria-label="Remove stock filter"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  )}
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="ml-1 text-xs font-semibold text-[#B85A3A] hover:underline"
                  >
                    Clear all
                  </button>
                </div>
              )}

              {/* PRODUCT GRID OR EMPTY/LOADING STATE */}
              {loading ? (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <div key={n} className="space-y-3">
                      <Skeleton className="aspect-[4/5] w-full" />
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                    </div>
                  ))}
                </div>
              ) : products.length === 0 ? (
                <div className="rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/65 px-6 py-16 text-center">
                  <Search className="mx-auto h-10 w-10 text-[#1E3557]/35" />
                  <h2 className="mt-4 font-cormorant text-3xl font-semibold text-[#1E3557]">
                    No handmade creations matched
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm text-[#1E3557]/75">
                    Try adjusting your search keywords, price range, or category filters to explore more creations.
                  </p>
                  <Button onClick={clearAllFilters} className="mt-6">
                    Reset All Filters
                  </Button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                    {products.map((product) => (
                      <ProductCard key={product._id} product={product} />
                    ))}
                  </div>

                  <Pagination
                    page={page}
                    totalPages={totalPages}
                    onPageChange={(nextPage) => updateParams({ page: nextPage })}
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

export default Products;


import { useState } from "react";
import PriceFilter from "./PriceFilter";

const categories = [
  "Handmade Jewellery",
  "Fashion & Accessories",
  "Pottery & Ceramics",
  "Art & Paintings",
  "Home Decor",
  "Gifts & Lifestyle",
];

function FilterSidebar({
  onFilterChange,
  initialFilters = {},
}) {
  const [selectedCategory, setSelectedCategory] = useState(
    initialFilters.category || ""
  );

  const [maxPrice, setMaxPrice] = useState(
    Number(initialFilters.maxPrice) || 10000
  );

  const [sortBy, setSortBy] = useState(
    initialFilters.sortBy || "newest"
  );

  function updateFilters(category, price, sort) {
    onFilterChange?.({
      category,
      maxPrice: price,
      sortBy: sort,
    });
  }

  function handleCategoryChange(category) {
    setSelectedCategory(category);
    updateFilters(category, maxPrice, sortBy);
  }

  function handlePriceChange(price) {
    setMaxPrice(price);
    updateFilters(selectedCategory, price, sortBy);
  }

  function handleSortChange(sort) {
    setSortBy(sort);
    updateFilters(selectedCategory, maxPrice, sort);
  }

  function resetFilters() {
    setSelectedCategory("");
    setMaxPrice(10000);
    setSortBy("newest");

    onFilterChange?.({
      category: "",
      maxPrice: 10000,
      sortBy: "newest",
    });
  }

  return (
    <aside className="filter-sidebar">
      <div className="filter-top">
        <h3>Refine Your Search</h3>
        <button type="button" onClick={resetFilters}>
          RESET
        </button>
      </div>

      <div className="filter-group">
        <h4>Categories</h4>

        {categories.map((category) => (
          <label className="filter-option" key={category}>
            <input
              type="radio"
              name="category"
              checked={selectedCategory === category}
              onChange={() => handleCategoryChange(category)}
            />
            <span>{category}</span>
          </label>
        ))}
      </div>

      <div className="filter-group">
        <PriceFilter
          value={maxPrice}
          onChange={handlePriceChange}
        />
      </div>

      <div className="filter-group">
        <h4>Sort Products</h4>

        <select
          value={sortBy}
          onChange={(event) => handleSortChange(event.target.value)}
        >
          <option value="newest">Newest First</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="name">Name: A to Z</option>
        </select>
      </div>
    </aside>
  );
}

export default FilterSidebar;

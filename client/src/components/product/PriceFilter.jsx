
function PriceFilter({
  minPrice = 0,
  maxPrice = 10000,
  value = maxPrice,
  onChange,
}) {
  return (
    <div className="price-filter">
      <div className="filter-heading">
        <h4>Price Range</h4>
        <span>₹{Number(value).toLocaleString("en-IN")}</span>
      </div>

      <input
        type="range"
        min={minPrice}
        max={maxPrice}
        step="100"
        value={value}
        onChange={(event) => onChange?.(Number(event.target.value))}
        aria-label="Maximum price"
      />

      <div className="price-range-labels">
        <span>₹{minPrice.toLocaleString("en-IN")}</span>
        <span>₹{maxPrice.toLocaleString("en-IN")}</span>
      </div>
    </div>
  );
}

export default PriceFilter;

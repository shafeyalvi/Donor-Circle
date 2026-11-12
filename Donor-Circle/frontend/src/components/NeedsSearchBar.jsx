import { useState } from "react";

const categories = ["All", "Blood", "Food", "Clothes", "Education", "Medical"];

function NeedsSearchBar({ onSearch, onFilter }) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchText, setSearchText] = useState("");

  const handleCategoryClick = (cat) => {
    setActiveCategory(cat);
    onFilter(cat);
  };

  const handleSearchChange = (e) => {
    setSearchText(e.target.value);
    onSearch(e.target.value);
  };

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-sm">

      <div className="flex flex-1 min-w-[200px] items-center gap-2 rounded-xl border border-slate-200 px-4 py-2">
        <span>🔍</span>
        <input
          type="text"
          value={searchText}
          onChange={handleSearchChange}
          placeholder="Search needs..."
          className="w-full outline-none text-sm"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => handleCategoryClick(cat)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              activeCategory === cat
                ? "bg-primary-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

    </div>
  );
}

export default NeedsSearchBar;
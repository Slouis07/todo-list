function FilterInput({ filterTerm, onFilterChange }) {
  return (
    <div className="search-control">
      <label htmlFor="filterInput" className="visually-hidden">
        Search tasks
      </label>

      <span className="search-icon" aria-hidden="true">
        ⌕
      </span>

      <input
        id="filterInput"
        type="text"
        value={filterTerm}
        onChange={(event) => onFilterChange(event.target.value)}
        placeholder="Search tasks..."
      />
    </div>
  );
}

export default FilterInput;
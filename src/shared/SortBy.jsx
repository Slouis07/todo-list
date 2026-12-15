function SortBy({
  sortBy,
  sortDirection,
  onSortByChange,
  onSortDirectionChange,
}) {
  const isSortingByDate = sortBy === "createdAt";

  return (
    <div className="sort-controls">
      <div className="toolbar-control">
        <label htmlFor="sortBy">Sort tasks by</label>

        <select
          id="sortBy"
          value={sortBy}
          onChange={(event) => onSortByChange(event.target.value)}
        >
          <option value="createdAt">Date added</option>
          <option value="title">Task name</option>
        </select>
      </div>

      <div className="toolbar-control">
        <label htmlFor="sortDirection">Order</label>

        <select
          id="sortDirection"
          value={sortDirection}
          onChange={(event) =>
            onSortDirectionChange(event.target.value)
          }
        >
          {isSortingByDate ? (
            <>
              <option value="desc">Newest first</option>
              <option value="asc">Oldest first</option>
            </>
          ) : (
            <>
              <option value="asc">A–Z</option>
              <option value="desc">Z–A</option>
            </>
          )}
        </select>
      </div>
    </div>
  );
}

export default SortBy;
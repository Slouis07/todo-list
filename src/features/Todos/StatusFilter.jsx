import { useSearchParams } from "react-router";

function StatusFilter() {
  const [searchParams, setSearchParams] = useSearchParams();

  const currentStatus = searchParams.get("status") || "all";

  function handleStatusChange(event) {
    const newStatus = event.target.value;
    const newParams = new URLSearchParams(searchParams);

    if (newStatus === "all") {
      newParams.delete("status");
    } else {
      newParams.set("status", newStatus);
    }

    newParams.set("page", "0");

    if (!newParams.has("limit")) {
      newParams.set("limit", "99");
    }

    setSearchParams(newParams);
  }

  return (
    <div className="toolbar-control status-control">
      <label htmlFor="statusFilter">Show</label>

      <select
        id="statusFilter"
        value={currentStatus}
        onChange={handleStatusChange}
      >
        <option value="all">All tasks</option>
        <option value="active">Active</option>
        <option value="completed">Completed</option>
      </select>
    </div>
  );
}

export default StatusFilter;
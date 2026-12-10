import { useEffect, useReducer } from "react";
import { useSearchParams } from "react-router";

import TodoForm from "../features/Todos/TodoForm";
import TodoList from "../features/Todos/TodoList/TodoList";
import StatusFilter from "../features/Todos/StatusFilter";

import SortBy from "../shared/SortBy";
import FilterInput from "../shared/FilterInput";

import useDebounce from "../utils/useDebounce";
import { useAuth } from "../contexts/AuthContext";

import {
  todoReducer,
  initialTodoState,
  TODO_ACTIONS,
} from "../reducers/todoReducer";

function TodosPage() {
  const { token } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [state, dispatch] = useReducer(
    todoReducer,
    initialTodoState
  );

  const {
    todoList,
    error,
    filterError,
    isTodoListLoading,
    sortBy,
    sortDirection,
    filterTerm,
    dataVersion,
  } = state;

  const debouncedFilterTerm = useDebounce(filterTerm, 300);

  const statusFilter = searchParams.get("status") || "all";

  const pageParam = Number.parseInt(
    searchParams.get("page") || "0",
    10
  );

  const limitParam = Number.parseInt(
    searchParams.get("limit") || "10",
    10
  );

  const page =
    Number.isInteger(pageParam) && pageParam >= 0 ? pageParam : 0;

  const limit =
    Number.isInteger(limitParam) && limitParam > 0
      ? limitParam
      : 10;

  // Fetch todos when authentication, sorting, searching,
  // or URL-based pagination changes.
  useEffect(() => {
    async function fetchTodos() {
      dispatch({ type: TODO_ACTIONS.FETCH_START });

      try {
        const paramsObject = {
          sortBy,
          sortDirection,
          page,
          limit,
        };

        if (debouncedFilterTerm) {
          paramsObject.find = debouncedFilterTerm;
        }

        const params = new URLSearchParams(paramsObject);

        const response = await fetch(`/api/tasks?${params}`, {
          headers: {
            "X-CSRF-TOKEN": token,
          },
          credentials: "include",
        });

        if (response.status === 401) {
          throw new Error("unauthorized");
        }

        if (!response.ok) {
          throw new Error("Failed to fetch todos.");
        }

        const data = await response.json();

        dispatch({
          type: TODO_ACTIONS.FETCH_SUCCESS,
          payload: data.tasks || [],
        });
      } catch (error) {
        const isFilterRequest =
          Boolean(debouncedFilterTerm) ||
          sortBy !== "createdAt" ||
          sortDirection !== "desc";

        dispatch({
          type: TODO_ACTIONS.FETCH_ERROR,
          payload: `Error ${
            isFilterRequest ? "filtering/sorting" : "fetching"
          } todos: ${error.message}`,
          isFilterRequest,
        });
      }
    }

    if (token) {
      fetchTodos();
    }
  }, [
    token,
    sortBy,
    sortDirection,
    debouncedFilterTerm,
    page,
    limit,
  ]);

  function updatePage(newPage) {
    const newParams = new URLSearchParams(searchParams);

    newParams.set("page", String(newPage));

    if (!newParams.has("limit")) {
      newParams.set("limit", String(limit));
    }

    setSearchParams(newParams);
  }

  // Add a todo with an optimistic update.
  async function addTodo(todoTitle) {
    const newTodo = {
      id: Date.now(),
      title: todoTitle,
      isCompleted: false,
    };

    dispatch({
      type: TODO_ACTIONS.ADD_TODO_START,
      payload: newTodo,
    });

    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-TOKEN": token,
        },
        credentials: "include",
        body: JSON.stringify({
          title: newTodo.title,
          isCompleted: newTodo.isCompleted,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data?.message || "Failed to add todo.");
      }

      const savedTodo = data.task || data;

      dispatch({
        type: TODO_ACTIONS.ADD_TODO_SUCCESS,
        tempId: newTodo.id,
        savedTodo,
      });
    } catch (error) {
      dispatch({
        type: TODO_ACTIONS.ADD_TODO_ERROR,
        tempId: newTodo.id,
        payload: error.message,
      });
    }
  }

  // Complete a todo with an optimistic update.
  async function completeTodo(id) {
    const originalTodo = todoList.find((todo) => todo.id === id);

    if (!originalTodo) return;

    dispatch({
      type: TODO_ACTIONS.COMPLETE_TODO_START,
      id,
    });

    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-TOKEN": token,
        },
        credentials: "include",
        body: JSON.stringify({
          isCompleted: true,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data?.message || "Failed to complete todo."
        );
      }

      dispatch({
        type: TODO_ACTIONS.COMPLETE_TODO_SUCCESS,
        id,
      });
    } catch (error) {
      dispatch({
        type: TODO_ACTIONS.COMPLETE_TODO_ERROR,
        id,
        originalTodo,
        payload: error.message,
      });
    }
  }

  // Update a todo with an optimistic update.
  async function updateTodo(editedTodo) {
    const originalTodo = todoList.find(
      (todo) => todo.id === editedTodo.id
    );

    if (!originalTodo) return;

    dispatch({
      type: TODO_ACTIONS.UPDATE_TODO_START,
      todo: editedTodo,
    });

    try {
      const response = await fetch(`/api/tasks/${editedTodo.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-TOKEN": token,
        },
        credentials: "include",
        body: JSON.stringify({
          title: editedTodo.title,
          isCompleted: editedTodo.isCompleted,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data?.message || "Failed to update todo."
        );
      }

      dispatch({
        type: TODO_ACTIONS.UPDATE_TODO_SUCCESS,
        id: editedTodo.id,
      });
    } catch (error) {
      dispatch({
        type: TODO_ACTIONS.UPDATE_TODO_ERROR,
        originalTodo,
        payload: error.message,
      });
    }
  }

  return (
    <main>
      <h2>My Todos</h2>

      {error && (
        <div>
          <p>{error}</p>

          <button
            type="button"
            onClick={() =>
              dispatch({ type: TODO_ACTIONS.CLEAR_ERROR })
            }
          >
            Clear Error
          </button>
        </div>
      )}

      {filterError && (
        <div>
          <p>{filterError}</p>

          <button
            type="button"
            onClick={() =>
              dispatch({
                type: TODO_ACTIONS.CLEAR_FILTER_ERROR,
              })
            }
          >
            Clear Filter Error
          </button>

          <button
            type="button"
            onClick={() => {
              dispatch({ type: TODO_ACTIONS.RESET_FILTERS });

              const newParams = new URLSearchParams(searchParams);
              newParams.set("page", "0");
              setSearchParams(newParams);
            }}
          >
            Reset Filters
          </button>
        </div>
      )}

      <StatusFilter />

      <SortBy
        sortBy={sortBy}
        sortDirection={sortDirection}
        onSortByChange={(value) => {
          dispatch({
            type: TODO_ACTIONS.SET_SORT_BY,
            payload: value,
          });
          updatePage(0);
        }}
        onSortDirectionChange={(value) => {
          dispatch({
            type: TODO_ACTIONS.SET_SORT_DIRECTION,
            payload: value,
          });
          updatePage(0);
        }}
      />

      <FilterInput
        filterTerm={filterTerm}
        onFilterChange={(value) => {
          dispatch({
            type: TODO_ACTIONS.SET_FILTER_TERM,
            payload: value,
          });
          updatePage(0);
        }}
      />

      <TodoForm onAddTodo={addTodo} />

      {isTodoListLoading && <p>Loading todos...</p>}

      <TodoList
        todoList={todoList}
        onCompleteTodo={completeTodo}
        onUpdateTodo={updateTodo}
        dataVersion={dataVersion}
        statusFilter={statusFilter}
      />

      <div>
        <button
          type="button"
          onClick={() => updatePage(page - 1)}
          disabled={page === 0 || isTodoListLoading}
        >
          Previous
        </button>

        <span> Page {page + 1} </span>

        <button
          type="button"
          onClick={() => updatePage(page + 1)}
          disabled={todoList.length < limit || isTodoListLoading}
        >
          Next
        </button>
      </div>
    </main>
  );
}

export default TodosPage;
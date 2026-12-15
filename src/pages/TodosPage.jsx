
import { useCallback, useEffect, useReducer } from "react";
import { useSearchParams, useNavigate } from "react-router";

import TodoForm from "../features/Todos/TodoForm";
import TodoList from "../features/Todos/TodoList/TodoList";
import StatusFilter from "../features/Todos/StatusFilter";

import SortBy from "../shared/SortBy";
import FilterInput from "../shared/FilterInput";

import useDebounce from "../utils/useDebounce";
import { useAuth } from "../contexts/useAuth";
import { isValidTodoTitle } from "../utils/todoValidation";

import {
  todoReducer,
  initialTodoState,
  TODO_ACTIONS,
} from "../reducers/todoReducer";

function TodosPage() {
  const { token, expireSession } = useAuth();
  const navigate = useNavigate();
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

  const handleUnauthorized = useCallback((response) => {
    if (response.status !== 401) {
      return false;
    }

    expireSession();
    navigate("/login", { replace: true });

    return true;
  }, [expireSession, navigate]);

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

        if (handleUnauthorized(response)) return;

        if (!response.ok) {
          throw new Error("Fetch failed");
        }

        const data = await response.json();

        dispatch({
          type: TODO_ACTIONS.FETCH_SUCCESS,
          payload: data.tasks || [],
        });
      } catch {
        const isFilterRequest =
          Boolean(debouncedFilterTerm) ||
          sortBy !== "createdAt" ||
          sortDirection !== "desc";

        dispatch({
          type: TODO_ACTIONS.FETCH_ERROR,
          payload: "Couldn't load your tasks. Please try again.",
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
    handleUnauthorized,
  ]);

  function updatePage(newPage) {
    const newParams = new URLSearchParams(searchParams);

    newParams.set("page", String(Math.max(0, newPage)));

    if (!newParams.has("limit")) {
      newParams.set("limit", String(limit));
    }

    setSearchParams(newParams);
  }

  async function addTodo(todoTitle) {
    if (!isValidTodoTitle(todoTitle)) return;

    const newTodo = {
      id: Date.now(),
      title: todoTitle.trim(),
      isCompleted: false,
      isPending: true,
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

      if (handleUnauthorized(response)) {
        dispatch({
          type: TODO_ACTIONS.ADD_TODO_ERROR,
          tempId: newTodo.id,
          payload: "Your session expired. Please sign in again.",
        });
        return;
      }

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error("Add failed");
      }

      const savedTodo = {
        ...(data.task || data),
        isPending: false,
      };

      dispatch({
        type: TODO_ACTIONS.ADD_TODO_SUCCESS,
        tempId: newTodo.id,
        savedTodo,
      });
    } catch {
      dispatch({
        type: TODO_ACTIONS.ADD_TODO_ERROR,
        tempId: newTodo.id,
        payload: "Couldn't add that task. Please try again.",
      });
    }
  }

  async function completeTodo(id) {
    const originalTodo = todoList.find((todo) => todo.id === id);

    if (!originalTodo || originalTodo.isPending) return;

    const newCompletionStatus = !originalTodo.isCompleted;

    dispatch({
      type: TODO_ACTIONS.COMPLETE_TODO_START,
      id,
      isCompleted: newCompletionStatus,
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
          isCompleted: newCompletionStatus,
        }),
      });

      if (handleUnauthorized(response)) {
        dispatch({
          type: TODO_ACTIONS.COMPLETE_TODO_ERROR,
          id,
          originalTodo,
          payload: "Your session expired. Please sign in again.",
        });
        return;
      }

      if (!response.ok) {
        throw new Error("Update failed");
      }

      dispatch({
        type: TODO_ACTIONS.COMPLETE_TODO_SUCCESS,
        id,
      });
    } catch {
      dispatch({
        type: TODO_ACTIONS.COMPLETE_TODO_ERROR,
        id,
        originalTodo,
        payload: "Couldn't update the task. Please try again.",
      });
    }
  }

  async function updateTodo(editedTodo) {
    if (!isValidTodoTitle(editedTodo.title)) return;

    const originalTodo = todoList.find(
      (todo) => todo.id === editedTodo.id
    );

    if (!originalTodo || originalTodo.isPending) return;

    const updatedTodo = {
      ...editedTodo,
      title: editedTodo.title.trim(),
    };

    dispatch({
      type: TODO_ACTIONS.UPDATE_TODO_START,
      todo: updatedTodo,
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
          title: updatedTodo.title,
          isCompleted: updatedTodo.isCompleted,
        }),
      });

      if (handleUnauthorized(response)) {
        dispatch({
          type: TODO_ACTIONS.UPDATE_TODO_ERROR,
          originalTodo,
          payload: "Your session expired. Please sign in again.",
        });
        return;
      }

      if (!response.ok) {
        throw new Error("Update failed");
      }

      dispatch({
        type: TODO_ACTIONS.UPDATE_TODO_SUCCESS,
        id: editedTodo.id,
      });
    } catch {
      dispatch({
        type: TODO_ACTIONS.UPDATE_TODO_ERROR,
        originalTodo,
        payload: "Couldn't save your changes. Please try again.",
      });
    }
  }

  async function deleteTodo(id) {
    const todo = todoList.find((item) => item.id === id);
    if (!todo || todo.isPending) return;

    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: "DELETE",
        headers: {
          "X-CSRF-TOKEN": token,
        },
        credentials: "include",
      });

      if (handleUnauthorized(response)) return;

      if (!response.ok) {
        throw new Error("Delete failed");
      }

      dispatch({
        type: TODO_ACTIONS.DELETE_TODO_SUCCESS,
        id,
      });
    } catch {
      dispatch({
        type: TODO_ACTIONS.FETCH_ERROR,
        payload: "Couldn't delete that task. Please try again.",
      });

      throw new Error("Delete failed");
    }
  }

  return (
    <main className="todos-page">
      <div className="todos-heading">
        <div>
          <p className="eyebrow">YOUR WORKSPACE</p>
          <h2>My Tasks</h2>
          <p className="page-description">
            Keep track of what needs to get done.
          </p>
        </div>
      </div>

      {error && (
        <div className="app-alert" role="alert">
          <p>{error}</p>
          <button
            type="button"
            className="text-button"
            onClick={() =>
              dispatch({ type: TODO_ACTIONS.CLEAR_ERROR })
            }
          >
            Dismiss
          </button>
        </div>
      )}

      {filterError && (
        <div className="app-alert" role="alert">
          <p>{filterError}</p>

          <button
            type="button"
            className="text-button"
            onClick={() =>
              dispatch({
                type: TODO_ACTIONS.CLEAR_FILTER_ERROR,
              })
            }
          >
            Dismiss
          </button>

          <button
            type="button"
            className="text-button"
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

      <TodoForm onAddTodo={addTodo} />

      <div className="todo-toolbar">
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
      </div>

      {isTodoListLoading && (
        <p className="loading-message">Loading tasks...</p>
      )}

      <TodoList
        todoList={todoList}
        onCompleteTodo={completeTodo}
        onUpdateTodo={updateTodo}
        onDeleteTodo={deleteTodo}
        statusFilter={statusFilter}
      />

      <div className="pagination">
        <button
          type="button"
          className="pagination-button"
          onClick={() => updatePage(page - 1)}
          disabled={page === 0 || isTodoListLoading}
        >
          ← Previous
        </button>

        <span>Page {page + 1}</span>

        <button
          type="button"
          className="pagination-button"
          onClick={() => updatePage(page + 1)}
          disabled={todoList.length < limit || isTodoListLoading}
        >
          Next →
        </button>
      </div>
    </main>
  );
}

export default TodosPage;

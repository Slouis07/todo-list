import { useState } from "react";
import TextInputWithLabel from "../../../shared/TextInputWithLabel";
import {
  isValidTodoTitle,
  MAX_TODO_LENGTH,
} from "../../../utils/todoValidation";

function TodoListItem({
  todo,
  onCompleteTodo,
  onUpdateTodo,
  onDeleteTodo,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [workingTitle, setWorkingTitle] = useState(todo.title);
  const [isDeleting, setIsDeleting] = useState(false);

  const date = todo.createdAt ? new Date(todo.createdAt) : null;

  const formattedDate =
    date && !Number.isNaN(date.getTime())
      ? date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        })
      : null;

  function handleCancel() {
    setWorkingTitle(todo.title);
    setIsEditing(false);
  }

  function handleUpdate(event) {
    event.preventDefault();

    if (todo.isPending) return;

    if (!isValidTodoTitle(workingTitle)) return;

    onUpdateTodo({
      ...todo,
      title: workingTitle.trim(),
    });

    setIsEditing(false);
  }

  async function handleDelete() {
    if (todo.isPending) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${todo.title}"?`
    );

    if (!confirmed) return;

    setIsDeleting(true);

    try {
      await onDeleteTodo(todo.id);
    } catch {
      // The parent component displays the error.
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <li className={`todo-item ${todo.isCompleted ? "completed" : ""}`}>
      {isEditing ? (
        <form onSubmit={handleUpdate} className="edit-todo-form">
          <TextInputWithLabel
            elementId={`todoTitle${todo.id}`}
            labelText="Edit task"
            value={workingTitle}
            maxLength={MAX_TODO_LENGTH}
            onChange={(event) => setWorkingTitle(event.target.value)}
          />

          <button
            type="submit"
            className="save-button"
            disabled={todo.isPending || !isValidTodoTitle(workingTitle)}
          >
            Save
          </button>

          <button
            type="button"
            className="cancel-button"
            onClick={handleCancel}
          >
            Cancel
          </button>
        </form>
      ) : (
        <div className="todo-item-content">
          <label className="todo-checkbox-label">
            <input
              type="checkbox"
              checked={todo.isCompleted}
              disabled={todo.isPending}
              onChange={() => onCompleteTodo(todo.id)}
              aria-label={`Mark ${todo.title} as ${
                todo.isCompleted ? "active" : "completed"
              }`}
            />
          </label>

          <div className="todo-details">
            <span className="todo-title">{todo.title}</span>

            {formattedDate && (
              <span className="todo-created-date">
                {formattedDate}
              </span>
            )}
          </div>

          <div className="todo-actions">
            <button
              type="button"
              className="edit-button"
              disabled={todo.isPending}
              onClick={() => {
                setWorkingTitle(todo.title);
                setIsEditing(true);
              }}
              aria-label={`Edit ${todo.title}`}
            >
              Edit
            </button>

            <button
              type="button"
              className="delete-button"
              onClick={handleDelete}
              disabled={isDeleting}
              aria-label={`Delete ${todo.title}`}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

export default TodoListItem;
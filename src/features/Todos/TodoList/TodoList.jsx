import { useMemo } from "react";
import TodoListItem from "./TodoListItem";

function TodoList({
  todoList,
  onCompleteTodo,
  onUpdateTodo,
  onDeleteTodo,
  statusFilter = "all",
}) {
  const filteredTodoList = useMemo(() => {
    return todoList.filter((todo) => {
      if (statusFilter === "completed") {
        return todo.isCompleted;
      }

      if (statusFilter === "active") {
        return !todo.isCompleted;
      }

      return true;
    });
  }, [todoList, statusFilter]);

  const emptyMessages = {
    all: {
      title: "No tasks yet",
      description: "Add your first task above to get started.",
    },
    active: {
      title: "All caught up!",
      description: "You don't have any active tasks.",
    },
    completed: {
      title: "Nothing completed yet",
      description: "Completed tasks will appear here.",
    },
  };

  const emptyState = emptyMessages[statusFilter] || emptyMessages.all;

  if (filteredTodoList.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon" aria-hidden="true">
          ✓
        </div>

        <h3>{emptyState.title}</h3>
        <p>{emptyState.description}</p>
      </div>
    );
  }

  return (
    <ul className="todo-list">
      {filteredTodoList.map((todo) => (
        <TodoListItem
          key={todo.id}
          todo={todo}
          onCompleteTodo={onCompleteTodo}
          onUpdateTodo={onUpdateTodo}
          onDeleteTodo={onDeleteTodo}
        />
      ))}
    </ul>
  );
}

export default TodoList;

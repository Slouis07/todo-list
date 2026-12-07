import { useMemo } from "react";
import TodoListItem from "./TodoListItem";

function TodoList({
  todoList,
  onCompleteTodo,
  onUpdateTodo,
  dataVersion,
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
  }, [todoList, statusFilter, dataVersion]);

  let emptyMessage = "No todos found.";

  if (statusFilter === "active") {
    emptyMessage = "No active todos.";
  } else if (statusFilter === "completed") {
    emptyMessage = "No completed todos.";
  }

  return (
    <>
      {filteredTodoList.length === 0 ? (
        <p>{emptyMessage}</p>
      ) : (
        <ul>
          {filteredTodoList.map((todo) => (
            <TodoListItem
              key={todo.id}
              todo={todo}
              onCompleteTodo={onCompleteTodo}
              onUpdateTodo={onUpdateTodo}
            />
          ))}
        </ul>
      )}
    </>
  );
}

export default TodoList;
import { useRef, useState } from "react";
import TextInputWithLabel from "../../shared/TextInputWithLabel";
import {
  isValidTodoTitle,
  MAX_TODO_LENGTH,
} from "../../utils/todoValidation";

function TodoForm({ onAddTodo }) {
  const inputRef = useRef(null);
  const [workingTodoTitle, setWorkingTodoTitle] = useState("");

  const isValid = isValidTodoTitle(workingTodoTitle);

  function handleAddTodo(event) {
    event.preventDefault();

    if (!isValid) return;

    onAddTodo(workingTodoTitle.trim());

    setWorkingTodoTitle("");
    inputRef.current?.focus();
  }

  return (
    <form onSubmit={handleAddTodo} className="add-todo-form">
      <div className="add-todo-input">
        <TextInputWithLabel
          elementId="todoTitle"
          labelText="Add a task"
          ref={inputRef}
          value={workingTodoTitle}
          maxLength={MAX_TODO_LENGTH}
          onChange={(event) =>
            setWorkingTodoTitle(event.target.value)
          }
        />

        <span className="character-count">
          {workingTodoTitle.length}/{MAX_TODO_LENGTH}
        </span>
      </div>

      <button
        type="submit"
        className="add-todo-button"
        disabled={!isValid}
      >
        <span aria-hidden="true">+</span> Add Task
      </button>
    </form>
  );
}

export default TodoForm;
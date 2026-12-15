export const MAX_TODO_LENGTH = 120;

export function isValidTodoTitle(title) {
  if (typeof title !== "string") {
    return false;
  }

  const trimmedTitle = title.trim();

  return (
    trimmedTitle.length > 0 &&
    trimmedTitle.length <= MAX_TODO_LENGTH
  );
}

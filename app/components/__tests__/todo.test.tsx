import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi, describe, it, expect, beforeEach, afterEach } from "vitest";
import Todo from "~/components/todo";
import * as actions from "~/actions/todos";

// -----------------------------------------------------------------------------
// Mock the async action helpers.
// -----------------------------------------------------------------------------
vi.mock("~/actions/todos", () => ({
  createTodo: vi.fn(),
  deleteTodo: vi.fn(),
  updateTodo: vi.fn(),
  type: { TodoModel: {} } as any, // type only
}));

// -----------------------------------------------------------------------------
// Helper: mock the global `prompt` function
// -----------------------------------------------------------------------------
function mockPrompt(returnValue: string | null) {
  vi.spyOn(window, "prompt").mockImplementation(() => returnValue);
}

describe("Todo component", () => {
  const baseTodo: actions.TodoModel = {
    id: "1",
    userId: "user-1",
    parentId: "",
    title: "Root Todo",
    completedAt: null,
    children: [] as any[],
  };

  const mockOnDelete = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockPrompt(null); // default: no prompt answer
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders the todo title and checkbox", () => {
    render(
      <Todo todo={baseTodo} onDelete={mockOnDelete} />
    );

    expect(screen.getByText("Root Todo")).toBeInTheDocument();
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).not.toBeChecked();
  });

  it("toggles completion status", async () => {
    // Mock updateTodo to return updated todo
    (actions.updateTodo as any).mockResolvedValue({
      ...baseTodo,
      completedAt: new Date(),
      children: [],
    });

    render(<Todo todo={baseTodo} onDelete={mockOnDelete} />);

    const checkbox = screen.getByRole("checkbox");
    await userEvent.click(checkbox);

    expect(actions.updateTodo).toHaveBeenCalledWith(
      baseTodo.id,
      baseTodo.parentId,
      baseTodo.title,
      null // was null, toggles to current date
    );

    // Since the component updates its own state, the checkbox should now be checked
    expect(checkbox).toBeChecked();
  });

  it("edits the todo title", async () => {
    const newTitle = "Updated Todo";
    mockPrompt(newTitle);

    (actions.updateTodo as any).mockResolvedValue({
      ...baseTodo,
      title: newTitle,
      completedAt: null,
      children: [],
    });

    render(<Todo todo={baseTodo} onDelete={mockOnDelete} />);

    const editBtn = screen.getByText("Edit");
    await userEvent.click(editBtn);

    expect(window.prompt).toHaveBeenCalledWith("Edit todo title", baseTodo.title);
    expect(actions.updateTodo).toHaveBeenCalledWith(
      baseTodo.id,
      baseTodo.parentId,
      newTitle,
      baseTodo.completedAt
    );

    // Title should update in the UI
    expect(screen.getByText(newTitle)).toBeInTheDocument();
  });

  it("creates a new child todo", async () => {
    const childText = "New child";
    mockPrompt(childText);

    const childTodo = {
      id: "2",
      userId: baseTodo.userId,
      parentId: baseTodo.id,
      title: childText,
      completedAt: null,
      children: [] as any[],
    };

    (actions.createTodo as any).mockResolvedValue(childTodo);

    render(<Todo todo={baseTodo} onDelete={mockOnDelete} />);

    const addBtn = screen.getByText("Add");
    await userEvent.click(addBtn);

    expect(window.prompt).toHaveBeenCalledWith("Enter a new todo");
    expect(actions.createTodo).toHaveBeenCalledWith(
      baseTodo.userId,
      baseTodo.id,
      childText
    );

    // The new child should be rendered via the nested TodoList
    expect(screen.getByText(childText)).toBeInTheDocument();
  });

  it("deletes the todo and triggers onDelete callback", async () => {
    (actions.deleteTodo as any).mockResolvedValue(undefined);

    render(<Todo todo={baseTodo} onDelete={mockOnDelete} />);

    const deleteBtn = screen.getByText("Delete");
    await userEvent.click(deleteBtn);

    expect(actions.deleteTodo).toHaveBeenCalledWith(baseTodo.id);
    expect(mockOnDelete).toHaveBeenCalledWith(baseTodo);
  });

  it("displays an error when an action fails", async () => {
    const errorMsg = "Something went wrong";
    (actions.updateTodo as any).mockRejectedValue(new Error(errorMsg));

    render(<Todo todo={baseTodo} onDelete={mockOnDelete} />);

    const editBtn = screen.getByText("Edit");
    mockPrompt("New Title");
    await userEvent.click(editBtn);

    expect(screen.getByText(`Error:`)).toBeInTheDocument();
  });
});

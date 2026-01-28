import { useState } from "react";
import { createTodo, deleteTodo, updateTodo, type TodoModel } from "~/actions/todos";

export function TodoList(props: {
  todos: TodoModel[]
  onDelete?: (todo: TodoModel) => void
}) {
  return <ul className="ml-5">
    {props.todos.map(child => (
      <li key={child.id}>
        <Todo todo={child} onDelete={props.onDelete} />
      </li>
    ))}
  </ul>
}

export default function Todo(props: {
  todo: TodoModel
  onDelete?: (todo: TodoModel) => void
}) {
  const [title, setTitle] = useState(props.todo.title);
  const [completedAt, setCompletedAt] = useState(props.todo.completedAt);
  const [children, setChildren] = useState(props.todo.children);
  const [error, setError] = useState('');

  async function create() {
    const text = prompt("Enter a new todo");
    if (!text) return;

    try {
      const todo = await createTodo(props.todo.userId, props.todo.id, text);
      setChildren([...children, todo]);
      return todo;
    } catch (e: any) {
      setError(e.message);
    }
  }

  async function edit() {
    const text = prompt("Edit todo title", title);
    if (!text || text === title) return;

    try {
      const todo = await updateTodo(props.todo.id, props.todo.parentId, text, props.todo.completedAt);
      setTitle(todo.title);
      setCompletedAt(todo.completedAt);
      setChildren(todo.children);
      return todo;
    } catch (e: any) {
      setError(e.message);
    }
  }

  async function toggle() {
    try {
      const todo = await updateTodo(props.todo.id, props.todo.parentId, props.todo.title, completedAt ? null : new Date());
      setCompletedAt(todo.completedAt);
      return;
    } catch (e: any) {
      setError(e.message);
    }
  }

  async function remove() {
    try {
      await deleteTodo(props.todo.id);
    } catch (e: any) {
      setError(e.message);
      return;
    }

    if (props.onDelete) {
      props.onDelete(props.todo);
    }
  }

  return (
    <div className="todo flex flex-col gap-1">
      <div className="flex flex-row gap-3">
        <input type="checkbox" checked={!!completedAt} onChange={toggle} id={`${props.todo.id}_checkbox`} />
        <label htmlFor={`${props.todo.id}_checkbox`} className="title flex-grow">{title}</label>
        <button onClick={edit}>Edit</button>

        <button onClick={create}>Add</button>
        <button onClick={remove}>Delete</button>
      </div>

      {error && <div className="error p-5"><strong>Error:</strong> {error}</div>}

      <TodoList todos={children} onDelete={props.onDelete}/>
    </div>
  )
}

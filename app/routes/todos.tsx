import type { Route } from "./+types/todos";
import { useActionState, useState } from "react";
import { redirect, useNavigate } from "react-router";
import { fetchUser, type UserModel } from "~/actions/auth";
import { createTodo, listTodos, type TodoModel } from "~/actions/todos";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Your TODOs" },
    { name: "description", content: "Manage your list of TODOs!" },
  ];
}

export async function clientLoader({}: Route.ClientLoaderArgs) {
  const loaderData: { user: UserModel | null, todos: TodoModel[] } = { user: null, todos: [] };
  loaderData.user = await fetchUser();
  if (!loaderData.user) {
    redirect("/signup");
    return loaderData;
  }
  loaderData.todos = await listTodos(loaderData.user.$id || '')
  return loaderData;
}

export default function TodosView({
  loaderData,
}: Route.ComponentProps) {
  const [user, setUser] = useState(loaderData.user);
  const [todos, setTodos] = useState(loaderData.todos);
  const [error, setError] = useState<string | null>(null);

  const [, create, createIsPending] = useActionState(async () => {
    // prompt for todo title
    const text = prompt("Enter a new todo");
    if (!text) return null;

    // create new todo item
    try {
      const todo = await createTodo(user?.$id || '', null, text);
      setTodos([...(todos || []), todo]);
      return todo;
    } catch (e: any) {
      setError(e.message);
      return null;
    }
  }, null);

  return (
    <main>
      <header>
        <h2>Your TODOs</h2>
      </header>

      <ul>
        {todos?.map(todo => (
          <li key={todo.id}>
            {/* <Todo todo={todo} /> */}
          </li>
        ))}
      </ul>

      {error && <div className="error p-5"><strong>Error:</strong> {error}</div>}

      <button onClick={create} disabled={createIsPending}>Add</button>

      <details>
        <summary>Data</summary>
        <pre>{JSON.stringify(user, null, '  ')}</pre>
        <pre>{JSON.stringify(todos, null, '  ')}</pre>
      </details>
    </main>
  );
}

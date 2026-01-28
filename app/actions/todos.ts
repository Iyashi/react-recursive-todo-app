'use server';

import { Query } from "appwrite";
import { ID, tablesDB } from "~/actions/appwrite";
import { type Models } from "appwrite";

const databaseId = import.meta.env.VITE_APPWRITE_DATABASE;
const todosTableOptions = {
  databaseId, 
  tableId: 'todos'
}

export function validateTitle(value: unknown): boolean {
  // TODO: add requirements
  return typeof value === 'string' && value.length > 3;
}

export interface TodoModel {
  id: string
  userId: string
  parentId: string
  title: string
  completedAt: Date | null
  children: TodoModel[]
}

function makeTodo(row: Models.DefaultRow): TodoModel {
  return {
    id: row.$id,
    userId: row.userId,
    parentId: row.parentId,
    title: row.title,
    completedAt: row.completedAt ? new Date(row.completedAt) : null,
    children: [],
  }
}

function makeTodoTree(todos: TodoModel[]): TodoModel[] {
  const map: Record<string, TodoModel[]> = {}
  todos.forEach(todo => {
    const key = todo.parentId || ''
    map[key] = map[key] ? [...map[key], todo] : [todo]
  })
  todos.forEach(todo => todo.children = map[todo.id] || [])
  return map[''] || []
}

export async function listTodos(userId: string): Promise<TodoModel[]> {
  if (!userId) {
    throw new Error('Invalid User ID');
  }

  const todos = await tablesDB.listRows({
    ...todosTableOptions,
    queries: [
      Query.equal('userId', userId),
    ],
  });

  return makeTodoTree(todos.rows.map(makeTodo));
}

// TODO: too many arguments, use a DTO
export async function createTodo(userId: string, parentId: string | null, title: string, completedAt?: Date | null) {
  if (!userId) {
    throw new Error('Invalid User ID');
  } else if (!validateTitle(title)) {
    throw new Error('Invalid Title');
  }

  const todo = await tablesDB.createRow({
    ...todosTableOptions,
    rowId: ID.unique(),
    data: {
      userId,
      parentId,
      title,
      completedAt: completedAt || null,
    },
  });

  return makeTodo(todo);
}

// TODO: too many arguments, use a DTO. Also: potentially optional arguments (partial update)
export async function updateTodo(id: string, parentId: string | null, title: string, completedAt: Date | null) {
  if (!id) {
    throw new Error('Invalid ID');
  } else if (!validateTitle(title)) {
    throw new Error('Invalid Title');
  }

  const todo = await tablesDB.updateRow({
    ...todosTableOptions,
    rowId: id,
    data: {
      parentId,
      title,
      completedAt: completedAt || null,
    },
  });

  return makeTodo(todo);
}

export async function deleteTodo(id: string) {
  if (!id) {
    throw new Error('Invalid ID');
  }

  await tablesDB.deleteRow({
    ...todosTableOptions,
    rowId: id,
  });

  return true;
}
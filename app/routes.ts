import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("signup", "routes/sign-up.tsx"),
  route("todos", "routes/todos.tsx"),
] satisfies RouteConfig;

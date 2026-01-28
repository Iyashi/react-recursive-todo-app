import type { Route } from "./+types/sign-up";
import { useActionState, useState } from "react";
import { useNavigate } from "react-router";
import { register, login, logout } from "~/actions/auth";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Sign Up" },
    { name: "description", content: "Create an account and start using the TODO app." },
  ];
}

export default function SignUpView() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [, action, isPending] = useActionState(async () => {
    try {
      await register(email, password);
      await logout(); // ensure user is logged out before attempting to sign in
      await login(email, password);
      await navigate('/todos');
    } catch (e: any) {
      setError(e.message);
    }
  }, null);

  return (
    <main>
      <header>
        <h2>Sign Up</h2>
      </header>

      <form action={action} className="flex flex-col justify-center gap-9 p-5">
        <div className="flex flex-col items-start gap-1">
          <label htmlFor="email" className="flex-grow">Email address:</label>
          <input
            type="email"
            id="email"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            disabled={isPending}
            className="bg-[#666666]"
          />
        </div>

        <div className="flex flex-col items-start gap-1">
          <label htmlFor="password" className="flex-grow">Password:</label>
          <input
            type="password"
            id="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            disabled={isPending}
            className="bg-[#666666]"
          />
        </div>

        <div className="flex items-center gap-5">
          <button type="submit" disabled={isPending} className="flex-grow">Sign Up</button>
        </div>

        {error && <div className="error p-5"><strong>Error:</strong> {error}</div>}
      </form>
    </main>
  );
}

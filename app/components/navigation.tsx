import { Link, useNavigate } from 'react-router';
import { logout } from '~/actions/auth';

export default function Navigation() {
  const navigate = useNavigate();

  async function signOut() {
    if (await logout()) {
      await navigate('/signup');
    }
  }

  return (
    <nav>
      <ul className="flex flex-row gap-5">
        <li><Link to="/">Home</Link></li>
        <li><Link to="/todos">Todos</Link></li>
        <li><a href="#" onClick={signOut}>Sign Out</a></li>
        <li><Link to="/signup">Sign Up</Link></li>
      </ul>
    </nav>
  );
}
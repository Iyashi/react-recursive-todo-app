import { Link, useNavigate } from 'react-router';

export default function Navigation() {
  const navigate = useNavigate();

  async function signOut() {
    // TODO: signout with appwrite
    console.log('signout');
    navigate("/signup");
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
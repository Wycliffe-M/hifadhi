import { useAuth } from "../context/AuthContext.jsx";

export default function Home() {
  const { user } = useAuth();

  return (
    <div>
      <h1 className="text-2xl font-bold text-brand">Welcome</h1>
      <p className="mt-2 text-lg">You are logged in as {user.role}.</p>
    </div>
  );
}

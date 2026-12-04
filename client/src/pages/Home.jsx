import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Home() {
  const { user } = useAuth();

  if (user.role === "OFFICER") return <Navigate to="/deliveries/new" replace />;
  if (user.role === "FARMER") return <Navigate to="/my-deliveries" replace />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-brand">Welcome</h1>
      <p className="mt-2 text-lg">
        Admin accounts have no screens in this version. Log in as an officer or
        a farmer.
      </p>
    </div>
  );
}

import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children, role }) => {
  const { user } = useAuth();

  if (!user) return null;

  if (role && user.role !== role) {
    return (
      <div className="p-10 text-red-500 font-bold">
        Access Denied
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;

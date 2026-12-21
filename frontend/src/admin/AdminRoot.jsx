import { Outlet } from "react-router-dom";
import { AuthProvider } from "./AuthContext";

export default function AdminRoot() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-neutral-100 text-black">
        <Outlet />
      </div>
    </AuthProvider>
  );
}

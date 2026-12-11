import { Outlet } from "react-router-dom";
import Navbar from "./Navbar.jsx";

export default function AppLayout() {
  return (
    <div className="min-h-screen">
      <Navbar />
      {/* Content is centered with a max width so it stays readable on wide screens */}
      <main className="mx-auto w-full max-w-7xl px-6 pb-16 pt-2">
        <Outlet />
      </main>
    </div>
  );
}

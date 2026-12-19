import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import Sidebar from "../components/Sidebar.jsx";

const AppLayout = () => (
  <div className="app-background min-h-screen bg-neutral-50 text-neutral-950 dark:bg-[#080a0f] dark:text-neutral-50">
    <Navbar />
    <div className="mx-auto flex max-w-[1600px]">
      <Sidebar />
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-9">
        <Outlet />
      </main>
    </div>
  </div>
);

export default AppLayout;

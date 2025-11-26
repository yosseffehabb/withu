import { Outlet } from "react-router-dom";
import AppHeader from "./AppHeader";
import AppFooter from "./AppFooter";

function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader />

      <div className="flex flex-1">
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>

      <AppFooter />
    </div>
  );
}

export default AppLayout;

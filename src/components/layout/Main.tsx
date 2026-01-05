import Header from "@/components/layout/Header.tsx";
import {Outlet} from "react-router/internal/react-server-client";
import FAB from "../ui/fab";

function Main() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 relative bg-card/50">
        <div className="fixed bottom-6 right-6 z-10">
          <FAB />
        </div>
        <Outlet />
      </main>
    </div>
  )
}

export default Main;
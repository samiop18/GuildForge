import { useLocation } from "react-router-dom";
import AppRoutes from "./Routes/AppRoutes"
import Sidebar from "./components/Sidebar"
import Navbar from "./components/Navbar"

const App = () => {
  const location = useLocation();
  const hideSidebarRoutes = ["/", "/login", "/register","/complete-profile"];
  const shouldShowSidebar = !hideSidebarRoutes.includes(location.pathname);
  return (
    <div className="flex h-screen bg-black overflow-hidden relative">
      {shouldShowSidebar && (
        <>
          <Sidebar />
          <Navbar />
        </>
      )}
      <div className="flex-1 overflow-y-auto pb-16 md:pb-0">
        <AppRoutes />
      </div>
    </div>
  )
}

export default App

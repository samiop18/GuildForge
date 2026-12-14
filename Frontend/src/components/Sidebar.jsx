import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, Users, Compass, MessageSquare, LogOut, Menu } from "lucide-react";

const Sidebar = () => {
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navItems = [
    { name: "Home/Feed", path: "/dashboard", icon: Home },
    { name: "My Squads", path: "/teams", icon: Users },
    { name: "Discovery", path: "/discovery", icon: Compass },
    { name: "Messages", path: "/messages", icon: MessageSquare },
  ];

  return (
    <div className={`hidden md:flex h-screen ${isCollapsed ? 'w-24' : 'w-72'} rounded-r-3xl  transition-all duration-500 ease-in-out bg-zinc-950  border-r-10 border-green-700 flex-col justify-between shrink-0 font-sans relative`}>
      
      <div className="flex flex-col gap-8 pt-6">
        {/* Logo and Toggle Section */}
        <div className={`flex ${isCollapsed ? 'flex-col-reverse gap-6 items-center px-0' : 'flex-row items-center justify-between px-6'} pb-2 transition-all duration-300`}>
          <div className={`flex items-center ${isCollapsed ? 'justify-center flex-col gap-1' : 'gap-3'}`}>
            <div className="bg-[#122822] p-1.5 rounded-lg flex items-center justify-center shrink-0">
              <img src="/guildforge-logo.png" alt="GuildForge" className="h-6 w-6 rounded-md object-contain" />
            </div>
            {!isCollapsed ? (
              <h1 className="text-xl font-extrabold uppercase text-white tracking-wide whitespace-nowrap overflow-hidden transition-opacity duration-300">
                Guild<span className="text-green-600">Forge</span>
              </h1>
            ) : (
              <h1 className="text-sm font-extrabold uppercase text-white tracking-wide transition-opacity duration-300">
                G<span className="text-green-600">F</span>
              </h1>
            )}
          </div>
          
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="text-green-400 hover:text-green-300 transition-colors p-1 rounded-md hover:bg-[#111a1f]"
          >
            <Menu size={24} strokeWidth={4}/>
          </button>
        </div>

        {/* Navigation Links */}
        <div className="flex flex-col gap-2 px-3">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            
            return (
              <Link
                key={item.name}
                to={item.path}
                title={isCollapsed ? item.name : ""}
                className={`flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-4 px-5'} py-3.5 rounded-2xl transition-all duration-300 relative group ${
                  isActive
                    ? "bg-green-800 text-white font-semibold"
                    : "text-gray-300 hover:text-gray-100 hover:bg-green-950 font-medium"
                }`}
              >
                {isActive && (
                  <div className={`absolute left-0 top-1/2 -translate-y-1/2 h-3/5 w-1.5 bg-[#1bab1e] shadow-[0_0_12px_rgba(0,216,151,0.6)] ${isCollapsed ? 'rounded-r-md' : 'rounded-r-full'}`}></div>
                )}
                <Icon className={`w-5 h-5 shrink-0 transition-colors duration-300 ${isActive ? "text-gray-100" : "text-gray-300 group-hover:text-gray-300"}`} strokeWidth={isActive ? 2.5 : 2} />
                {!isCollapsed && (
                  <span className="text-sm tracking-wide whitespace-nowrap overflow-hidden">{item.name}</span>
                )}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Profile Section */}
      <div className="p-4 mb-4 mx-3 border-t border-gray-800/50 pt-4">
        <Link 
          to="/profile" 
          title={isCollapsed ? "Profile" : ""}
          className={`flex items-center ${isCollapsed ? 'justify-center p-2' : 'justify-between p-3'} rounded-2xl hover:bg-[#111a1f] transition-all duration-300 group`}
        >
          <div className="flex items-center gap-3">
            <img src="/guildforge-logo.png" alt="Profile" className="h-10 w-10 shrink-0 rounded-full border-2 border-transparent group-hover:border-[#00d897] transition-all duration-300 object-cover bg-black" />
            {!isCollapsed && (
              <div className="flex flex-col overflow-hidden whitespace-nowrap">
                <span className="text-sm font-bold text-gray-200">Samitesh Panda</span>
                <span className="text-[10px] text-[#00d897] font-bold tracking-wider mt-0.5 uppercase">AVAILABLE</span>
              </div>
            )}
          </div>
          {!isCollapsed && (
            <LogOut className="w-5 h-5 shrink-0 text-gray-500 group-hover:text-gray-300 transition-colors duration-300" strokeWidth={2} />
          )}
        </Link>
      </div>
    </div>
  );
};

export default Sidebar;

import { Link, useLocation } from "react-router-dom";
import { Home, Users, Compass, MessageSquare } from "lucide-react";

const Navbar = () => {
  const location = useLocation();

  const navItems = [
    { name: "Home/Feed", path: "/dashboard", icon: Home },
    { name: "My Squads", path: "/teams", icon: Users },
    { name: "Discovery", path: "/discovery", icon: Compass },
    { name: "Messages", path: "/messages", icon: MessageSquare },
  ];

  return (
    <div className="flex md:hidden fixed bottom-0 left-0 right-0 z-50 bg-zinc-950/90 backdrop-blur-lg border-t-8 border-green-600 rounded-t-3xl px-4 py-2 pb-safe shadow-[0_-4px_20px_rgba(16,185,129,0.05)]">
      {/* MOBILE BOTTOM NAVBAR */}
      <div className="flex justify-around items-center w-full">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          
          return (
            <Link
              key={item.name}
              to={item.path}
              className="flex flex-col items-center justify-center p-2 relative group"
            >
              <div className="relative flex flex-col items-center gap-1 transition-all duration-300">
                <Icon 
                  className={`w-6 h-6 transition-all duration-300 ${
                    isActive 
                      ? "text-emerald-400 drop-shadow-[0_0_8px_rgba(16,185,129,0.5)] scale-110" 
                      : "text-zinc-500 group-hover:text-zinc-300"
                  }`} 
                  strokeWidth={isActive ? 2.5 : 2} 
                />
                {isActive && (
                  <div className="w-1 h-1 bg-emerald-500 rounded-full absolute -bottom-3 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></div>
                )}
              </div>
            </Link>
          );
        })}
        
        {/* Mobile Profile Icon */}
        <Link
          to="/profile"
          className="flex flex-col items-center justify-center p-2 relative group"
        >
          <div className="relative flex flex-col items-center gap-1 transition-all duration-300">
            <div className={`relative rounded-full transition-all duration-300 ${location.pathname === '/profile' ? 'ring-2 ring-emerald-400 ring-offset-2 ring-offset-zinc-950 drop-shadow-[0_0_8px_rgba(16,185,129,0.5)] scale-110' : 'border border-zinc-700'}`}>
              <img src="/guildforge-logo.png" alt="Profile" className="h-7 w-7 rounded-full object-cover bg-black" />
              <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border border-zinc-950"></div>
            </div>
            {location.pathname === '/profile' && (
              <div className="w-1 h-1 bg-emerald-500 rounded-full absolute -bottom-3 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></div>
            )}
          </div>
        </Link>
      </div>
    </div>
  )
}

export default Navbar;

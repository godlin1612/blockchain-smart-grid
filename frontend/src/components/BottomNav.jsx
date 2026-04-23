import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ShoppingBag, Activity, User } from 'lucide-react';

const BottomNav = () => {
  const navItems = [
    { to: '/', icon: <LayoutDashboard className="h-6 w-6" />, label: 'Grid' },
    { to: '/market', icon: <ShoppingBag className="h-6 w-6" />, label: 'Market' },
    { to: '/activity', icon: <Activity className="h-6 w-6" />, label: 'Activity' },
    { to: '/profile', icon: <User className="h-6 w-6" />, label: 'Profile' },
  ];

  return (
    <nav className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-sm glass-dark border border-white/10 rounded-2xl p-2 px-6 flex justify-between items-center z-50 shadow-2xl backdrop-blur-xl">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 transition-all duration-300 ${
              isActive ? 'text-purple-400 scale-110' : 'text-gray-500 hover:text-gray-300'
            }`
          }
        >
          {item.icon}
          <span className="text-[10px] font-medium tracking-wide">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
};

export default BottomNav;

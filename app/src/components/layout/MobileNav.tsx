import { NavLink } from "react-router-dom";
import {
  House,
  Compass,
  Bell,
  CalendarDays,
  UserRound,
} from "lucide-react";

import { useNotifications } from "../../context/NotificationContext";

const navigation = [
  { name: "Home", path: "/", icon: House },
  { name: "Explore", path: "/explore", icon: Compass },
  { name: "Notifications", path: "/notifications", icon: Bell },
  { name: "Events", path: "/events", icon: CalendarDays },
  { name: "Profile", path: "/profile", icon: UserRound },
];

export default function MobileNav() {
  const { unreadCount } = useNotifications();

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-surface border-t border-border flex justify-around px-2 py-3">
      {navigation.map(({ name, path, icon: Icon }) => (
        <NavLink
          key={path}
          to={path}
          end={path === "/"}
          aria-label={
            name === "Notifications" && unreadCount > 0
              ? `${name}, ${unreadCount} unread`
              : name
          }
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 p-2 rounded-lg transition-colors ${isActive
              ? "text-brand-red"
              : "text-muted hover:text-foreground"
            }`
          }
        >
          <div className="relative">
            <Icon size={22} />

            {name === "Notifications" && unreadCount > 0 && (
              <span className="absolute -top-2 -right-2 min-w-5 h-5 px-1 flex items-center justify-center rounded-full bg-brand-red text-white text-[10px] font-bold">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </div>

          <span className="text-[10px]">{name}</span>
        </NavLink>
      ))}
    </nav>
  );
}

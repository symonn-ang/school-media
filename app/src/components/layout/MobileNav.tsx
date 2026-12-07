import { NavLink } from "react-router-dom";
import {
  House,
  Compass,
  Bell,
  CalendarDays,
  UserRound,
} from "lucide-react";

const navigation = [
  { name: "Home", path: "/", icon: House },
  { name: "Explore", path: "/explore", icon: Compass },
  { name: "Notifications", path: "/notifications", icon: Bell },
  { name: "Events", path: "/events", icon: CalendarDays },
  { name: "Profile", path: "/profile", icon: UserRound },
];

export default function MobileNav() {
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-surface border-t border-border flex justify-around px-2 py-3">
      {navigation.map(({ name, path, icon: Icon }) => (
        <NavLink
          key={path}
          to={path}
          end={path === "/"}
          aria-label={name}
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 p-2 rounded-lg transition-colors ${
              isActive
                ? "text-brand-red"
                : "text-muted hover:text-foreground"
            }`
          }
        >
          <Icon size={22} />
          <span className="text-[10px]">{name}</span>
        </NavLink>
      ))}
    </nav>
  );
}

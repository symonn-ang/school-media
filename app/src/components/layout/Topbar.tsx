
import { useLocation } from "react-router-dom";

const pageTitles: Record<string, string> = {
  "/": "Home",
  "/explore": "Explore",
  "/notifications": "Notifications",
  "/events": "School Events",
  "/profile": "My Profile",
};

export default function Topbar() {
  const location = useLocation();
  const title = pageTitles[location.pathname] ?? "HCDC Social";

  return (
    <header className="sticky top-0 z-20 bg-surface/95 backdrop-blur border-b border-border px-4 sm:px-6 py-4">
      <h2 className="text-xl font-bold text-foreground">
        {title}
      </h2>
    </header>
  );
}

import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  House,
  Compass,
  Bell,
  CalendarDays,
  UserRound,
  Moon,
  Sun,
  LogOut,
  SquarePen,
} from "lucide-react";

import { useNotifications } from "../../context/NotificationContext";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import hcdcLogo from "../../assets/Hcdc_logo2.png";
import { useTheme } from "../../context/ThemeContext";
import Button from "../../components/ui/Button";
import PostComposerModal from "../../features/posts/PostComposerModal";
import { usePosts } from "../../context/PostsContext";

const navigation = [
  { name: "Home", path: "/", icon: House },
  { name: "Explore", path: "/explore", icon: Compass },
  { name: "Notifications", path: "/notifications", icon: Bell },
  { name: "Events", path: "/events", icon: CalendarDays },
  { name: "Profile", path: "/profile", icon: UserRound },
];

export default function Sidebar() {
  const { theme, toggleTheme } = useTheme();
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const { addPost } = usePosts();
  const { user } = useAuth();
  const { unreadCount } = useNotifications();
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);

  const handleCreatePost = async (content: string, image: File | null) => {
    await addPost(content, image);
  };

  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <>
      <aside className="hidden md:flex flex-col h-screen sticky top-0 border-r border-border bg-surface p-4">
        {/* Branding */}
        <Link
          to="/"
          aria-label="Go to Home"
          className="flex items-center gap-3 px-2 py-4 mb-6 rounded-xl hover:bg-background transition-colors cursor-pointer"
        >
          <img
            src={hcdcLogo}
            alt="Holy Cross of Davao College"
            className="w-12 h-12 object-contain"
          />
          <div>
            <h1 className="font-bold text-lg leading-tight">HCDC Social</h1>
            <p className="text-xs text-muted">Campus Community</p>
          </div>
        </Link>

        {/* Navigation */}
        <nav className="flex-1 space-y-2">
          {navigation.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${isActive
                  ? "bg-brand-red/10 text-brand-red"
                  : "text-muted hover:bg-background hover:text-foreground"
                }`
              }
            >
              <div className="relative shrink-0">
                <Icon size={21} />

                {name === "Notifications" && unreadCount > 0 && (
                  <span className="absolute -top-2 -right-2 min-w-5 h-5 px-1 flex items-center justify-center rounded-full bg-brand-red text-white text-[10px] font-bold">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </div>

              <span>{name}</span>
            </NavLink>
          ))}
        </nav>

        {/* Create Post */}
        <Button
          size="lg"
          className="w-full mb-4"
          onClick={() => setIsPostModalOpen(true)}
        >
          Post
        </Button>

        {/* Bottom actions */}
        <div className="border-t border-border pt-4 space-y-2">
          {user && (
            <div className="flex items-center gap-3 px-3 py-3 border-b border-border mb-2">
              <div className="w-11 h-11 mb-3 rounded-full overflow-hidden bg-background border border-border flex items-center justify-center shrink-0">
                {user.profilePicture ? (
                  <img
                    src={user.profilePicture}
                    alt={`${user.firstName}'s profile`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-sm font-semibold text-muted">
                    {user.firstName.charAt(0).toUpperCase()}
                    {user.lastName.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>

              <div className="min-w-0 mb-3">
                <p className="font-semibold text-sm text-foreground truncate">
                  {user.firstName} {user.lastName}
                </p>
                <p className="text-xs text-muted mt-1">
                  {user.roleName}
                </p>
              </div>
            </div>
          )}
          <button
            onClick={toggleTheme}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-muted hover:bg-background hover:text-foreground transition-colors cursor-pointer"
          >
            {theme === "light" ? <Moon size={21} /> : <Sun size={21} />}
            <span>{theme === "light" ? "Night Mode" : "Light Mode"}</span>
          </button>

          <button
            onClick={() => setIsLogoutConfirmOpen(true)}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-muted hover:bg-background hover:text-foreground transition-colors cursor-pointer"
          >
            <LogOut size={21} />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      {isPostModalOpen && (
        <PostComposerModal
          onClose={() => setIsPostModalOpen(false)}
          onSubmit={handleCreatePost}
        />
      )}

      {isLogoutConfirmOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4"
          onClick={() => setIsLogoutConfirmOpen(false)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="logout-dialog-title"
            className="w-full max-w-sm rounded-2xl border border-border bg-surface p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              id="logout-dialog-title"
              className="text-lg font-bold text-foreground"
            >
              Log out?
            </h2>

            <p className="mt-2 text-sm text-muted">
              Are you sure you want to log out of HCDC Social?
            </p>

            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={() => setIsLogoutConfirmOpen(false)}
                className="rounded-full px-4 py-2 text-sm font-medium text-foreground hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer transition-colors"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full bg-brand-red px-4 py-2 text-sm font-medium text-white hover:bg-brand-deep-red cursor-pointer transition-colors"
              >
                Log out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

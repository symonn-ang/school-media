import { useState } from "react";
import { NavLink } from "react-router-dom";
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
        <div className="flex items-center gap-3 px-2 py-4 mb-6">
          <img
            src={hcdcLogo}
            alt="Holy Cross of Davao College"
            className="w-12 h-12 object-contain"
          />
          <div>
            <h1 className="font-bold text-lg leading-tight">HCDC Social</h1>
            <p className="text-xs text-muted">Campus Community</p>
          </div>
        </div>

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
              <Icon size={21} />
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
            onClick={handleLogout}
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
    </>
  );
}


import { useAuth } from "../../context/AuthContext";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  Megaphone,
  Users,
  Search,
  X,
} from "lucide-react";

import userService, { type UserSearchResult } from "../../services/userService";
import eventService from "../../services/eventService";
import type { SchoolEventResponse } from "../../types/event";
import EventDetailsModal from "../../features/events/EventDetailsModal";
import followService from "../../services/followService";

export default function RightSidebar() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [suggestedUsers, setSuggestedUsers] = useState<UserSearchResult[]>([]);
  const [processingFollow, setProcessingFollow] = useState<Set<number>>(new Set());

  const [searchQuery, setSearchQuery] = useState("");
  const [users, setUsers] = useState<UserSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [showResults, setShowResults] = useState(false);

  const [events, setEvents] = useState<SchoolEventResponse[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<SchoolEventResponse | null>(null);
  const [announcements, setAnnouncements] = useState<SchoolEventResponse[]>([]);

  const searchRequestId = useRef(0);

  // Refs for sticky sidebar positioning
  const searchRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const [searchHeight, setSearchHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  const [windowHeight, setWindowHeight] = useState(0);
  const [scrollDirection, setScrollDirection] = useState<"up" | "down">("down");

  useEffect(() => {
    let previousScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY < previousScrollY) {
        setScrollDirection("up");
      } else if (currentScrollY > previousScrollY) {
        setScrollDirection("down");
      }

      previousScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Measure sidebar content and viewport
  useEffect(() => {
    const searchElement = searchRef.current;
    const contentElement = contentRef.current;

    if (!searchElement || !contentElement) return;

    const updateSizes = () => {
      setSearchHeight(searchElement.offsetHeight);
      setContentHeight(contentElement.offsetHeight);
      setWindowHeight(window.innerHeight);
    };

    updateSizes();

    const observer = new ResizeObserver(updateSizes);

    observer.observe(searchElement);
    observer.observe(contentElement);

    window.addEventListener("resize", updateSizes);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateSizes);
    };
  }, []);

  // Position content so its bottom stays within the viewport
  const contentStickyTop =
    scrollDirection === "up"
      ? searchHeight
      : Math.min(searchHeight, windowHeight - contentHeight);

  useEffect(() => {
    if (!user) return;

    const loadSuggestedUsers = async () => {
      try {
        const results = await followService.getSuggestedUsers();
        setSuggestedUsers(results);
      } catch (error) {
        console.error("Failed to load suggested users:", error);
      }
    };

    loadSuggestedUsers();
  }, [user]);

  // Load the latest school events
  useEffect(() => {
    const loadEvents = async () => {
      try {
        const results = await eventService.getAllEvents();

        setEvents(
          results
            .filter((event) => event.eventType === "SchoolEvent")
            .slice(0, 2)
        );

        setAnnouncements(
          results
            .filter(
              (event) =>
                event.eventType === "Academic" ||
                event.eventType === "Announcement"
            )
            .slice(0, 2)
        );
      } catch (error) {
        console.error("Failed to load sidebar events:", error);
      }
    };

    loadEvents();
  }, []);

  // User search
  useEffect(() => {
    const query = searchQuery.trim();

    if (!query) {
      setUsers([]);
      setIsSearching(false);
      setSearchError("");
      return;
    }

    const requestId = ++searchRequestId.current;

    const timeout = window.setTimeout(async () => {
      setIsSearching(true);
      setSearchError("");

      try {
        const results = await userService.searchUsers(query);

        if (requestId === searchRequestId.current) {
          setUsers(results);
        }
      } catch {
        if (requestId === searchRequestId.current) {
          setUsers([]);
          setSearchError("Unable to search users.");
        }
      } finally {
        if (requestId === searchRequestId.current) {
          setIsSearching(false);
        }
      }
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [searchQuery]);

  const handleSearchSubmit = () => {
    const query = searchQuery.trim();

    if (!query) return;

    setShowResults(false);
    navigate(`/explore?q=${encodeURIComponent(query)}`);
  };

  const handleOpenProfile = (userId: number) => {
    setShowResults(false);
    navigate(`/profile/${userId}`);
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setUsers([]);
    setShowResults(false);
  };

  const handleFollowToggle = async (userId: number) => {
    if (processingFollow.has(userId)) return;

    setProcessingFollow((current) => new Set(current).add(userId));

    try {
      await followService.followUser(userId);

      setSuggestedUsers((current) =>
        current.filter((suggestedUser) => suggestedUser.userID !== userId)
      );
    } catch (error) {
      console.error("Failed to follow user:", error);
    } finally {
      setProcessingFollow((current) => {
        const updated = new Set(current);
        updated.delete(userId);
        return updated;
      });
    }
  };

  return (
    <>
      <aside className="absolute inset-0 w-full border-l border-border bg-surface p-5">

        {/* Search stays at the top */}
        <div
          ref={searchRef}
          className="sticky top-0 z-40 bg-surface -mt-5 pt-[6px] pb-4"
        >
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
            />

            <input
              type="text"
              aria-label="Search HCDC Social"
              placeholder="Search HCDC Social..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setShowResults(true)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearchSubmit();
                if (e.key === "Escape") setShowResults(false);
              }}
              className="w-full rounded-full pl-11 pr-10 py-3 bg-background border border-border text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary"
            />

            {searchQuery && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Clear search"
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-foreground cursor-pointer"
              >
                <X size={16} />
              </button>
            )}

            {showResults && searchQuery.trim() && (
              <div className="absolute z-50 top-full mt-2 w-full rounded-xl border border-border bg-background shadow-lg overflow-hidden">
                {isSearching && (
                  <p className="p-4 text-sm text-muted text-center">
                    Searching...
                  </p>
                )}

                {!isSearching && searchError && (
                  <p className="p-4 text-sm text-red-500 text-center">
                    {searchError}
                  </p>
                )}

                {!isSearching && !searchError && users.length === 0 && (
                  <p className="p-4 text-sm text-muted text-center">
                    No matching users found.
                  </p>
                )}

                {!isSearching && users.length > 0 && (
                  <div className="py-2">
                    {users.slice(0, 5).map((user) => (
                      <button
                        key={user.userID}
                        type="button"
                        onClick={() => handleOpenProfile(user.userID)}
                        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-surface transition-colors"
                      >
                        {user.profilePicture ? (
                          <img
                            src={user.profilePicture}
                            alt=""
                            className="w-10 h-10 rounded-full object-cover shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-brand-red/10 text-brand-red flex items-center justify-center font-semibold shrink-0">
                            {user.firstName.charAt(0).toUpperCase()}
                            {user.lastName.charAt(0).toUpperCase()}
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground truncate">
                            {user.firstName} {user.lastName}
                          </p>
                          <p className="text-xs text-muted truncate">
                            {user.email}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleSearchSubmit}
                  className="w-full border-t border-border px-4 py-3 text-sm font-medium text-primary hover:bg-surface transition-colors"
                >
                  Search all posts and users
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Everything below search moves with the page */}
        <div
          ref={contentRef}
          className="sticky space-y-0 transition-[top] duration-1000 ease-in-out"
          style={{ top: `${contentStickyTop}px` }}
        >

          {/* Upcoming Events */}
          <section className="bg-background rounded-2xl p-4 space-y-3 mt-1">
            <div className="flex items-center gap-2">
              <CalendarDays size={19} className="text-brand-red" />
              <h3 className="font-bold">Upcoming Events</h3>
            </div>

            {events.length === 0 ? (
              <p className="text-sm text-muted">
                School events will appear here.
              </p>
            ) : (
              <div className="space-y-2 mt-6">
                {events.map((event) => (
                  <button
                    key={event.eventID}
                    type="button"
                    onClick={() => setSelectedEvent(event)}
                    className="w-full text-left rounded-lg p-2 -mx-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer transition-colors"
                  >
                    <p className="text-sm font-semibold text-foreground line-clamp-2">
                      {event.title}
                    </p>

                    {event.description && (
                      <p className="text-xs text-muted mt-1 line-clamp-2">
                        {event.description}
                      </p>
                    )}
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Announcements */}
          <section className="bg-background rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Megaphone size={19} className="text-brand-red" />
              <h3 className="font-bold">Announcements</h3>
            </div>

            {announcements.length === 0 ? (
              <p className="text-sm text-muted">
                Important campus announcements will appear here.
              </p>
            ) : (
              <div className="space-y-2 mt-6">
                {announcements.map((announcement) => (
                  <button
                    key={announcement.eventID}
                    type="button"
                    onClick={() => setSelectedEvent(announcement)}
                    className="w-full text-left rounded-lg p-2 -mx-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer transition-colors"
                  >
                    <p className="text-sm font-semibold text-foreground line-clamp-2">
                      {announcement.title}
                    </p>

                    {announcement.description && (
                      <p className="text-xs text-muted mt-1 line-clamp-2">
                        {announcement.description}
                      </p>
                    )}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => navigate("/events")}
              className="text-sm text-primary font-medium hover:underline cursor-pointer"
            >
              View More
            </button>
          </section>

          {/* Suggested Users */}
          <section className="bg-background rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Users size={19} className="text-brand-red" />
              <h3 className="font-bold">Who to Follow</h3>
            </div>

            {suggestedUsers.length === 0 ? (
              <p className="text-sm text-muted">
                No suggested users available right now.
              </p>
            ) : (
              <div className="space-y-3">
                {suggestedUsers.map((suggestedUser) => (
                  <div
                    key={suggestedUser.userID}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleOpenProfile(suggestedUser.userID)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleOpenProfile(suggestedUser.userID);
                      }
                    }}
                    className="flex items-center gap-2 rounded-2xl p-2 -mx-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                  >
                    {suggestedUser.profilePicture ? (
                      <img
                        src={suggestedUser.profilePicture}
                        alt=""
                        className="w-9 h-9 rounded-full object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-brand-red/10 text-brand-red flex items-center justify-center text-xs font-semibold shrink-0">
                        {suggestedUser.firstName.charAt(0).toUpperCase()}
                        {suggestedUser.lastName.charAt(0).toUpperCase()}
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {suggestedUser.firstName} {suggestedUser.lastName}
                      </p>
                      <p className="text-xs text-muted truncate">
                        {suggestedUser.roleName}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={processingFollow.has(suggestedUser.userID)}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleFollowToggle(suggestedUser.userID);
                      }}
                      className="text-xs font-semibold text-primary hover:underline disabled:opacity-50 cursor-pointer shrink-0"
                    >
                      {processingFollow.has(suggestedUser.userID)
                        ? "Following..."
                        : "Follow"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <p className="text-xs text-muted text-center mt-4">
            HCDC Social · Campus Community
          </p>
        </div>
      </aside>

      <EventDetailsModal
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
      />
    </>
  );
}

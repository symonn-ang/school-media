import {
  CalendarDays,
  Megaphone,
  Users,
  Search,
} from "lucide-react";

import Input from "../ui/Input";

export default function RightSidebar() {
  return (
    <aside className="hidden xl:block w-full border-l border-border bg-surface min-h-screen p-5">
      <div className="sticky top-5 space-y-6">

        {/* Search */}
        <div className="relative">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
          />

          <Input
            aria-label="Search HCDC Social"
            placeholder="Search HCDC Social..."
            className="rounded-full pl-11 bg-background"
          />
        </div>

        {/* Upcoming events */}
        <section className="bg-background rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-2">
            <CalendarDays size={19} className="text-brand-red" />
            <h3 className="font-bold">Upcoming Events</h3>
          </div>

          <p className="text-sm text-muted">
            School events will appear here.
          </p>
        </section>

        {/* Announcements */}
        <section className="bg-background rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Megaphone size={19} className="text-brand-red" />
            <h3 className="font-bold">Announcements</h3>
          </div>

          <p className="text-sm text-muted">
            Important campus announcements will appear here.
          </p>
        </section>

        {/* Suggested users */}
        <section className="bg-background rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Users size={19} className="text-brand-red" />
            <h3 className="font-bold">Who to Follow</h3>
          </div>

          <p className="text-sm text-muted">
            Discover other members of the HCDC community.
          </p>
        </section>

        <p className="text-xs text-muted text-center">
          HCDC Social · Campus Community
        </p>
      </div>
    </aside>
  );
}

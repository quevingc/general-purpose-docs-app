import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

function DashboardIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
    </svg>
  );
}
function CategoriesIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
    </svg>
  );
}
function ProjectsIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  );
}
function SettingsIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="4" y1="6" x2="20" y2="6" />
      <circle cx="9" cy="6" r="2" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <circle cx="15" cy="12" r="2" />
      <line x1="4" y1="18" x2="20" y2="18" />
      <circle cx="9" cy="18" r="2" />
    </svg>
  );
}
function GlobeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z" />
    </svg>
  );
}
function SignOutIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

const NAV_ITEMS = [
  { to: "/admin", label: "Dashboard", icon: <DashboardIcon />, end: true },
  { to: "/admin/categories", label: "Categories", icon: <CategoriesIcon /> },
  { to: "/admin/projects", label: "Projects", icon: <ProjectsIcon /> },
  { to: "/admin/settings", label: "Settings", icon: <SettingsIcon /> },
  { to: "/", label: "Public Portal", icon: <GlobeIcon /> },
];

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-2.5 rounded-md px-3 py-2 text-[14px] transition-colors ${
    isActive ? "bg-brand-teal/10 font-semibold text-brand-teal" : "text-text-secondary hover:text-text-primary"
  }`;

const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
  `flex h-9 w-9 shrink-0 items-center justify-center rounded-md border transition-colors ${
    isActive
      ? "border-brand-teal/30 bg-brand-teal/10 text-brand-teal"
      : "border-border-subtle text-text-secondary hover:text-text-primary hover:border-border-mid"
  }`;

export default function AdminLayout() {
  const { signOut, session } = useAuth();
  const navigate = useNavigate();

  const onSignOut = async () => {
    await signOut();
    navigate("/admin/login");
  };

  return (
    <div className="min-h-screen bg-surface-base text-text-primary">
      <div className="flex">
        {/* Desktop sidebar */}
        <aside className="hidden w-56 shrink-0 border-r border-border-subtle px-4 py-6 md:block">
          <div className="mb-6 px-3 text-[14px] font-semibold">Admin</div>
          <nav className="space-y-0.5">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
                {item.icon}
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-10 border-t border-border-subtle pt-4 px-3">
            <p className="truncate text-[12px] text-text-muted">{session?.user.email}</p>
            <button onClick={onSignOut} className="mt-2 text-[13px] text-text-secondary hover:text-brand-teal">
              Sign out
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {/* Small-screen icon nav — the sidebar above is hidden below md,
              so this row is the only way to navigate the admin there. */}
          <div className="flex items-center gap-2 overflow-x-auto border-b border-border-subtle px-4 py-3 md:hidden">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={mobileLinkClass} aria-label={item.label} title={item.label}>
                {item.icon}
              </NavLink>
            ))}
            <button
              onClick={onSignOut}
              aria-label="Sign out"
              title="Sign out"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border-subtle text-text-secondary hover:text-text-primary hover:border-border-mid transition-colors"
            >
              <SignOutIcon />
            </button>
          </div>

          <main className="px-6 py-8 md:px-10">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}

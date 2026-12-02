import { useState, useEffect, useRef } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Users, GraduationCap, Image,
  Bell, BookOpen, CreditCard, Menu, X, ChevronRight
} from "lucide-react";

const navClass = ({ isActive }) =>
  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group
   ${isActive
     ? "bg-blue-600 text-white shadow-md shadow-blue-900/30"
     : "text-blue-100 hover:bg-white/10 hover:text-white"}`;

const SidebarPanel = ({ isMobile = false, open, setOpen, navItems, sidebarRef }) => (
  <aside
    ref={isMobile ? sidebarRef : undefined}
    className={`
      fixed top-0 left-0 h-[100dvh] w-64 bg-gradient-to-b from-blue-900 to-blue-950
      flex flex-col z-50 transition-transform duration-300 ease-in-out
      shadow-2xl
      ${open ? "translate-x-0" : "-translate-x-full"}
      lg:translate-x-0 lg:static lg:h-screen lg:shadow-none
    `}
  >
    {/* Logo / Brand */}
    <div className="px-5 py-6 border-b border-blue-800/50">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-500 rounded-xl flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-sm">CF</span>
          </div>
          <div>
            <h2 className="text-white font-bold text-base leading-tight">Campus Flow</h2>
            <p className="text-blue-300 text-xs">Admin Panel</p>
          </div>
        </div>
        {/* Close button — mobile only */}
        <button
          onClick={() => setOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden text-blue-300 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition"
        >
          <X size={18} />
        </button>
      </div>
    </div>

    {/* Nav links */}
    <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
      {navItems.map((item) => {
        const ItemIcon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => isMobile && setOpen(false)}
            className={navClass}
          >
            {({ isActive }) => (
              <>
                <ItemIcon size={18} className={isActive ? "text-white" : "text-blue-300 group-hover:text-white"} />
                <span className="flex-1">{item.label}</span>
                {isActive && <ChevronRight size={14} className="text-blue-300" />}
              </>
            )}
          </NavLink>
        );
      })}
    </nav>

    {/* Footer */}
    <div className="px-5 py-4 border-t border-blue-800/50">
      <p className="text-blue-400 text-xs text-center">© {new Date().getFullYear()} Campus Flow</p>
    </div>
  </aside>
);

const getInitialNavItems = () => {
  try {
    const userStr = localStorage.getItem('adminData');
    const user = userStr ? JSON.parse(userStr) : null;
    const isSuper = user?.role === 'SuperAdmin';

    const items = [
      { to: "/admin", end: true, icon: LayoutDashboard, label: "Profile" },
    ];

    if (isSuper) {
      items.push(
        { to: "/admin/adminmanagement", end: false, icon: Users, label: "Admin Management" },
        { to: "/admin/handlegallery", end: false, icon: Image, label: "Handle Gallery" }
      );
    } else {
      items.push(
        { to: "/admin/studentmanagement", end: false, icon: Users, label: "Student Management" },
        { to: "/admin/professormanagement", end: false, icon: GraduationCap, label: "Professor Management" },
        { to: "/admin/notification", end: false, icon: Bell, label: "Notification" },
        { to: "/admin/subject", end: false, icon: BookOpen, label: "Manage Subject" },
        { to: "/admin/fees", end: false, icon: CreditCard, label: "Fees Status" }
      );
    }
    return items;
  } catch (e) {
    console.error('Error parsing user data', e);
    return [{ to: "/admin", end: true, icon: LayoutDashboard, label: "Profile" }];
  }
};

const AdminLayout = () => {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const mobileSidebarRef = useRef(null);
  const [navItems] = useState(getInitialNavItems);

  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'authToken' || e.key === 'adminData') {
        window.location.reload();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (open && mobileSidebarRef.current && !mobileSidebarRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  // Prevent body scroll when sidebar open on mobile
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const currentLabel = navItems.find(n => n.end
    ? location.pathname === n.to
    : location.pathname.startsWith(n.to))?.label || 'Admin';

  return (
    <div className="flex min-h-[100dvh] lg:h-[100dvh] lg:overflow-hidden bg-slate-100">

      {/* Desktop Sidebar */}
      <div className="hidden lg:flex lg:flex-shrink-0">
        <SidebarPanel open={open} setOpen={setOpen} navItems={navItems} />
      </div>

      {/* Mobile Sidebar + Overlay */}
      <div className="lg:hidden">
        {open && (
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            onClick={() => setOpen(false)}
          />
        )}
        <SidebarPanel
          isMobile
          open={open}
          setOpen={setOpen}
          navItems={navItems}
          sidebarRef={mobileSidebarRef}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 w-full lg:overflow-hidden">

        {/* Fixed Top Header — Mobile & Tablet only */}
        <header className="lg:hidden fixed top-0 left-0 right-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 flex items-center gap-3 shadow-sm">
          <button
            onClick={() => setOpen(true)}
            aria-label="Open navigation menu"
            className="p-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 active:scale-95 transition flex-shrink-0"
          >
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-sm">
              <span className="text-white font-bold text-xs">CF</span>
            </div>
            <span className="font-bold text-slate-800 text-sm whitespace-nowrap">Campus Flow</span>
          </div>
          {/* Current page label */}
          <span className="ml-auto text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-100 px-3 py-1 rounded-full truncate max-w-[42vw]">
            {currentLabel}
          </span>
        </header>

        {/* Page Content — top-padded on mobile to clear the fixed header */}
        <main className="flex-1 pt-16 lg:pt-0 lg:overflow-y-auto overflow-x-hidden">
          <div className="p-4 sm:p-5 md:p-6 lg:p-8 w-full max-w-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;

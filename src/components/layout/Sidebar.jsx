import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FileText,
  Receipt,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Moon,
  Sun,
  Search,
  LogOut,
  TrendingUp,
  Database,
  Sliders,
  ScrollText,
  CreditCard,
  Mail,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

const BUSINESS_NAV_ITEMS = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Clients', path: '/clients', icon: Users },
  { name: 'Quotations', path: '/quotations', icon: FileText },
  { name: 'Invoices', path: '/invoices', icon: Receipt },
  { name: 'Settings', path: '/settings', icon: Settings },
];

const ROOT_ADMIN_NAV_ITEMS = [
  { name: 'Overview & MRR', path: '/', icon: TrendingUp },
  { name: 'Tenants & Access', path: '/admin/tenants', icon: Users },
  { name: 'Website Leads', path: '/admin/leads', icon: Mail },
  { name: 'Plans & Store', path: '/admin/plans', icon: CreditCard },
  { name: 'Global Data', path: '/admin/data', icon: Database },
  { name: 'Master Controls', path: '/admin/controls', icon: Sliders },
  { name: 'Audit Logs', path: '/admin/audit-logs', icon: ScrollText },
];

const RESTRICTED_TEMP_PATHS = ['/admin/controls', '/admin/plans', '/admin/leads'];

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { darkMode, toggleDarkMode } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const isAdmin = user?.role === 'root_admin' || user?.role === 'temp_admin';
  const navItems = isAdmin
    ? ROOT_ADMIN_NAV_ITEMS.filter(
        (item) => user?.role === 'root_admin' || !RESTRICTED_TEMP_PATHS.includes(item.path)
      )
    : BUSINESS_NAV_ITEMS;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const triggerCommandPalette = () => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));
  };

  return (
    <aside
      className={`h-screen bg-white border-r border-gray-200 flex flex-col justify-between transition-all duration-300 shrink-0 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Top Section */}
      <div>
        {/* Brand Header & Collapse Toggle */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-gray-100">
          {!collapsed && (
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-base shrink-0 shadow-sm">
                F
              </div>
              <span className="text-lg font-bold text-gray-900 tracking-tight truncate">
                Financialy
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className={`p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors ${
              collapsed ? 'mx-auto' : ''
            }`}
            title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>
        </div>

        {/* Quick Search Trigger (Ctrl + K) */}
        {!isAdmin && (
          <div className="px-3 pt-4 pb-2">
            <button
              type="button"
              onClick={triggerCommandPalette}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-gray-500 hover:bg-gray-100 transition-colors text-xs font-medium ${
                collapsed ? 'justify-center px-0' : 'justify-between'
              }`}
              title="Quick Search (Ctrl + K)"
            >
              <span className="flex items-center gap-2">
                <Search size={15} />
                {!collapsed && <span>Quick Search...</span>}
              </span>
              {!collapsed && (
                <kbd className="px-1.5 py-0.5 text-[10px] font-semibold bg-white border border-gray-200 rounded text-gray-400">
                  Ctrl K
                </kbd>
              )}
            </button>
          </div>
        )}

        {/* Navigation Links */}
        <nav className="px-3 py-2 space-y-1">
          {navItems.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              title={collapsed ? name : ''}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  collapsed ? 'justify-center px-0' : ''
                } ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`
              }
            >
              <Icon size={19} className="shrink-0" />
              {!collapsed && <span className="truncate">{name}</span>}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Bottom Section: User Info, Theme Toggle & Logout */}
      <div className="p-3 border-t border-gray-100 space-y-2">
        {!collapsed && user && (
          <div className="px-3 py-2 rounded-xl bg-gray-50 border border-gray-100">
            <p className="text-xs font-bold text-gray-800 truncate">{user.name}</p>
            <span
              className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                user.role === 'root_admin'
                  ? 'bg-purple-100 text-purple-700'
                  : user.role === 'temp_admin'
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-blue-100 text-blue-700'
              }`}
            >
              {user.role === 'root_admin'
                ? 'Root Admin'
                : user.role === 'temp_admin'
                ? 'Temp Admin (Read-Only)'
                : 'Business Admin'}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={toggleDarkMode}
          title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors ${
            collapsed ? 'justify-center px-0' : 'justify-between'
          }`}
        >
          <span className="flex items-center gap-3">
            {darkMode ? (
              <Sun size={18} className="text-amber-400 shrink-0" />
            ) : (
              <Moon size={18} className="text-indigo-500 shrink-0" />
            )}
            {!collapsed && <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>}
          </span>

          {!collapsed && (
            <span
              className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                darkMode ? 'bg-blue-600 justify-end' : 'bg-gray-300 justify-start'
              }`}
            >
              <span className="w-4 h-4 rounded-full bg-white shadow-sm" />
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={handleLogout}
          title="Logout"
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors ${
            collapsed ? 'justify-center px-0' : ''
          }`}
        >
          <LogOut size={18} className="shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
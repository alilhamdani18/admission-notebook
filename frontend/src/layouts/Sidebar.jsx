import { NavLink } from 'react-router';
import { X, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { menuItems } from '../data/mockData';
import { NotebookPen } from 'lucide-react';

export default function Sidebar({
  isMobileOpen,
  setIsMobileOpen,
  isCollapsed,
  setIsCollapsed,
}) {
  return (
    <>
      {/* Backdrop Mobile */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-20 bg-orange-900/20 backdrop-blur-xs lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* SIDEBAR MINIMALIS */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 flex flex-col border-r border-orange-200/80 bg-white transition-all duration-300 ease-in-out lg:static lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        } ${isCollapsed ? 'lg:w-18' : 'lg:w-60'} w-60`}
      >
        {/* Header / Brand */}
        <div className="flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-900 text-white">
              <NotebookPen size={16}/>
            </div>
            {!isCollapsed && (
              <span className="text-sm font-semibold tracking-tight text-orange-900 whitespace-nowrap">
                Admission Notebook
              </span>
            )}
          </div>

          <button
            onClick={() => setIsMobileOpen(false)}
            className="rounded-md p-1.5 text-orange-400 hover:bg-orange-100 hover:text-orange-900 lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        {/* Menu Navigasi */}
        <nav className="flex-1 space-y-1 px-3 py-4">
          {!isCollapsed && (
            <p className="px-3 pb-2 text-[11px] font-medium tracking-wider text-slate-800 uppercase">
              Menu Utama
            </p>
          )}
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={() => setIsMobileOpen(false)}
                title={isCollapsed ? item.name : ''}
                className={({ isActive }) =>
                  `group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all ${
                    isActive
                      ? 'bg-orange-100 font-medium text-orange-900'
                      : 'text-zinc-700 hover:bg-orange-50 hover:text-orange-900'
                  } ${isCollapsed ? 'lg:justify-center' : ''}`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={18}
                      strokeWidth={isActive ? 2 : 1.75}
                      className={`shrink-0 transition-colors ${
                        isActive ? 'text-orange-900' : 'text-zinc-700 group-hover:text-orange-700'
                      }`}
                    />
                    {!isCollapsed && <span className="whitespace-nowrap">{item.name}</span>}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer Sidebar (Profil & Collapse Trigger) */}
        <div className="border-t border-orange-100 p-3">
          <div className={`flex items-center justify-between ${isCollapsed ? 'lg:justify-center' : ''}`}>
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-orange-200 bg-orange-100 text-xs font-medium text-orange-700">
                BS
              </div>
              {!isCollapsed && (
                <div className="overflow-hidden text-left">
                  <p className="truncate text-xs font-medium text-orange-900">ALIL HD</p>
                  <p className="truncate text-[11px] text-orange-400">Admission Notebook</p>
                </div>
              )}
            </div>

            {!isCollapsed && (
              <button
                onClick={() => setIsCollapsed(true)}
                className="hidden rounded-md p-1.5 text-orange-400 hover:bg-orange-100 hover:text-orange-700 lg:block"
                title="Perkecil sidebar"
              >
                <PanelLeftClose size={16} />
              </button>
            )}
          </div>

          {isCollapsed && (
            <button
              onClick={() => setIsCollapsed(false)}
              className="mt-3 hidden w-full justify-center rounded-md p-1.5 text-orange-400 hover:bg-orange-100 hover:text-orange-700 lg:flex"
              title="Perluas sidebar"
            >
              <PanelLeftOpen size={16} />
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
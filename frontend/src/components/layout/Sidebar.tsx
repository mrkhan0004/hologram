import React from 'react';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Bot,
  Layers,
  Settings,
  ChevronLeft,
  ChevronRight,
  Cpu
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'agents', label: 'Agents', icon: Bot },
  { id: 'workspace', label: 'Workspace', icon: Layers },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  isCollapsed,
  setIsCollapsed
}) => {
  return (
    <motion.div
      initial={false}
      animate={{ width: isCollapsed ? 80 : 260 }}
      className="h-screen bg-slate-950 border-r border-white/5 flex flex-col relative z-50"
    >
      {/* Logo / System Identity */}
      <div className="p-6 flex items-center gap-3 mb-4">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-elsa-500 to-blue-600 flex items-center justify-center shadow-lg shadow-elsa-500/20">
          <Cpu className="text-white w-5 h-5" />
        </div>
        {!isCollapsed && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60"
          >
            ELSA
          </motion.span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all duration-200 group ${
                isActive
                  ? 'bg-elsa-500/10 text-elsa-400'
                  : 'text-white/40 hover:bg-white/5 hover:text-white/70'
              }`}
            >
              <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-elsa-400' : 'group-hover:text-white/90'}`} />
              {!isCollapsed && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="font-medium text-sm"
                >
                  {item.label}
                </motion.span>
              )}
              {isActive && !isCollapsed && (
                <motion.div
                  layoutId="activeIndicator"
                  className="ml-auto w-1 h-4 bg-elsa-500 rounded-full"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Collapse Toggle */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-12 w-6 h-6 rounded-full bg-slate-900 border border-white/10 flex items-center justify-center text-white/40 hover:text-white transition-colors"
      >
        {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      {/* Footer / User Profile Placeholder */}
      <div className="p-4 border-t border-white/5">
        {!isCollapsed ? (
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-slate-800 to-slate-700 border border-white/10" />
            <div className="flex flex-col">
              <span className="text-xs font-medium text-white/90">Sahil Khan</span>
              <span className="text-[10px] text-white/30">System Admin</span>
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-slate-800 to-slate-700 border border-white/10" />
          </div>
        )}
      </div>
    </motion.div>
  );
};

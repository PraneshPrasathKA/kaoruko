"use client";

import React from "react";
import {
  LayoutDashboard,
  Bot,
  FolderGit2,
  Smartphone,
  Phone,
  CalendarClock,
  BookOpen,
  Activity,
  Shield,
  Settings,
  X,
  LucideIcon,
} from "lucide-react";
import { ActivePage, SelectedColor } from "./types";

interface SidebarProps {
  activePage: ActivePage;
  setActivePage: (page: ActivePage) => void;
  selectedColor: SelectedColor;
  supabaseConnected: boolean;
  phoneConnected: boolean;
  ollamaConnected: boolean;
  mobileOpen: boolean;
  desktopExpanded: boolean;
  topOffset: number;
  onDesktopExpand: () => void;
  onDesktopCollapse: () => void;
  onCloseMobile: () => void;
}

const navItems: { id: ActivePage; label: string; icon: LucideIcon }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "assistant", label: "Assistant", icon: Bot },
  { id: "projects", label: "Projects Hub", icon: FolderGit2 },
  { id: "device-hub", label: "Device Hub", icon: Smartphone },
  { id: "communications", label: "Communications", icon: Phone },
  { id: "productivity", label: "Productivity", icon: CalendarClock },
  { id: "learning", label: "Learning", icon: BookOpen },
  { id: "analytics", label: "Analytics", icon: Activity },
  { id: "vault", label: "Vault", icon: Shield },
  { id: "settings", label: "Settings", icon: Settings },
];

export default function Sidebar({
  activePage,
  setActivePage,
  selectedColor,
  supabaseConnected,
  phoneConnected,
  ollamaConnected,
  mobileOpen,
  desktopExpanded,
  topOffset,
  onDesktopExpand,
  onDesktopCollapse,
  onCloseMobile,
}: SidebarProps) {
  const expanded = mobileOpen || desktopExpanded;

  return (
    <>
      {mobileOpen && (
        <button
          aria-label="Close sidebar backdrop"
          className="fixed inset-0 bg-black/60 z-30 md:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed left-0 bg-[#070709] border-r border-[#1f1f23] z-40 overflow-x-hidden overflow-y-hidden will-change-[width] transition-[transform,width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
          }`}
        style={{ width: expanded ? 240 : 64, top: topOffset, height: `calc(100vh - ${topOffset}px)` }}
        onMouseEnter={onDesktopExpand}
        onMouseLeave={onDesktopCollapse}
      >
        <div className="h-full flex flex-col">
          <div className="h-12 px-3 border-b border-[#1f1f23] flex items-center justify-end md:hidden">
            <button className="p-1.5 btn-modern rounded" onClick={onCloseMobile}>
              <X className="h-4 w-4 text-neutral-300" />
            </button>
          </div>

          <nav className={`flex-1 flex flex-col gap-1.5 overflow-y-auto overflow-x-hidden ${expanded ? "p-3 md:pt-4" : "p-2 md:pt-3"}`}>
            {navItems.map((item) => {
              const isActive = activePage === item.id;
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActivePage(item.id);
                    onCloseMobile();
                  }}
                  className={`flex items-center ${expanded ? "gap-2.5 w-full justify-start" : "gap-0 w-full justify-center"} h-12 px-3 rounded-lg text-left border transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer overflow-hidden`}
                  style={{
                    borderColor: isActive ? selectedColor.border : "#1f1f23",
                    backgroundColor: isActive ? selectedColor.glow : "#0b0b0d",
                    color: isActive ? selectedColor.accent : "#c4c4cc",
                  }}
                >
                  <Icon className={`${expanded ? "w-5 h-5" : "w-6 h-6"} shrink-0 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]`} />
                  <span
                    className={`text-xs font-semibold uppercase tracking-wider whitespace-nowrap overflow-hidden transition-[max-width,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${expanded ? "opacity-100 max-w-[140px]" : "opacity-0 max-w-0"
                      }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>

          <div className={`border-t border-[#1f1f23] ${expanded ? "p-3" : "px-2 py-3"}`}>
            <p
              className={`text-[9px] uppercase text-[#7c77a6] font-mono mb-2 overflow-hidden transition-[max-height,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${expanded ? "opacity-100 max-h-6" : "opacity-0 max-h-0"
                }`}
            >
              System Status
            </p>
            <div className="flex flex-col gap-2 text-[10px] font-mono">
              <div className={`flex items-center ${expanded ? "justify-between" : "justify-center"}`}>
                <span
                  className={`text-neutral-400 whitespace-nowrap overflow-hidden transition-[max-width,opacity] duration-200 ease-in-out ${expanded ? "opacity-100 max-w-[80px]" : "opacity-0 max-w-0"
                    }`}
                >
                  Supabase
                </span>
                <span className="flex items-center gap-1.5 text-neutral-300">
                  <span className={`h-1.5 w-1.5 rounded-full ${supabaseConnected ? "bg-emerald-500" : "bg-amber-500"}`} />
                  <span
                    className={`whitespace-nowrap overflow-hidden transition-[max-width,opacity] duration-200 ease-in-out ${expanded ? "opacity-100 max-w-[72px]" : "opacity-0 max-w-0"
                      }`}
                  >
                    {supabaseConnected ? "Online" : "Mock"}
                  </span>
                </span>
              </div>
              <div className={`flex items-center ${expanded ? "justify-between" : "justify-center"}`}>
                <span
                  className={`text-neutral-400 whitespace-nowrap overflow-hidden transition-[max-width,opacity] duration-200 ease-in-out ${expanded ? "opacity-100 max-w-[80px]" : "opacity-0 max-w-0"
                    }`}
                >
                  Phone Sync
                </span>
                <span className="flex items-center gap-1.5 text-neutral-300">
                  <span className={`h-1.5 w-1.5 rounded-full ${phoneConnected ? "bg-emerald-500" : "bg-rose-500"}`} />
                  <span
                    className={`whitespace-nowrap overflow-hidden transition-[max-width,opacity] duration-200 ease-in-out ${expanded ? "opacity-100 max-w-[72px]" : "opacity-0 max-w-0"
                      }`}
                  >
                    {phoneConnected ? "Paired" : "Offline"}
                  </span>
                </span>
              </div>
              <div className={`flex items-center ${expanded ? "justify-between" : "justify-center"}`}>
                <span
                  className={`text-neutral-400 whitespace-nowrap overflow-hidden transition-[max-width,opacity] duration-200 ease-in-out ${expanded ? "opacity-100 max-w-[80px]" : "opacity-0 max-w-0"
                    }`}
                >
                  Ollama
                </span>
                <span className="flex items-center gap-1.5 text-neutral-300">
                  <span className={`h-1.5 w-1.5 rounded-full ${ollamaConnected ? "bg-emerald-500" : "bg-amber-500"}`} />
                  <span
                    className={`whitespace-nowrap overflow-hidden transition-[max-width,opacity] duration-200 ease-in-out ${expanded ? "opacity-100 max-w-[72px]" : "opacity-0 max-w-0"
                      }`}
                  >
                    {ollamaConnected ? "Ready" : "Idle"}
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

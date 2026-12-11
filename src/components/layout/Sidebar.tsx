'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { HOSPITAL_NAV_GROUPS, NAV_CONFIG, NavItem } from '@/config/navigation';
import { AccountType } from '@/types/auth.types';
import {
  ChevronDown,
  ChevronRight,
  LogOut,
  Search,
} from 'lucide-react';
import mhmsLogo from '@/assets/logo-pack/MHMS/PNG/MHMS_app-icon_1024px.png';

interface SidebarProps {
  isCollapsed: boolean;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export default function Sidebar({
  isCollapsed,
  isMobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { account, logout } = useAuthStore();

  const accountType = account?.accountType || AccountType.HOSPITAL;
  const isHospitalAccount = accountType === AccountType.HOSPITAL;

  // Track expanded groups
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    if (isHospitalAccount) {
      HOSPITAL_NAV_GROUPS.forEach((group) => {
        const hasActiveChild = group.items.some((item) => pathname === item.href);
        initial[group.id] = hasActiveChild || group.id === 'command_insight';
      });
    }
    return initial;
  });

  // Auto-expand active group when pathname changes
  useEffect(() => {
    if (isHospitalAccount) {
      HOSPITAL_NAV_GROUPS.forEach((group) => {
        const hasActiveChild = group.items.some((item) => pathname === item.href);
        if (hasActiveChild) {
          setExpandedGroups((prev) => ({ ...prev, [group.id]: true }));
        }
      });
    }
  }, [pathname, isHospitalAccount]);

  const toggleGroup = (groupId: string) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  const handleLogout = () => {
    logout();
    router.push('/auth/login');
  };

  const userModules = account?.modules || [];

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed top-16 inset-x-0 bottom-0 bg-slate-900/40 backdrop-blur-sm z-30 md:hidden transition-opacity"
          onClick={onCloseMobile}
        />
      )}

      {/* Fixed Left Sidebar Container */}
      <aside
        className={`fixed top-16 left-0 bottom-0 z-40 bg-white border-r border-slate-100 flex flex-col justify-between py-3.5 transition-all duration-300 ease-in-out font-sans overflow-hidden ${
          isCollapsed ? 'w-20 px-2' : 'w-64 px-3.5'
        } ${
          isMobileOpen
            ? 'translate-x-0 w-64 px-3.5 shadow-2xl'
            : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Top Header & Search Bar (Only shown when not collapsed) */}
        {!isCollapsed && isHospitalAccount && (
          <div className="shrink-0 pb-3 space-y-3 border-b border-slate-100/80">
            {/* Hospital Name & Badge */}
            <div className="flex items-center gap-2.5 px-1">
              <div className="w-8 h-8 rounded-xl bg-[#1b7b68] text-white flex items-center justify-center shrink-0 shadow-sm overflow-hidden">
                <Image src={mhmsLogo} alt="MHMS" width={32} height={32} className="w-full h-full object-cover" priority />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-black text-slate-900 truncate leading-tight">
                  {account?.name || 'Cambridge Medical Center'}
                </p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-tight mt-0.5">
                  MHMS
                </p>
              </div>
            </div>

            {/* Quick Search Bar */}
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="text"
                readOnly
                onClick={() => {
                  const input = document.querySelector('header input') as HTMLInputElement;
                  if (input) input.focus();
                }}
                placeholder="Search"
                className="w-full bg-slate-50 border border-slate-200/80 rounded-xl py-1.5 pl-8 pr-12 text-xs font-medium text-slate-600 cursor-pointer hover:bg-slate-100/70 transition"
              />
              <span className="absolute right-2 text-[9px] font-bold uppercase tracking-wide bg-slate-200/70 text-slate-500 px-1.5 py-0.5 rounded-md pointer-events-none">
                Ctrl K
              </span>
            </div>
          </div>
        )}

        {/* Main Scrollable Navigation Items */}
        <div className="flex-1 min-h-0 py-2 space-y-1 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden pr-0.5">
          {isHospitalAccount ? (
            /* Hospital 10 Collapsible Section Groups */
            HOSPITAL_NAV_GROUPS.map((group) => {
              const isGroupExpanded = expandedGroups[group.id];
              const visibleItems = group.items.filter((item) => {
                if (!item.moduleKey) return true;
                if (userModules && userModules.length > 0) {
                  return userModules.some(
                    (m) => m.toLowerCase() === item.moduleKey?.toLowerCase()
                  );
                }
                return true;
              });

              if (visibleItems.length === 0) return null;

              return (
                <div key={group.id} className="space-y-0.5 pt-1.5">
                  {/* Group Header (Collapsible Toggle) */}
                  {!isCollapsed ? (
                    <button
                      type="button"
                      onClick={() => toggleGroup(group.id)}
                      className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-[0.14em] text-slate-500 hover:text-[#1b7b68] hover:bg-slate-50 transition"
                    >
                      <span className="truncate">{group.title}</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {visibleItems.length > 0 && (
                          <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.2 rounded-md">
                            {visibleItems.length}
                          </span>
                        )}
                        {isGroupExpanded ? (
                          <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                        )}
                      </div>
                    </button>
                  ) : null}

                  {/* Group Sub-Items */}
                  {(isGroupExpanded || isCollapsed) && (
                    <div className="space-y-0.5 pl-0">
                      {visibleItems.map((item, idx) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;

                        return (
                          <Link
                            key={`${item.href}-${idx}`}
                            href={item.href}
                            onClick={onCloseMobile}
                            title={isCollapsed ? item.label : undefined}
                            className={`flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-xs transition-all duration-200 group ${
                              isActive
                                ? 'bg-[#1b7b68] text-white font-bold shadow-sm shadow-[#1b7b68]/20'
                                : 'text-slate-700 font-semibold hover:text-[#1b7b68] hover:bg-[#e8f5f3]/80'
                            } ${isCollapsed ? 'justify-center px-0 py-2.5' : ''}`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              {Icon && (
                                <Icon
                                  className={`w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                                    isActive
                                      ? 'text-white'
                                      : 'text-slate-400 group-hover:text-[#1b7b68]'
                                  }`}
                                />
                              )}
                              {!isCollapsed && (
                                <span className="truncate tracking-tight">{item.label}</span>
                              )}
                            </div>

                            {/* NEW Orange Badge */}
                            {!isCollapsed && item.isNew && (
                              <span
                                className={`text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md shrink-0 ${
                                  isActive
                                    ? 'bg-white text-[#1b7b68]'
                                    : 'bg-amber-500 text-white shadow-xs'
                                }`}
                              >
                                NEW
                              </span>
                            )}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            /* Flat list for HMO or Patient Portal */
            (NAV_CONFIG[accountType] || []).map((item, idx) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;

              return (
                <Link
                  key={`${item.href}-${idx}`}
                  href={item.href}
                  onClick={onCloseMobile}
                  title={isCollapsed ? item.label : undefined}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 group ${
                    isActive
                      ? 'bg-[#1b7b68] text-white shadow-md shadow-[#1b7b68]/20 font-bold'
                      : 'text-slate-700 hover:text-[#1b7b68] hover:bg-[#e8f5f3]/80'
                  } ${isCollapsed ? 'justify-center px-0' : ''}`}
                >
                  {Icon && (
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-white' : 'text-slate-400 group-hover:text-[#1b7b68]'
                      }`}
                    />
                  )}
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })
          )}
        </div>

        {/* User Card & Logout Section */}
        <div className="shrink-0 pt-2 mt-1 border-t border-slate-100 space-y-2">
          {!isCollapsed ? (
            <>
              {/* Profile Footer Card */}
              <div className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-50 border border-slate-100">
                <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-xs uppercase shrink-0">
                  {account?.name?.substring(0, 2) || 'KA'}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-black text-slate-900 truncate leading-tight">
                    {account?.name || 'Dr. Kemi Ade'}
                  </p>
                  <p className="text-[10px] font-semibold text-slate-400 truncate leading-tight mt-0.5">
                    {account?.role || 'Consultant'}
                  </p>
                </div>
              </div>

              {/* Logout Button */}
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-rose-200/80 text-rose-600 hover:bg-rose-50 text-[11px] font-bold transition active:scale-98"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleLogout}
              title="Sign Out"
              className="w-full flex items-center justify-center py-2 rounded-xl text-rose-600 hover:bg-rose-50 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>
    </>
  );
}

"use client";
import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SIDEBAR } from "../constants/staticData";
import { Menu, X } from "lucide-react";
import { logout } from '@/utils/auth';
import '../../amplifyconfig'; // Adjust pPM ath if needed


export default function Sidebar() {
  const pathname = usePathname();
  const [expandedMenus, setExpandedMenus] = useState<Set<number>>(new Set());
  const [hoveredSubmenu, setHoveredSubmenu] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error('Logout failed', err);
    }
  };

  const toggleSubmenu = (idx: number) => {
    const newExpanded = new Set(expandedMenus);
    if (newExpanded.has(idx)) {
      newExpanded.delete(idx);
    } else {
      newExpanded.add(idx);
    }
    setExpandedMenus(newExpanded);
  };

  return (
    <>
      {/* Mobile Hamburger Button */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-lg hover:bg-gray-100 transition-colors"
        aria-label="Toggle menu"
      >
        {isMobileMenuOpen ? (
          <X className="w-6 h-6 text-gray-700" />
        ) : (
          <Menu className="w-6 h-6 text-gray-700" />
        )}
      </button>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        w-[250px] bg-white flex flex-col p-5 pt-16 lg:pt-5
        fixed lg:relative
        top-0 left-0
        h-screen lg:h-full
        transition-transform duration-300 ease-in-out
        z-40
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
      <nav className="flex-1 overflow-y-auto scrollbar-hide">
        <ul className="space-y-3 text-lightGray">
          {SIDEBAR.map((menu: any, idx) => {
            const isActive =
              pathname === menu.path ||
              pathname.startsWith(`${menu.path}/`);
            const isExpanded = expandedMenus.has(idx);
            
            return (
              <li key={idx}>
                <div>
                  {menu.hasSubmenu ? (
                    <button
                      onClick={() => toggleSubmenu(idx)}
                      className={`w-full flex items-center gap-3 rounded-[15px] px-4 py-3 transition-all duration-300 text-left ${
                        isActive
                          ? "text-white bg-gradient-to-r from-theme-primary to-theme-secondary font-semibold shadow-lg"
                          : "text-gray-600 hover:text-white hover:bg-gradient-to-r hover:from-theme-primary hover:to-theme-secondary hover:shadow-md"
                      }`}
                    >
                      <span className="text-[13px] leading-tight break-words flex-1">{menu.label}</span>
                      <svg
                        className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                  ) : (
                    <Link
                      href={menu.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`flex items-center gap-3 rounded-[15px] px-4 py-3 transition-all duration-300 ${
                        isActive
                          ? "text-white bg-gradient-to-r from-theme-primary to-theme-secondary font-semibold shadow-lg"
                          : "text-gray-600 hover:text-white hover:bg-gradient-to-r hover:from-theme-primary hover:to-theme-secondary hover:shadow-md"
                      }`}
                    >
                      <span className="text-[13px] leading-tight break-words flex-1">{menu.label}</span>
                    </Link>
                  )}
                  
                  {menu.hasSubmenu && isExpanded && (
                    <ul className="ml-6 mt-2 space-y-2">
                      {menu.submenu?.map((submenu: any, subIdx: number) => {
                        const isSubActive = pathname.startsWith(submenu.path);
                        const submenuKey = `${idx}-${subIdx}`;
                        return (
                          <li 
                            key={subIdx}
                            className="relative"
                            onMouseEnter={() => setHoveredSubmenu(submenuKey)}
                            onMouseLeave={() => setHoveredSubmenu(null)}
                          >
                            <Link
                              href={submenu.path}
                              onClick={() => setIsMobileMenuOpen(false)}
                              className={`block px-3 py-2 rounded-[10px] transition-all duration-200 ${
                                isSubActive
                                  ? "text-white bg-gradient-to-r from-theme-primary to-theme-secondary font-semibold"
                                  : "text-gray-600 hover:text-white hover:bg-gradient-to-r hover:from-theme-primary hover:to-theme-secondary"
                              }`}
                            >
                              <span className="text-xs">{submenu.label}</span>
                            </Link>
                            {(hoveredSubmenu === submenuKey || isSubActive) && submenu.subItems && (
                              <ul  
                                className="ml-4 mt-1 space-y-1 bg-white rounded-lg shadow-lg border-2 border-transparent bg-gradient-to-r from-theme-primary to-theme-secondary p-[2px] min-w-[200px] absolute left-full top-0 z-50"
                                onMouseEnter={() => setHoveredSubmenu(submenuKey)}
                                onMouseLeave={() => setHoveredSubmenu(null)}
                              >
                                <div className="bg-white rounded-md p-2">
                                  {submenu.subItems.map((item: any, itemIdx: number) => (
                                    <li key={itemIdx}>
                                      <Link
                                        href={item.path}
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className="block px-3 py-1.5 rounded-[7px] text-xs text-gray-600 hover:bg-gradient-to-r hover:from-theme-primary hover:to-theme-secondary hover:text-white transition-colors"
                                      >
                                        {item.label}
                                      </Link>
                                    </li>
                                  ))}
                                </div>
                              </ul>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer with logout */}
      <div className="mt-6 pt-3 border-t border-gray-200 flex-shrink-0">
        <button
          onClick={() => {
            handleLogout();
            setIsMobileMenuOpen(false);
          }}
          className="w-full flex items-center justify-center gap-3 rounded-[15px] px-4 py-3 text-gray-600 hover:text-white hover:bg-gradient-to-r hover:from-theme-primary hover:to-theme-secondary hover:shadow-md transition-all duration-300"
        >
          <span className="font-medium text-[13px]">Logout</span>
        </button>
      </div>
    </div>
    </>
  );
}

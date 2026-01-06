"use client";

import { useEffect, useState, useRef } from "react";
import { CheckCircle, LogOut, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type User = {
  name: string;
  email: string;
};

const Navbar = () => {
  const [user, setUser] = useState<User | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  // Load user
  async function loadUser() {
    try {
      const res = await fetch("/api/profile");
      const data = await res.json();
      if (data.success) setUser(data.user);
    } catch {
      console.error("Failed to load user");
    }
  }

  // Logout
  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }

    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  useEffect(() => {
    loadUser();
  }, []);

  return (
    <nav className="bg-gradient-to-r from-indigo-600/80 via-purple-600/80 to-pink-600/80 backdrop-blur-xl shadow-2xl sticky top-0 z-50 border-b border-white/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14">
          {/* Logo */}
          <div className="flex items-center">
            <CheckCircle className="h-9 w-9 text-white" />
            <span className="ml-3 text-2xl font-bold text-white">
              TodoMaster
            </span>

            {/* Desktop Links */}
            <div className="hidden md:block ml-12">
              <div className="flex space-x-10">
                <Link
                  href="/todos"
                  className={`text-white font-bold border-b-2 ${
                    pathname === "/todos"
                      ? "border-white"
                      : "border-transparent"
                  }`}
                >
                  Todos
                </Link>
                <Link
                  href="/todos/stat"
                  className={`text-white font-bold border-b-2 ${
                    pathname === "/todos/stat"
                      ? "border-white"
                      : "border-transparent"
                  }`}
                >
                  Stats
                </Link>
              </div>
            </div>
          </div>

          {/* Desktop User */}
          <div className="hidden md:flex items-center" ref={dropdownRef}>
            {user ? (
              <div className="relative">
                {/* Profile Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setDropdownOpen(!dropdownOpen);
                  }}
                  className="flex items-center space-x-4 text-white"
                >
                  <div className="w-11 h-11 rounded-full bg-white/25 flex items-center justify-center font-bold text-xl border-2 border-white/40">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="text-left">
                    <p className="font-semibold">{user.name}</p>
                    <p className="text-sm text-white/70">{user.email}</p>
                  </div>
                </button>

                {/* Dropdown */}
                {dropdownOpen && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute right-0 mt-2 w-44 rounded-2xl bg-white/95 shadow-2xl z-50
               animate-in fade-in zoom-in duration-200"
                  >
                    {/* Profile */}
                    <Link
                      href="/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="w-full px-6 py-4 flex items-center space-x-4 rounded-2xl
                 hover:bg-indigo-50 transition-all duration-300 ease-in-out
                 transform hover:scale-100 hover:translate-x"
                    >
                      <CheckCircle className="h-5 w-5 text-indigo-600" />
                      <span className="font-semibold text-indigo-600">
                        Profile
                      </span>
                    </Link>

                    {/* Divider */}
                    <div className="h-px mx-4 bg-gray-200" />

                    {/* Logout */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleLogout();
                        setDropdownOpen(false);
                      }}
                      className="w-full px-6 py-4 flex items-center space-x-4 rounded-2xl
                 hover:bg-red-50 transition-all duration-300 ease-in-out
                 transform hover:scale-100 hover:translate-x"
                    >
                      <LogOut className="h-5 w-5 text-red-600" />
                      <span className="font-semibold text-red-600">Logout</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <span className="text-white/80">Loading...</span>
            )}
          </div>

          {/* Mobile Toggle */}
          <div className="md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-white p-3"
            >
              {mobileMenuOpen ? (
                <X className="h-7 w-7" />
              ) : (
                <Menu className="h-7 w-7" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-gradient-to-b from-purple-700/90 to-pink-700/90 border-t border-white/20">
          <div className="px-6 pt-6 pb-8 space-y-3">
  <Link
    href="/todos"
    onClick={() => setMobileMenuOpen(false)}
    className={`block px-5 py-4 text-xl font-bold rounded-xl transition-all
      ${
        pathname === "/todos"
          ? "bg-white/20 text-white shadow-inner border-b-2 border-white"
          : "text-white hover:bg-white/10"
      }`}
  >
    Todos
  </Link>

  <Link
    href="/todos/stat"
    onClick={() => setMobileMenuOpen(false)}
    className={`block px-5 py-4 text-xl font-bold rounded-xl transition-all
      ${
        pathname === "/todos/stat"
          ? "bg-white/20 text-white shadow-inner border-b-2 border-white"
          : "text-white hover:bg-white/10"
      }`}
  >
    Stats
  </Link>
</div>


          {user && (
            <div className="px-6 pb-8 border-t border-white/20 pt-6 space-y-4">
              {/* User info */}
              <div className="flex items-center space-x-4">
                <div className="w-14 h-14 rounded-full bg-white/25 flex items-center justify-center text-2xl font-bold border-2 border-white/40">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-white font-bold text-lg">{user.name}</p>
                  <p className="text-white/70 text-sm">{user.email}</p>
                </div>
              </div>

              {/* Profile button */}
              <Link
                href="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-3 bg-indigo-600/80 hover:bg-indigo-600
                 text-white py-4 rounded-2xl font-bold transition-all"
              >
                <CheckCircle className="h-6 w-6" />
                Profile
              </Link>

              {/* Logout button */}
              <button
                onClick={() => {
                  handleLogout();
                  setMobileMenuOpen(false);
                }}
                className="w-full bg-red-700 hover:bg-red-600 text-white py-4 rounded-2xl
                 font-bold flex justify-center items-center gap-3 transition-all"
              >
                <LogOut className="h-6 w-6" />
                Logout
              </button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;

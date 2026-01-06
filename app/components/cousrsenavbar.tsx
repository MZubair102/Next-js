// components/CustomNavbar.tsx
"use client";

import Link from "next/link";
import { PlusCircle, BookOpen, Menu, X } from "lucide-react";
import { useState } from "react";
import { usePathname } from "next/navigation";

export default function CustomNavbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-5 py-3">
      {/* Background effects */}
      {/* <div className="absolute inset-0 -z-10 overflow-hidden shadow-2xl"> */}
        {/* <div className="absolute inset-0 bg-white" /> */}
        {/* <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900" /> */}
        {/* <div className="absolute top-20 left-10 w-96 h-96 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse" />
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-indigo-600 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse delay-1000" /> */}
      {/* </div> */}

      <div className="max-w-7xl mx-auto">
        <div className="bg-white/10 backdrop-blur-xl rounded-full border border-white/20 shadow-2xl px-6 py-3 flex items-center justify-between">
          {/* Logo + Title - Left */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-indigo-200 rounded-full flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-lg">U</span>
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-gray-600">
              University Portal
            </h1>
          </div>

          {/* Desktop Navigation - Centered */}
          <div className="hidden md:flex items-center justify-center flex-1">
            <div className="flex items-center gap-12">
              {/* Add Course */}
              <Link
                href="/courses"
                className={`relative flex items-center gap-2 font-medium transition-colors
    ${
      pathname === "/courses"
        ? "text-red-400"
        : "text-gray-600 hover:text-red-400"
    }`}
              >
                <PlusCircle className="w-5 h-5" />
                <span>Add Course</span>

                {pathname === "/courses" && (
                  <span className="absolute -bottom-3 left-0 w-full h-0.5 bg-red-400 rounded-full shadow-md" />
                )}
              </Link>

              {/* Courses */}
              <Link
                href="/courses/coursepage"
                className={`relative flex items-center gap-2 text- font-medium transition-colors hover:text-red-400 ${
                  pathname === "/courses/coursepage" ||
                  pathname.startsWith("/courses/coursepage/")
                    ? "text-red-400"
                    : "text-gray-600 hover:text-red-400"
                }`}
              >
                <BookOpen className="w-5 h-5" />
                <span>Courses</span>
                {(pathname === "/courses/coursepage" ||
                  pathname.startsWith("/courses/coursepage/")) && (
                  <span className="absolute -bottom-3 left-0 w-full h-0.5 bg-red-400 rounded-full shadow-md" />
                )}
              </Link>
            </div>
          </div>

          {/* Mobile Menu Button - Right */}
          <div className="flex-shrink-0">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-full bg-white/10 hover:bg-white/20 transition"
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5 text-gray-600" />
              ) : (
                <Menu className="w-5 h-5 text-gray-600" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="mt-3 md:hidden">
            <div className="bg-white/10 backdrop-blur-xl  rounded-3xl border border-white/20 shadow-xl p-6 space-y-6">
              <Link
                href="/courses"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`relative flex items-center justify-center gap-4 w-full py-2 text-lg font-medium transition-colors ${
                  pathname === "/courses"
                    ? "text-red-400"
                    : "text-gray-600 hover:text-red-400"
                }`}
              >
                <PlusCircle className="w-6 h-6" />
                Add Course
                {pathname === "/courses" && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-30 h-0.5 bg-red-400 rounded-full shadow-md" />
                )}
              </Link>

              <Link
                href="/courses/coursepage"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`relative flex items-center justify-center gap-4 w-full py-2 text-lg font-medium transition-colors ${
                  pathname === "/courses/coursepage" ||
                  pathname.startsWith("/courses/coursepage/")
                    ? "text-red-400"
                    : "text-gray-600 hover:text-red-400"
                }`}
              >
                <BookOpen className="w-6 h-6" />
                Courses
                {(pathname === "/courses/coursepage" ||
                  pathname.startsWith("/courses/coursepage/")) && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-25 h-0.5 bg-red-400 rounded-full shadow-md" />
                )}
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

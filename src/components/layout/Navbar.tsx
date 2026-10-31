"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth/authContext";
import { LanguageToggle } from "../common/LanguageToggle";
import { ThemeToggle } from "../common/ThemeToggle";
import { NotificationBell } from "../common/NotificationBell";
import {
  Sparkles,
  Compass,
  LayoutDashboard,
  Users,
  FolderLock,
  BotMessageSquare,
  ClipboardList,
  ShieldCheck,
  Menu,
  X,
  UserCheck,
  LogOut,
} from "lucide-react";

export function Navbar() {
  const { t, language } = useI18n();
  const { role, setRole, user, logoutAndClearSession, isGuest, loginAsGuest } = useAuth();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: "/schemes", label: t.nav.schemes, icon: Compass },
    { href: "/dashboard", label: t.nav.dashboard, icon: LayoutDashboard },
    { href: "/household", label: t.nav.household, icon: Users },
    { href: "/documents", label: t.nav.documents, icon: FolderLock },
    { href: "/assistant", label: t.nav.assistant, icon: BotMessageSquare },
    { href: "/applications", label: t.nav.applications, icon: ClipboardList },
    { href: "/admin", label: t.nav.admin, icon: ShieldCheck },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/90 dark:bg-[#0B111E]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 transition-colors">
      {/* Guest Mode Banner */}
      {isGuest && (
        <div className="bg-amber-500/10 border-b border-amber-500/30 text-amber-900 dark:text-amber-200 text-xs py-1.5 px-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="font-bold bg-amber-500 text-white dark:text-slate-900 text-[10px] px-1.5 py-0.5 rounded uppercase">
              {language === "hi" ? "अतिथि सत्र" : "Guest Mode"}
            </span>
            <span className="text-[11px]">
              {language === "hi"
                ? "अस्थायी सत्र — आपका डेटा स्थानीय रूप से सुरक्षित है। स्थायी रूप से सहेजने के लिए पंजीकरण करें।"
                : "Temporary session — Your progress is in browser sandbox. Register to save permanently."}
            </span>
          </div>
          <button
            onClick={() => {
              logoutAndClearSession();
              window.location.href = "/schemes";
            }}
            className="text-amber-700 dark:text-amber-300 font-bold hover:underline text-[11px] ml-2 shrink-0"
          >
            {language === "hi" ? "पंजीकरण करें →" : "Register Now →"}
          </button>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-600 via-teal-600 to-amber-500 flex items-center justify-center text-white shadow-md shadow-sky-500/20 group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5 text-amber-200" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-sky-700 via-teal-600 to-amber-600 dark:from-sky-400 dark:via-teal-400 dark:to-amber-400 bg-clip-text text-transparent">
                  SAHAYAK
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
                  {language === "hi" ? "सहायक" : "GovTech"}
                </span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 hidden sm:block truncate max-w-[240px]">
                {language === "hi" ? "जन-कल्याणकारी योजना सहायक" : "Citizen Scheme Assistant"}
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? "bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300 font-semibold border border-sky-200 dark:border-sky-800/60"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/50"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Toolbar: Role, Language, Theme, Profile */}
          <div className="hidden sm:flex items-center space-x-2">
            {/* Role Switcher Pill */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium">
              <button
                onClick={() => setRole("citizen")}
                className={`px-2 py-1 rounded transition-all ${
                  role === "citizen"
                    ? "bg-white dark:bg-navy-900 text-sky-600 dark:text-sky-400 font-bold shadow-xs"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
                }`}
                title="Citizen View"
              >
                {t.roles.citizen}
              </button>
              <button
                onClick={() => setRole("csc_operator")}
                className={`px-2 py-1 rounded transition-all ${
                  role === "csc_operator"
                    ? "bg-teal-600 text-white font-bold shadow-xs"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
                }`}
                title="CSC Operator View"
              >
                CSC
              </button>
              <button
                onClick={() => setRole("admin")}
                className={`px-2 py-1 rounded transition-all ${
                  role === "admin"
                    ? "bg-purple-600 text-white font-bold shadow-xs"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
                }`}
                title="Administrator View"
              >
                Admin
              </button>
            </div>

            {!isGuest && (
              <button
                onClick={() => loginAsGuest()}
                className="px-2 py-1 text-[11px] font-semibold rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
                title="Continue as Guest"
              >
                {language === "hi" ? "अतिथि सत्र" : "Guest"}
              </button>
            )}

            <NotificationBell />
            <LanguageToggle />
            <ThemeToggle />

            {/* Profile / Logout */}
            <button
              onClick={logoutAndClearSession}
              className="p-1.5 text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              title={t.nav.clearSession}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center space-x-2 lg:hidden">
            <NotificationBell />
            <LanguageToggle />
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white dark:bg-[#0B111E] border-b border-slate-200 dark:border-slate-800 px-4 pt-2 pb-4 space-y-2">
          {/* Role switcher mobile */}
          <div className="flex items-center justify-between p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs mb-3">
            <span className="font-semibold text-slate-500 dark:text-slate-400">{t.roles.switchRole}:</span>
            <div className="flex space-x-1">
              <button
                onClick={() => setRole("citizen")}
                className={`px-2 py-1 rounded ${role === "citizen" ? "bg-sky-600 text-white font-bold" : ""}`}
              >
                Citizen
              </button>
              <button
                onClick={() => setRole("csc_operator")}
                className={`px-2 py-1 rounded ${role === "csc_operator" ? "bg-teal-600 text-white font-bold" : ""}`}
              >
                CSC
              </button>
              <button
                onClick={() => setRole("admin")}
                className={`px-2 py-1 rounded ${role === "admin" ? "bg-purple-600 text-white font-bold" : ""}`}
              >
                Admin
              </button>
            </div>
          </div>

          {navLinks.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium ${
                  isActive
                    ? "bg-sky-50 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300 font-semibold"
                    : "text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                <Icon className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-xs">
            <span className="text-slate-500">
              User: <span className="font-semibold">{user?.name}</span>
            </span>
            <button
              onClick={logoutAndClearSession}
              className="text-rose-600 dark:text-rose-400 font-semibold flex items-center space-x-1"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.nav.clearSession}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

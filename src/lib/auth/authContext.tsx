"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { User, UserRole, CitizenProfile } from "../db/models";

interface AuthContextType {
  user: User | null;
  profile: CitizenProfile | null;
  role: UserRole;
  sharedDeviceMode: boolean;
  setRole: (role: UserRole) => void;
  setSharedDeviceMode: (enabled: boolean) => void;
  switchProfile: (profileId: string) => void;
  logoutAndClearSession: () => void;
  refreshProfile: () => Promise<void>;
}

const defaultDemoUser: User = {
  id: "usr_demo_citizen",
  name: "Ram Sevak Patel",
  identifier: "+91 98765 43210",
  role: "citizen",
  createdAt: "2026-10-01T10:00:00Z",
};

const AuthContext = createContext<AuthContextType>({
  user: defaultDemoUser,
  profile: null,
  role: "citizen",
  sharedDeviceMode: false,
  setRole: () => {},
  setSharedDeviceMode: () => {},
  switchProfile: () => {},
  logoutAndClearSession: () => {},
  refreshProfile: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(defaultDemoUser);
  const [role, setRoleState] = useState<UserRole>("citizen");
  const [profile, setProfile] = useState<CitizenProfile | null>(null);
  const [sharedDeviceMode, setSharedDeviceModeState] = useState<boolean>(false);

  const fetchProfile = async (targetRole: UserRole = role) => {
    try {
      const res = await fetch(`/api/citizen/profile?role=${targetRole}`);
      if (res.ok) {
        const data = await res.json();
        setProfile(data.profile);
        if (data.user) {
          setUser(data.user);
        }
      }
    } catch (e) {
      console.warn("Failed fetching profile from API, using fallback demo state:", e);
    }
  };

  useEffect(() => {
    const savedRole = localStorage.getItem("sahayak_active_role") as UserRole;
    if (savedRole && ["citizen", "csc_operator", "admin"].includes(savedRole)) {
      setRoleState(savedRole);
      fetchProfile(savedRole);
    } else {
      fetchProfile("citizen");
    }

    const savedSharedMode = localStorage.getItem("sahayak_shared_mode");
    if (savedSharedMode === "true") {
      setSharedDeviceModeState(true);
    }
  }, []);

  const setRole = (newRole: UserRole) => {
    setRoleState(newRole);
    localStorage.setItem("sahayak_active_role", newRole);
    if (user) {
      setUser({ ...user, role: newRole });
    }
    fetchProfile(newRole);
  };

  const setSharedDeviceMode = (enabled: boolean) => {
    setSharedDeviceModeState(enabled);
    localStorage.setItem("sahayak_shared_mode", enabled ? "true" : "false");
  };

  const switchProfile = async (profileId: string) => {
    try {
      const res = await fetch(`/api/citizen/profile?profileId=${profileId}`);
      if (res.ok) {
        const data = await res.json();
        setProfile(data.profile);
      }
    } catch (e) {
      console.error("Failed switching profile:", e);
    }
  };

  const logoutAndClearSession = () => {
    // Clear all private localStorage keys and session data
    localStorage.removeItem("sahayak_active_role");
    localStorage.removeItem("sahayak_chat_history");
    localStorage.removeItem("sahayak_draft_application");
    if (sharedDeviceMode) {
      localStorage.removeItem("sahayak_lang");
      localStorage.removeItem("sahayak_theme");
    }
    window.location.href = "/";
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        role,
        sharedDeviceMode,
        setRole,
        setSharedDeviceMode,
        switchProfile,
        logoutAndClearSession,
        refreshProfile: () => fetchProfile(role),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

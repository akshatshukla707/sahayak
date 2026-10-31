"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { User, UserRole, CitizenProfile } from "../db/models";

interface AuthContextType {
  user: User | null;
  profile: CitizenProfile | null;
  role: UserRole;
  sharedDeviceMode: boolean;
  isGuest: boolean;
  setRole: (role: UserRole) => void;
  setSharedDeviceMode: (enabled: boolean) => void;
  switchProfile: (profileId: string) => void;
  logoutAndClearSession: () => void;
  refreshProfile: () => Promise<void>;
  loginAsGuest: () => void;
  loginWithProfile: (user: User, profile: CitizenProfile) => void;
}

const defaultDemoUser: User = {
  id: "usr_demo_citizen",
  name: "Ram Sevak Patel",
  identifier: "+91 98765 43210",
  role: "citizen",
  createdAt: "2026-10-01T10:00:00Z",
};

const guestUser: User = {
  id: "usr_guest",
  name: "Guest User",
  identifier: "guest",
  role: "citizen",
  createdAt: new Date().toISOString(),
};

const AuthContext = createContext<AuthContextType>({
  user: defaultDemoUser,
  profile: null,
  role: "citizen",
  sharedDeviceMode: false,
  isGuest: false,
  setRole: () => {},
  setSharedDeviceMode: () => {},
  switchProfile: () => {},
  logoutAndClearSession: () => {},
  refreshProfile: async () => {},
  loginAsGuest: () => {},
  loginWithProfile: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(guestUser);
  const [role, setRoleState] = useState<UserRole>("citizen");
  const [profile, setProfile] = useState<CitizenProfile | null>(null);
  const [sharedDeviceMode, setSharedDeviceModeState] = useState<boolean>(false);
  const [isGuest, setIsGuest] = useState<boolean>(true);

  const fetchProfile = async (targetRole: UserRole = role, profileId?: string) => {
    try {
      const url = profileId
        ? `/api/citizen/profile?profileId=${profileId}`
        : `/api/citizen/profile?role=${targetRole}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setProfile(data.profile);
        if (data.user) {
          setUser(data.user);
        }
        setIsGuest(false);
      }
    } catch (e) {
      console.warn("Failed fetching profile from API, using fallback demo state:", e);
    }
  };

  useEffect(() => {
    // Check if an explicit registered or persona profile was chosen
    const savedProfileId = localStorage.getItem("sahayak_active_profile");
    const guestSession = localStorage.getItem("sahayak_guest_session");

    if (savedProfileId && savedProfileId !== "guest" && guestSession !== "true") {
      fetchProfile("citizen", savedProfileId);
      return;
    }

    const savedRole = localStorage.getItem("sahayak_active_role") as UserRole;
    if (savedRole && (savedRole === "admin" || savedRole === "csc_operator")) {
      setRoleState(savedRole);
      fetchProfile(savedRole);
      return;
    }

    // Default to clean, un-prefilled Guest mode
    setUser(guestUser);
    setIsGuest(true);
    setProfile(null);
    setRoleState("citizen");

    const savedSharedMode = localStorage.getItem("sahayak_shared_mode");
    if (savedSharedMode === "true") {
      setSharedDeviceModeState(true);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loginAsGuest = () => {
    localStorage.setItem("sahayak_guest_session", "true");
    localStorage.removeItem("sahayak_active_profile");
    setUser(guestUser);
    setIsGuest(true);
    setRoleState("citizen");
    setProfile(null);
  };

  const loginWithProfile = (newUser: User, newProfile: CitizenProfile) => {
    setUser(newUser);
    setProfile(newProfile);
    setIsGuest(false);
    localStorage.removeItem("sahayak_guest_session");
    localStorage.setItem("sahayak_active_profile", newProfile.id);
  };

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
    if (profileId === "guest" || profileId === "GUEST") {
      loginAsGuest();
      return;
    }
    try {
      const res = await fetch(`/api/citizen/profile?profileId=${profileId}`);
      if (res.ok) {
        const data = await res.json();
        setProfile(data.profile);
        if (data.user) {
          setUser(data.user);
        }
        setIsGuest(false);
        localStorage.removeItem("sahayak_guest_session");
        localStorage.setItem("sahayak_active_profile", profileId);
      }
    } catch (e) {
      console.error("Failed switching profile:", e);
    }
  };

  const logoutAndClearSession = () => {
    // Clear all private localStorage keys and session data
    localStorage.removeItem("sahayak_active_role");
    localStorage.removeItem("sahayak_active_profile");
    localStorage.removeItem("sahayak_chat_history");
    localStorage.removeItem("sahayak_draft_application");
    localStorage.removeItem("sahayak_guest_session");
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
        isGuest,
        setRole,
        setSharedDeviceMode,
        switchProfile,
        logoutAndClearSession,
        refreshProfile: () => fetchProfile(role),
        loginAsGuest,
        loginWithProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

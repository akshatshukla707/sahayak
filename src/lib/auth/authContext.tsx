"use client";
import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User, UserRole, CitizenProfile } from '../db/models';

interface AuthContextType {
  user: User | null; profile: CitizenProfile | null; role: UserRole;
  sharedDeviceMode: boolean; isGuest: boolean; authLoading: boolean;
  setRole: (role: UserRole) => void;
  setSharedDeviceMode: (enabled: boolean) => void;
  switchProfile: (profileId: string) => Promise<void>;
  logoutAndClearSession: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  loginAsGuest: () => Promise<void>;
}
const AuthContext=createContext<AuthContextType>({user:null,profile:null,role:'citizen',sharedDeviceMode:false,isGuest:true,authLoading:true,setRole:()=>{},setSharedDeviceMode:()=>{},switchProfile:async()=>{},logoutAndClearSession:async()=>{},refreshProfile:async()=>{},loginAsGuest:async()=>{}});
export function AuthProvider({children}:{children:React.ReactNode}) {
  const [user,setUser]=useState<User|null>(null),[profile,setProfile]=useState<CitizenProfile|null>(null),[role,setRoleState]=useState<UserRole>('citizen');
  const [sharedDeviceMode,setSharedDeviceModeState]=useState(false),[authLoading,setAuthLoading]=useState(true);
  const refreshProfile=async()=>{
    try {
      const r=await fetch('/api/auth/session',{cache:'no-store'});if(!r.ok)throw Error('Session unavailable');
      const session=await r.json();
      setUser(session.user);setRoleState(session.role || 'citizen');
      let active=session.profile || null;
      if(session.user) {
        const saved=localStorage.getItem('sahayak_active_user')===session.user.id?localStorage.getItem('sahayak_active_profile'):null;
        if(saved && saved!==active?.id) {const p=await fetch(`/api/citizen/profile?profileId=${encodeURIComponent(saved)}`);if(p.ok)active=(await p.json()).profile;}
        localStorage.setItem('sahayak_active_user',session.user.id);
        if(active)localStorage.setItem('sahayak_active_profile',active.id);
      } else {localStorage.removeItem('sahayak_active_profile');localStorage.removeItem('sahayak_active_user');}
      setProfile(active);
    } catch {setUser(null);setProfile(null);setRoleState('citizen');}
    finally {setAuthLoading(false);}
  };
  useEffect(()=>{setSharedDeviceModeState(localStorage.getItem('sahayak_shared_mode')==='true');refreshProfile();},[]);
  const setRole=async(next:UserRole)=>{if(next==='citizen'){setRoleState(next);return;}const r=await fetch('/api/auth/session');const s=await r.json();if(s.role===next)setRoleState(next);};
  const setSharedDeviceMode=(enabled:boolean)=>{setSharedDeviceModeState(enabled);localStorage.setItem('sahayak_shared_mode',String(enabled));};
  const clearBrowser=()=>{
    Object.keys(sessionStorage).filter(k=>k.startsWith('sahayak-')).forEach(k=>sessionStorage.removeItem(k));
    ['sahayak_active_role','sahayak_active_user','sahayak_active_profile','sahayak_chat_history','sahayak_draft_application','sahayak_guest_session'].forEach(k=>localStorage.removeItem(k));
    if(sharedDeviceMode){localStorage.removeItem('sahayak_lang');localStorage.removeItem('sahayak_theme');}
    window.speechSynthesis?.cancel();
  };
  const endSession=async()=>{
    try {const r=await fetch('/api/auth/session',{method:'DELETE'});if(!r.ok)throw Error();}
    catch {window.alert('Could not sign out. Please check your connection and retry.');return false;}
    clearBrowser();setUser(null);setProfile(null);setRoleState('citizen');return true;
  };
  const logoutAndClearSession=async()=>{if(await endSession())window.location.href='/';};
  const loginAsGuest=async()=>{await endSession();};
  const switchProfile=async(id:string)=>{
    if(id==='guest'||id==='GUEST'){await loginAsGuest();return;}
    const r=await fetch(`/api/citizen/profile?profileId=${encodeURIComponent(id)}`);
    if(!r.ok)return;
    const d=await r.json();setUser(d.user);setProfile(d.profile);
    localStorage.setItem('sahayak_active_profile',d.profile.id);localStorage.setItem('sahayak_active_user',d.user.id);
  };
  return <AuthContext.Provider value={{user,profile,role,isGuest:!user,authLoading,sharedDeviceMode,setRole,setSharedDeviceMode,switchProfile,logoutAndClearSession,refreshProfile,loginAsGuest}}>{children}</AuthContext.Provider>;
}
export function useAuth(){return useContext(AuthContext);}

"use client";

import React, { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import DashboardContent from "../../components/Dashboard";
import type { AnalysisResponse } from "../../types";
import StarrySkyBackground from "../../components/StarrySkyBackground";

export type TabType = 'command_center' | 'dossiers' | 'arsenal' | 'analytics_hub' | 'global_chat' | 'self_strategy';

export default function DashboardShell() {
  const router = useRouter();
  const [data, setData] = useState<AnalysisResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('command_center');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [companyName, setCompanyName] = useState("Admin User");
  const mainRef = useRef<HTMLElement>(null);

  // Force scroll to top whenever the active tab changes with a slight delay for AnimatePresence
  useEffect(() => {
    if (mainRef.current) {
      setTimeout(() => {
        if (mainRef.current) mainRef.current.scrollTop = 0;
      }, 50);
    }
  }, [activeTab]);

  useEffect(() => {
    const storedData = sessionStorage.getItem("chanakyaAnalysisData");
    if (!storedData) {
      router.push("/");
      return;
    }

    try {
      const parsed = JSON.parse(storedData) as AnalysisResponse;
      setData(parsed);
      
      const storedFormData = sessionStorage.getItem("chanakyaFormData");
      if (storedFormData) {
        try {
          const parsedForm = JSON.parse(storedFormData);
          if (parsedForm.companyName) {
            setCompanyName(parsedForm.companyName);
          }
        } catch (e) {}
      }
    } catch (error) {
      console.error("Failed to parse analysis data:", error);
      router.push("/");
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  if (isLoading || !data) {
    return <div className="min-h-screen bg-black" />; // Minimal fallback, user shouldn't see this for more than 1 frame
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#020202] text-slate-200">
      {/* Nebula Bloom Effect */}
      <div className="absolute top-[20%] left-1/2 -translate-x-1/2 w-[1000px] h-[800px] bg-indigo-900/30 rounded-full blur-[140px] pointer-events-none z-0"></div>
      
      <StarrySkyBackground opacity={1} />
      <div className="relative z-10 flex h-screen w-full">
        {/* Sidebar Layout */}
      <aside className={`${isCollapsed ? 'w-20' : 'w-64'} bg-slate-900/20 backdrop-blur-[2px] border-r border-white/5 hidden lg:flex flex-col transition-all duration-300 relative z-20`}>
        {/* Branding */}
        <div 
          onClick={() => router.push('/')}
          className="p-6 flex items-center justify-center lg:justify-start gap-3 relative cursor-pointer group"
        >
          <img src="/logo 1.png" alt="Chanakya-AI Logo" className="w-8 h-8 object-contain shrink-0 drop-shadow-[0_0_15px_rgba(99,102,241,0.5)]" />
          {!isCollapsed && (
            <span className="font-bold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 whitespace-nowrap overflow-hidden transition-all duration-300">
              Chanakya-AI
            </span>
          )}
          {/* Gradient border bottom */}
          <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-white/10 to-transparent"></div>
        </div>
        
        {/* Navigation */}
        <nav className="flex-1 py-6 space-y-1">
          <button 
            onClick={() => setActiveTab('command_center')}
            className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'px-6'} py-3 font-medium transition-all group ${activeTab === 'command_center' ? 'border-l-2 border-cyan-400 bg-gradient-to-r from-cyan-400/10 to-transparent text-white' : 'border-l-2 border-transparent text-slate-500 hover:text-white'}`}
          >
            <div className={`flex items-center gap-3 transition-transform duration-300 ${!isCollapsed && 'group-hover:translate-x-1'}`}>
              <svg className={`shrink-0 ${isCollapsed ? 'w-6 h-6' : 'w-5 h-5'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
              {!isCollapsed && <span className="whitespace-nowrap">Command Center</span>}
            </div>
          </button>

          <button 
            onClick={() => setActiveTab('dossiers')}
            className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'px-6'} py-3 font-medium transition-all group ${activeTab === 'dossiers' ? 'border-l-2 border-cyan-400 bg-gradient-to-r from-cyan-400/10 to-transparent text-white' : 'border-l-2 border-transparent text-slate-500 hover:text-white'}`}
          >
            <div className={`flex items-center gap-3 transition-transform duration-300 ${!isCollapsed && 'group-hover:translate-x-1'}`}>
              <svg className={`shrink-0 ${isCollapsed ? 'w-6 h-6' : 'w-5 h-5'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
              {!isCollapsed && <span className="whitespace-nowrap">Rival Dossiers</span>}
            </div>
          </button>

          <button 
            onClick={() => setActiveTab('arsenal')}
            className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'px-6'} py-3 font-medium transition-all group ${activeTab === 'arsenal' ? 'border-l-2 border-cyan-400 bg-gradient-to-r from-cyan-400/10 to-transparent text-white' : 'border-l-2 border-transparent text-slate-500 hover:text-white'}`}
          >
            <div className={`flex items-center gap-3 transition-transform duration-300 ${!isCollapsed && 'group-hover:translate-x-1'}`}>
              <svg className={`shrink-0 ${isCollapsed ? 'w-6 h-6' : 'w-5 h-5'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              {!isCollapsed && <span className="whitespace-nowrap">The Arsenal</span>}
            </div>
          </button>

          <div className="pt-4 mt-4 relative">
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            <button 
              onClick={() => setActiveTab('analytics_hub')}
              className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'px-6'} py-3 font-medium transition-all group ${activeTab === 'analytics_hub' ? 'border-l-2 border-cyan-400 bg-gradient-to-r from-cyan-400/10 to-transparent text-white' : 'border-l-2 border-transparent text-slate-500 hover:text-white'}`}
            >
              <div className={`flex items-center gap-3 transition-transform duration-300 ${!isCollapsed && 'group-hover:translate-x-1'}`}>
                <svg className={`shrink-0 ${isCollapsed ? 'w-6 h-6' : 'w-5 h-5'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                {!isCollapsed && <span className="whitespace-nowrap">Analytics Hub</span>}
              </div>
            </button>
            
            <button 
              onClick={() => setActiveTab('global_chat')}
              className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'px-6'} py-3 font-medium transition-all group ${activeTab === 'global_chat' ? 'border-l-2 border-cyan-400 bg-gradient-to-r from-cyan-400/10 to-transparent text-white' : 'border-l-2 border-transparent text-slate-500 hover:text-white'}`}
            >
              <div className={`flex items-center gap-3 transition-transform duration-300 ${!isCollapsed && 'group-hover:translate-x-1'}`}>
                <svg className={`shrink-0 ${isCollapsed ? 'w-6 h-6' : 'w-5 h-5'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                {!isCollapsed && <span className="whitespace-nowrap">Global Chat</span>}
              </div>
            </button>

            <button 
              onClick={() => setActiveTab('self_strategy')}
              className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'px-6'} py-3 font-medium transition-all group ${activeTab === 'self_strategy' ? 'border-l-2 border-cyan-400 bg-gradient-to-r from-cyan-400/10 to-transparent text-white' : 'border-l-2 border-transparent text-slate-500 hover:text-white'}`}
            >
              <div className={`flex items-center gap-3 transition-transform duration-300 ${!isCollapsed && 'group-hover:translate-x-1'}`}>
                <svg className={`shrink-0 ${isCollapsed ? 'w-6 h-6' : 'w-5 h-5'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
                {!isCollapsed && <span className="whitespace-nowrap">Self-Strategy (Ag6)</span>}
              </div>
            </button>
          </div>
        </nav>

        {/* Global Controls / Anchor */}
        <div className="mt-auto p-4 relative">
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-white/10 to-transparent"></div>
          
          <div className={`flex items-center ${isCollapsed ? 'justify-center flex-col gap-4' : 'justify-between'} w-full`}>
            {/* User Profile */}
            <div className={`flex items-center ${!isCollapsed && 'gap-3'} cursor-pointer group hover:bg-white/5 p-2 rounded-lg transition-colors overflow-hidden`}>
              <div className="w-8 h-8 shrink-0 rounded-full bg-slate-800 border border-slate-600 flex items-center justify-center text-xs font-bold text-white shadow-lg group-hover:border-cyan-500 transition-colors">
                {companyName.trim().split(' ').length >= 2 
                  ? (companyName.trim().split(' ')[0][0] + companyName.trim().split(' ')[1][0]).toUpperCase() 
                  : companyName.substring(0, 2).toUpperCase()}
              </div>
              {!isCollapsed && (
                <div className="flex flex-col whitespace-nowrap overflow-hidden pr-2">
                  <span className="text-sm font-bold text-white group-hover:text-cyan-400 transition-colors truncate">{companyName}</span>
                  <span className="text-xs text-slate-500">Project Chanakya</span>
                </div>
              )}
            </div>

            {/* Collapse Toggle */}
            <button 
              onClick={() => setIsCollapsed(!isCollapsed)} 
              className="p-2 text-slate-500 hover:text-white hover:bg-white/5 rounded-lg transition-colors flex items-center justify-center"
              title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            >
              {isCollapsed ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" /></svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" /></svg>
              )}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main ref={mainRef} className="flex-1 flex flex-col h-screen relative z-0 overflow-y-auto">
        <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] via-transparent to-transparent pointer-events-none -z-10"></div>
        
        {/* Dashboard Header */}
        <header className="sticky top-0 z-40 bg-slate-900/20 backdrop-blur-md border-b border-white/5 px-8 py-4 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Intelligence Dashboard</h2>
            <p className="text-xs text-slate-400 mt-0.5">Real-time competitor tracking active</p>
          </div>
          <button 
            onClick={() => router.push('/')}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm font-medium transition-all"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            Back to Landing
          </button>
        </header>

        {/* Dashboard Data Rendering */}
        <div className="p-4 lg:p-8">
          <DashboardContent data={data} activeTab={activeTab} companyName={companyName} />
        </div>
      </main>
      </div>
    </div>
  );
}

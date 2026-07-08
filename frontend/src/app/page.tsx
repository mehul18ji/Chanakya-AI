"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

import Spline from '@splinetool/react-spline';
import StarrySkyBackground from "@/components/StarrySkyBackground";

const INDUSTRIES = [
  "Audio & Wearables",
  "Fintech & Payments",
  "EdTech & Learning",
  "D2C Beauty & Personal Care",
  "SaaS & Enterprise",
  "Other"
];

export default function LandingPage() {
  const router = useRouter();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [hasData, setHasData] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("chanakyaAnalysisData")) {
      setHasData(true);
    }
  }, []);

  const [formData, setFormData] = useState({
    companyName: "",
    companyUrl: "",
    instagram: "",
    linkedin: "",
    industryVertical: "Audio & Wearables",
    valueProposition: ""
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.companyName || !formData.companyUrl || !formData.valueProposition) {
      setErrorMsg("Please fill all required fields.");
      return;
    }

    setIsAnalyzing(true);
    setErrorMsg("");

    // Store form data to be picked up by the loading screen orchestrator
    sessionStorage.setItem("chanakyaFormData", JSON.stringify(formData));
    
    // Redirect to the 3D cinematic loader
    router.push("/loading-screen");
  };

  return (
    <main className="relative min-h-screen bg-[#020202] text-slate-200 overflow-hidden font-sans">
      <StarrySkyBackground opacity={0.4} />
      <div className="bg-grid-pattern relative z-0"></div>
      {/* Nebula Bloom Effect */}
      <div className="absolute top-[20%] left-1/2 -translate-x-1/2 w-[1000px] h-[800px] bg-indigo-900/30 rounded-full blur-[140px] pointer-events-none z-0"></div>

      {/* Sticky Header */}
      <header className="sticky top-0 z-50 w-full bg-slate-900/20 backdrop-blur-[2px] border-b border-white/10 px-6 py-4 flex items-center justify-between">
        <div 
          onClick={() => router.push('/')} 
          className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
        >
          <img src="/logo 1.png" alt="Chanakya-AI Logo" className="w-8 h-8 object-contain drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]" />
          <span className="font-bold text-lg text-white tracking-tight">Chanakya-AI</span>
        </div>
        <div className="flex gap-4">
          {hasData && (
            <button 
              onClick={() => router.push('/dashboard')}
              className="px-5 py-2 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/50 text-sm font-medium hover:bg-blue-500/30 transition-all"
            >
              Go to Dashboard
            </button>
          )}
        </div>
      </header>

      {/* Split Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-12 pb-20 flex flex-col lg:flex-row items-start gap-12">
        {/* Left: Content & Form */}
        <div className="flex-1 space-y-8 z-10">
          <div className="space-y-4">
            <h1 className="text-5xl lg:text-7xl font-bold text-white tracking-tight leading-tight">
              Enterprise <br />
              <span className="bg-gradient-to-r from-gray-200 to-gray-500 bg-clip-text text-transparent">Multi-Rival Intelligence.</span>
            </h1>
            <p className="text-lg text-slate-400 max-w-lg leading-relaxed">
              Analyze your market, track competitor maneuvers, and generate counter-campaigns in real-time.
            </p>
          </div>

          <form onSubmit={handleAnalyze} className="bg-slate-900/20 backdrop-blur-[2px] border border-white/10 p-6 rounded-2xl shadow-2xl max-w-lg space-y-4">
            {errorMsg && <div className="text-red-400 text-sm">{errorMsg}</div>}

            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                name="companyName"
                placeholder="Company Name"
                value={formData.companyName}
                onChange={handleChange}
                className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:border-white/30 transition-colors"
                required
              />
              <input
                type="url"
                name="companyUrl"
                placeholder="Website URL"
                value={formData.companyUrl}
                onChange={handleChange}
                className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:border-white/30 transition-colors"
                required
              />
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                  </svg>
                </div>
                <input
                  type="text"
                  name="instagram"
                  placeholder="Instagram Handle"
                  value={formData.instagram}
                  onChange={handleChange}
                  className="w-full bg-black/50 border border-white/10 rounded-lg pl-10 pr-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:border-white/30 transition-colors"
                  required
                />
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
                    <rect x="2" y="9" width="4" height="12"></rect>
                    <circle cx="4" cy="4" r="2"></circle>
                  </svg>
                </div>
                <input
                  type="text"
                  name="linkedin"
                  placeholder="LinkedIn Profile"
                  value={formData.linkedin}
                  onChange={handleChange}
                  className="w-full bg-black/50 border border-white/10 rounded-lg pl-10 pr-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:border-white/30 transition-colors"
                  required
                />
              </div>
            </div>

            <select
              name="industryVertical"
              value={formData.industryVertical}
              onChange={handleChange}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-white/30 transition-colors appearance-none"
            >
              {INDUSTRIES.map(ind => <option key={ind} value={ind} className="bg-black">{ind}</option>)}
            </select>

            <textarea
              name="valueProposition"
              placeholder="Core Value Proposition..."
              value={formData.valueProposition}
              onChange={handleChange}
              className="w-full h-24 resize-none bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:border-white/30 transition-colors"
              required
            />

            <button
              type="submit"
              disabled={isAnalyzing}
              className="w-full py-3.5 rounded-lg bg-white text-black font-semibold hover:bg-gray-200 transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.15)] disabled:opacity-50"
            >
              {isAnalyzing ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  Initializing Agents...
                </>
              ) : "Execute Matrix Analysis"}
            </button>
          </form>
        </div>

        {/* Right: Spline 3D Viewer with Colored Glows */}
        <div className="flex-1 w-full min-h-[500px] flex items-center justify-center relative z-0">

          {/* Glowing Orbs behind the Spline Cube */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
            <div className="absolute w-72 h-72 bg-blue-500/20 blur-[100px] rounded-full mix-blend-screen translate-x-12 translate-y-12"></div>
            <div className="absolute w-72 h-72 bg-rose-500/20 blur-[100px] rounded-full mix-blend-screen -translate-x-12 -translate-y-12"></div>
            <div className="absolute w-64 h-64 bg-emerald-500/20 blur-[100px] rounded-full mix-blend-screen translate-x-4 -translate-y-4"></div>
          </div>

          <div
            className="relative w-full h-[500px] md:h-[700px] xl:h-[800px] flex items-center justify-center z-10 pointer-events-auto"
            onWheelCapture={(e) => {
              // Prevent scroll events from passing down to the Spline canvas
              e.stopPropagation();
            }}
          >
            <div className="w-full h-full">
              <Spline scene="https://prod.spline.design/VVybLeVUvZDio6N1/scene.splinecode" />
            </div>
          </div>
        </div>
      </section>

      {/* Minimalist Features Grid */}
      <section className="max-w-7xl mx-auto px-6 py-20 border-t border-white/5 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { title: "Competitor Tracking", desc: "Real-time monitoring of pricing, ad copy, and audience engagement metrics." },
            { title: "Strategic Analysis", desc: "Identify white-space opportunities using the Blue Ocean framework." },
            { title: "Automated Campaigns", desc: "Generate counter-campaigns and instantly push them to your marketing stack." }
          ].map((feature, i) => (
            <div key={i} className="bg-slate-900/20 backdrop-blur-[2px] border border-white/10 p-8 rounded-2xl hover:bg-white/10 transition-colors group cursor-default">
              <h3 className="text-xl font-semibold text-white mb-3 group-hover:text-blue-400 transition-colors">{feature.title}</h3>
              <p className="text-slate-400 leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

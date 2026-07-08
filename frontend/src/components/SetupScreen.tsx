"use client";

import React, { useState } from 'react';

export interface SetupData {
  companyName: string;
  companyUrl: string;
  industryVertical: string;
  valueProposition: string;
}

interface SetupScreenProps {
  onAnalyze: (data: SetupData) => void;
}

const INDUSTRIES = [
  "Audio & Wearables",
  "Fintech & Payments",
  "EdTech & Learning",
  "D2C Beauty & Personal Care",
  "SaaS & Enterprise",
  "Other"
];

export default function SetupScreen({ onAnalyze }: SetupScreenProps) {
  const [formData, setFormData] = useState<SetupData>({
    companyName: '',
    companyUrl: '',
    industryVertical: 'Audio & Wearables',
    valueProposition: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.companyName && formData.companyUrl && formData.industryVertical && formData.valueProposition) {
      onAnalyze(formData);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 animate-fade-in-up">
      <div className="max-w-xl w-full bg-slate-900/50 backdrop-blur-md p-8 rounded-2xl border border-slate-700/50 shadow-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
            Project Chanakya
          </h1>
          <p className="text-slate-400 mt-2 text-sm">Enterprise Multi-Rival Intelligence Wizard</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Company Name</label>
              <input
                type="text"
                name="companyName"
                value={formData.companyName}
                onChange={handleChange}
                placeholder="e.g., BoAt Lifestyle"
                className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-slate-200 placeholder-slate-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Company URL</label>
              <input
                type="url"
                name="companyUrl"
                value={formData.companyUrl}
                onChange={handleChange}
                placeholder="https://boat-lifestyle.com"
                className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-slate-200 placeholder-slate-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Industry Vertical</label>
            <select
              name="industryVertical"
              value={formData.industryVertical}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-slate-200"
            >
              {INDUSTRIES.map(ind => (
                <option key={ind} value={ind}>{ind}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Core Value Proposition</label>
            <textarea
              name="valueProposition"
              value={formData.valueProposition}
              onChange={handleChange}
              placeholder="What makes your product unique? (e.g., Premium audio features at affordable Indian pricing)"
              className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-slate-200 placeholder-slate-500 h-28 resize-none"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full py-4 px-6 bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 text-white font-bold rounded-lg shadow-lg shadow-blue-500/20 transform transition-all hover:scale-[1.02] active:scale-[0.98] mt-4"
          >
            Execute Matrix Analysis
          </button>
        </form>
      </div>
    </div>
  );
}

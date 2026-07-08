"use client";

import React, { useState, useEffect } from "react";
import { Zap, Shield, Target, TrendingUp, Layers, Compass, ChevronDown, ChevronUp } from "lucide-react";

interface FrameworkDetail {
  feasibility_score: number;
  core_concept: string;
  execution_steps: string[];
}

interface RemediationTactic {
  target_metric: string;
  tactic: string;
  impact: string;
}

interface SelfStrategyAnalysis {
  standing_scores: { [key: string]: number };
  disruptive_frameworks: { [key: string]: FrameworkDetail };
  remediation_techniques: RemediationTactic[];
}

export default function SelfStrategyTab() {
  const [data, setData] = useState<SelfStrategyAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedFramework, setExpandedFramework] = useState<string | null>(null);

  useEffect(() => {
    const fetchSelfStrategy = async () => {
      try {
        const res = await fetch("http://localhost:8000/api/evaluate/self", {
          method: "POST"
        });
        if (!res.ok) throw new Error("Agent 6 Computation Failed.");
        const json = await res.json();
        setData(json.data);
      } catch (err: any) {
        console.error(err);
        setError(err.message || "Failed to load strategy.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchSelfStrategy();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-10 w-1/3 bg-slate-900/40 rounded-lg mb-8"></div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-slate-900/40 rounded-xl"></div>)}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="h-64 bg-slate-900/40 rounded-xl"></div>
          <div className="h-64 bg-slate-900/40 rounded-xl"></div>
        </div>
        <div className="h-48 bg-slate-900/40 rounded-xl"></div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 bg-rose-900/20 border border-rose-500/30 rounded-xl text-center">
        <h3 className="text-rose-400 font-bold mb-2">System Error</h3>
        <p className="text-slate-300 text-sm">{error}</p>
      </div>
    );
  }

  const { standing_scores, disruptive_frameworks, remediation_techniques } = data;

  const MetricRing = ({ label, score, colorClass, icon: Icon }: any) => {
    const radius = 30;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - ((score / 100) * circumference);

    return (
      <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800 rounded-xl p-4 flex flex-col items-center justify-center relative overflow-hidden group hover:border-slate-700 transition-colors">
        <div className="absolute top-2 left-2 opacity-20 group-hover:opacity-100 transition-opacity">
          <Icon className={colorClass} size={16} />
        </div>
        <div className="relative w-24 h-24 mb-3">
          <svg className="w-full h-full transform -rotate-90">
            <circle cx="48" cy="48" r={radius} stroke="currentColor" strokeWidth="4" fill="transparent" className="text-slate-800" />
            <circle 
              cx="48" cy="48" r={radius} 
              stroke="currentColor" 
              strokeWidth="4" 
              fill="transparent" 
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className={`${colorClass} transition-all duration-1000 ease-out drop-shadow-[0_0_8px_currentColor]`} 
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center flex-col">
            <span className="font-mono text-xl font-bold text-white">{score}</span>
            <span className="font-mono text-[8px] text-slate-500">/100</span>
          </div>
        </div>
        <span className="text-xs font-mono uppercase tracking-wider text-slate-400 text-center">{label}</span>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-700 pb-4">
        <h2 className="text-2xl font-bold text-slate-200 flex items-center">
          <Compass className="mr-2 text-cyan-400" size={28} /> Agent 6: Structural Strategy Architect
        </h2>
        <p className="text-slate-400 mt-2 text-sm font-mono">Self-Brand internal vector analysis & disruption modeling.</p>
      </div>

      {/* Component 1: Operational Vector Rings */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <MetricRing label="Monetization" score={standing_scores.monetization_efficiency || 0} colorClass="text-emerald-400" icon={TrendingUp} />
        <MetricRing label="Retention" score={standing_scores.retention_potential || 0} colorClass="text-blue-400" icon={Target} />
        <MetricRing label="Operational" score={standing_scores.operational_leverage || 0} colorClass="text-purple-400" icon={Zap} />
        <MetricRing label="Defensibility" score={standing_scores.defensibility_moat || 0} colorClass="text-cyan-400" icon={Shield} />
      </div>

      {/* Component 2: Framework Expansion Blocks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {Object.entries(disruptive_frameworks).map(([key, framework]) => {
          const isExpanded = expandedFramework === key;
          const displayKey = key.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase());
          return (
            <div key={key} className="bg-slate-900/40 backdrop-blur-md border border-slate-800 rounded-xl overflow-hidden shadow-2xl flex flex-col">
              <div className="p-6 border-b border-slate-800 flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-bold text-slate-200 flex items-center mb-1">
                    <Layers className="mr-2 text-indigo-400" size={20} /> {displayKey}
                  </h3>
                  <p className="text-sm text-slate-400 font-mono">Feasibility: <span className="text-emerald-400 font-bold">{framework.feasibility_score}%</span></p>
                </div>
                <button onClick={() => setExpandedFramework(isExpanded ? null : key)} className="p-2 bg-slate-800/50 hover:bg-slate-700 rounded transition-colors text-slate-400">
                  {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
              </div>
              
              <div className="p-6 bg-slate-900/20">
                <p className="text-slate-300 text-sm leading-relaxed mb-4">{framework.core_concept}</p>
                
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-slate-800">
                    <h4 className="text-xs font-mono uppercase text-slate-500 mb-3 tracking-wider">Execution Steps</h4>
                    <ul className="space-y-3">
                      {framework.execution_steps.map((step, idx) => (
                        <li key={idx} className="text-sm text-slate-300 flex items-start">
                          <span className="text-indigo-500 mr-2 font-mono">{(idx + 1).toString().padStart(2, '0')}</span>
                          {step}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Component 3: Remediation Checklist Matrix */}
      <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
        <div className="p-5 border-b border-slate-800 bg-slate-900/60">
          <h3 className="text-lg font-bold text-slate-200">Remediation Checklist Matrix</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-800/50 text-xs uppercase font-mono text-slate-500 tracking-wider">
              <tr>
                <th className="px-6 py-4 font-medium">Target Metric</th>
                <th className="px-6 py-4 font-medium">Tactical Deployment</th>
                <th className="px-6 py-4 font-medium">Expected Impact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {remediation_techniques.map((item, idx) => (
                <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-6 py-4 font-bold text-slate-300 whitespace-nowrap">{item.target_metric.replace(/_/g, ' ')}</td>
                  <td className="px-6 py-4 text-slate-400">{item.tactic}</td>
                  <td className="px-6 py-4 font-mono text-emerald-400 whitespace-nowrap">{item.impact}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

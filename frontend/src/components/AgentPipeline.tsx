"use client";

import React, { useEffect, useState } from 'react';

const AGENTS = [
  { id: 1, name: "Competitor Tracking", icon: "🔍" },
  { id: 2, name: "Data Intelligence", icon: "🧠" },
  { id: 3, name: "Strategic Analysis", icon: "📊" },
  { id: 4, name: "Recommendation", icon: "💡" },
  { id: 5, name: "Market Prediction", icon: "🔮" }
];

export default function AgentPipeline() {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    // Simulate progression through the pipeline for visual effect
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev < 5 ? prev + 1 : prev));
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 animate-fade-in-up">
      <div className="max-w-4xl w-full bg-slate-900/50 backdrop-blur-md p-10 rounded-2xl border border-slate-700/50 shadow-2xl">
        <h2 className="text-2xl font-bold text-center mb-12 text-slate-200">
          Matrix Analysis in Progress...
        </h2>

        <div className="relative flex justify-between items-center w-full">
          {/* Connecting Line Background */}
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-700 -z-10 -translate-y-1/2 rounded-full"></div>
          
          {/* Active Connecting Line */}
          <div 
            className="absolute top-1/2 left-0 h-1 bg-blue-500 -z-10 -translate-y-1/2 rounded-full transition-all duration-1000 ease-in-out"
            style={{ width: `${(Math.min(activeStep, 4) / 4) * 100}%` }}
          ></div>

          {AGENTS.map((agent, index) => {
            const isActive = index === activeStep;
            const isCompleted = index < activeStep;
            
            return (
              <div key={agent.id} className="flex flex-col items-center relative z-10">
                <div 
                  className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl transition-all duration-500
                    ${isActive ? 'bg-slate-800 border-2 animate-pipeline-glow text-white' : 
                      isCompleted ? 'bg-blue-600 border-2 border-blue-400 text-white shadow-lg shadow-blue-500/50' : 
                      'bg-slate-800 border-2 border-slate-600 text-slate-500'}`}
                >
                  {agent.icon}
                </div>
                <div className="mt-4 text-center">
                  <p className={`text-sm font-semibold transition-colors duration-300 ${isActive || isCompleted ? 'text-slate-200' : 'text-slate-500'}`}>
                    Agent {agent.id}
                  </p>
                  <p className={`text-xs mt-1 transition-colors duration-300 ${isActive || isCompleted ? 'text-slate-400' : 'text-slate-600'}`}>
                    {agent.name}
                  </p>
                  {isActive && (
                    <p className="text-xs text-blue-400 mt-2 animate-pulse">Processing...</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

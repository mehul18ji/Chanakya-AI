"use client";

import React, { useEffect, useRef } from 'react';
import { TelemetryEvent } from '../types';

interface LiveTerminalProps {
  telemetryLogs: TelemetryEvent[];
}

export default function LiveTerminal({ telemetryLogs }: LiveTerminalProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [telemetryLogs]);

  return (
    <div className="flex flex-col items-center justify-center w-full h-full p-4 animate-fade-in-up">
      <div className="w-full max-w-2xl bg-black/90 p-6 rounded-xl border border-slate-700/80 shadow-2xl font-mono text-sm">
        <div className="flex items-center border-b border-slate-800 pb-3 mb-4">
          <div className="flex space-x-2">
            <div className="w-3 h-3 rounded-full bg-rose-500"></div>
            <div className="w-3 h-3 rounded-full bg-amber-500"></div>
            <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
          </div>
          <div className="ml-4 text-slate-500 text-xs flex-grow">Live-Scrape Console session_id: 0x8F9A2</div>
          <div className="text-xs text-blue-400 animate-pulse border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 rounded">SSE LINK ACTIVE</div>
        </div>
        
        <div 
          ref={containerRef}
          className="space-y-2 h-64 overflow-y-auto pr-2 custom-scrollbar"
        >
          {telemetryLogs.length === 0 && (
            <div className="text-slate-500">Awaiting connection...</div>
          )}
          {telemetryLogs.map((log, i) => {
            let colorClass = "text-emerald-400";
            if (log.tag.startsWith("NODE")) colorClass = "text-amber-400";
            else if (log.tag.startsWith("AGENT")) colorClass = "text-green-400";
            else if (log.tag.includes("SYSTEM") || log.tag.includes("TACTICAL")) colorClass = "text-cyan-400";
            else if (log.tag.includes("FUSION") || log.tag.includes("COMPLETE")) colorClass = "text-fuchsia-400";

            return (
              <div key={i} className={`animate-fade-in-up flex gap-3 ${colorClass}`}>
                <span className="text-slate-500 shrink-0">[{log.timestamp.toFixed(1)}s]</span>
                <span className="font-bold shrink-0">[{log.tag}]</span>
                <span className="text-slate-300">{log.message}</span>
              </div>
            );
          })}
          <div className="text-emerald-400 animate-pulse mt-2">_</div>
        </div>
      </div>
    </div>
  );
}

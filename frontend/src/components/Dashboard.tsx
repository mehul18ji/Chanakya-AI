"use client";

import React, { useState, useEffect, useMemo } from 'react';
import type { AnalysisResponse } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip, ScatterChart, Scatter, ZAxis, XAxis, YAxis, CartesianGrid, Cell, PieChart, Pie, RadialBarChart, RadialBar, Legend, BarChart, Bar, LineChart, Line } from 'recharts';
import { Zap, Compass, Brain, Lightbulb, Globe, Swords, Target, FlaskConical } from 'lucide-react';
import ChatTab from './ChatTab';
import SelfStrategyTab from './SelfStrategyTab';

type TabType = 'command_center' | 'dossiers' | 'arsenal' | 'analytics_hub' | 'global_chat' | 'self_strategy';

interface DashboardProps {
  data: AnalysisResponse;
  activeTab: TabType;
  companyName?: string;
}

export default function Dashboard({ data, activeTab, companyName }: DashboardProps) {
  const [expandedCard, setExpandedCard] = useState<string | null>(null);

  // Deployment simulation state
  const [deployState, setDeployState] = useState<'idle' | 'auth' | 'webhook' | 'done'>('idle');

  const {
    selected_competitors,
    intelligence_data,
    strategy_analysis,
    recommendations,
    predictions,
    corsair_status
  } = data;

  // Prepare radar chart data
  // Radar needs data in format: [{ subject: 'Financial', compA: 8, compB: 5 }, ...]
  const radarData: Array<{ subject: string; [key: string]: string | number }> = [
    { subject: 'Financial' },
    { subject: 'Sentiment' },
    { subject: 'Product' },
    { subject: 'Marketing' }
  ];

  intelligence_data.per_competitor_breakdown.forEach((comp) => {
    radarData[0][comp.competitor_name] = comp.financial;
    radarData[1][comp.competitor_name] = comp.sentiment;
    radarData[2][comp.competitor_name] = comp.product;
    radarData[3][comp.competitor_name] = comp.marketing;
  });

  const neonColors = ['#00FFCC', '#FF007F', '#00FFFF', '#FFEA00', '#B026FF', '#FF3300'];

  const handleDeploy = () => {
    setDeployState('auth');
    setTimeout(() => setDeployState('webhook'), 800);
    setTimeout(() => setDeployState('done'), 1800);
    setTimeout(() => setDeployState('idle'), 5000);
  };

  const renderMarkdown = (text: string) => {
    if (!text) return null;
    return text.split('\n').map((line, idx) => {
      if (line.startsWith('### ')) return <h4 key={idx} className="text-md font-bold text-slate-200 mt-4 mb-2">{line.replace('### ', '')}</h4>;
      if (line.startsWith('## ')) return <h3 key={idx} className="text-lg font-bold text-slate-200 mt-5 mb-2">{line.replace('## ', '')}</h3>;
      if (line.startsWith('# ')) return <h2 key={idx} className="text-xl font-bold text-slate-200 mt-6 mb-3">{line.replace('# ', '')}</h2>;
      if (line.startsWith('- ') || line.startsWith('* ')) {
        const bulletText = line.substring(2);
        return <li key={idx} className="text-slate-300 ml-4 mb-1 list-disc" dangerouslySetInnerHTML={{__html: parseBold(bulletText)}} />;
      }
      if (line.trim() === '') return <br key={idx} />;
      return <p key={idx} className="text-slate-300 mb-2" dangerouslySetInnerHTML={{__html: parseBold(line)}} />;
    });
  };

  const parseBold = (text: string) => {
    return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  };

  // Animated Counter component
  const Counter = ({ from, to, duration = 1 }: { from: number, to: number, duration?: number }) => {
    const [count, setCount] = useState(from);
    useEffect(() => {
      let startTime: number;
      let animationFrame: number;
      const step = (timestamp: number) => {
        if (!startTime) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
        setCount(Math.floor(progress * (to - from) + from));
        if (progress < 1) {
          animationFrame = requestAnimationFrame(step);
        }
      };
      animationFrame = requestAnimationFrame(step);
      return () => cancelAnimationFrame(animationFrame);
    }, [from, to, duration]);
    return <span>{count}</span>;
  };

  // Prepare data for Matrix Graph (Parallel Coordinates)
  const matrixData = useMemo(() => {
    const metrics = ['Product', 'Marketing', 'Financial', 'Sentiment'];
    return metrics.map(metric => {
      const dataPoint: any = { metric };
      intelligence_data.per_competitor_breakdown.forEach(comp => {
        dataPoint[comp.competitor_name] = comp[metric.toLowerCase() as keyof typeof comp];
      });
      return dataPoint;
    });
  }, [intelligence_data]);

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      
      {/* Header & Source Context — hidden on chat/strategy tabs */}
      {activeTab !== 'global_chat' && activeTab !== 'self_strategy' && (
        <>
          <div className="flex flex-col md:flex-row justify-between items-start border-b border-slate-700 pb-6 gap-4">
            <div>
              <h1 className="text-3xl font-bold">
                <span className="text-white">Strategy Matrix vs. </span>
                <span className="text-cyan-400">{selected_competitors.join(", ")}</span>
              </h1>
              <p className="text-slate-400 mt-1">Unified intelligence report targeting the combined market gaps of your dynamic rivals.</p>
            </div>
          </div>

          <div className="bg-slate-900/20 backdrop-blur-[2px] p-4 rounded-xl border border-slate-700/50 shadow-lg">
            <h2 className="text-sm font-bold text-slate-200 flex items-center mb-3">
              <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
              Source Context Extracted
            </h2>
            <div className="space-y-2 text-sm text-slate-300">
              {data.user_company_scraped_summary ? data.user_company_scraped_summary.split('\n').filter(Boolean).map((line, idx) => (
                <p key={idx} className="flex items-start"><span className="text-emerald-500 mr-2 mt-0.5">✓</span> {line.replace(/^[-*]\s*/, '')}</p>
              )) : <p className="italic text-slate-500">No context extracted.</p>}
            </div>
          </div>
        </>
      )}

      {/* Main Tab Content */}
      <AnimatePresence mode="wait">
          {activeTab === 'command_center' && (
            <motion.div 
              key="command_center"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="space-y-8"
            >
            {/* Command Center: Radar & Action Plan */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
              
              {/* Radar Chart */}
              <div className="bg-slate-900/20 backdrop-blur-[2px] p-6 rounded-xl border border-slate-700/50 shadow-lg xl:col-span-1 h-[400px]">
                <h2 className="text-xl font-bold text-slate-200 mb-4 flex items-center">
                  <Compass className="mr-2 text-cyan-400" size={24} /> Threat Matrix Radar
                </h2>
                <div className="w-full h-full pb-8">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                      <PolarGrid stroke="#334155" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                      <PolarRadiusAxis angle={30} domain={[0, 10]} tick={{ fill: '#475569' }} />
                      <Tooltip 
                        content={({ active, payload, label }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="bg-slate-900/95 backdrop-blur-md border border-slate-700 p-4 rounded-lg shadow-2xl min-w-[180px]">
                                <p className="text-white font-bold mb-3 border-b border-slate-700 pb-2">{label}</p>
                                <div className="space-y-2">
                                  {payload.map((entry: any, index: number) => (
                                    <div key={index} className="flex justify-between items-center text-sm">
                                      <span style={{ color: entry.color }} className="font-medium mr-4">{entry.name}</span>
                                      <span className="font-mono font-bold text-white">{entry.value}/10</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          }
                          return null;
                        }}
                        position={{ x: 0, y: 0 }}
                      />
                      {intelligence_data.per_competitor_breakdown.map((comp, idx) => (
                        <Radar 
                          key={comp.competitor_name}
                          name={comp.competitor_name} 
                          dataKey={comp.competitor_name} 
                          stroke={neonColors[idx % neonColors.length]} 
                          strokeWidth={2}
                          fill={neonColors[idx % neonColors.length]} 
                          fillOpacity={0.1} 
                        />
                      ))}
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Action Plan */}
              <div className="bg-slate-900/20 backdrop-blur-[2px] p-6 rounded-xl border border-emerald-500/30 shadow-lg shadow-emerald-900/20 xl:col-span-2">
                <h2 className="text-2xl font-bold text-emerald-400 mb-6 flex items-center">
                  <Zap className="mr-2 text-emerald-400" size={28} /> Your Action Plan
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800 border-t-rose-500/50 p-5 rounded-lg shadow-lg">
                    <h3 className="text-rose-400 font-bold mb-3 uppercase tracking-wider text-sm font-mono">48 Hours (Immediate)</h3>
                    <ul className="space-y-3">
                      {strategy_analysis.action_plan_48_hours.map((action, idx) => (
                        <li key={idx} className="text-slate-200 text-sm flex items-start">
                          <span className="text-rose-500 mr-2">▶</span> {action}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800 border-t-amber-500/50 p-5 rounded-lg shadow-lg">
                    <h3 className="text-amber-400 font-bold mb-3 uppercase tracking-wider text-sm font-mono">7 Days (Campaigns)</h3>
                    <ul className="space-y-3">
                      {strategy_analysis.action_plan_7_days.map((action, idx) => (
                        <li key={idx} className="text-slate-200 text-sm flex items-start">
                          <span className="text-amber-500 mr-2">▶</span> {action}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800 border-t-blue-500/50 p-5 rounded-lg shadow-lg">
                    <h3 className="text-blue-400 font-bold mb-3 uppercase tracking-wider text-sm font-mono">30 Days (Strategic)</h3>
                    <ul className="space-y-3">
                      {strategy_analysis.action_plan_30_days.map((action, idx) => (
                        <li key={idx} className="text-slate-200 text-sm flex items-start">
                          <span className="text-blue-500 mr-2">▶</span> {action}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Combined Vulnerability & Predictions */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
              {/* Vulnerability Matrix */}
              <div className="bg-slate-900/20 backdrop-blur-[2px] p-6 rounded-xl border border-slate-700/50 shadow-lg">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-slate-200 flex items-center">
                      <Brain className="mr-2 text-indigo-400" size={24} /> Combined Vulnerability
                    </h2>
                    <p className="text-xs text-slate-500">Aggregated market metric analysis.</p>
                  </div>
                  <div className={`px-2 py-1 rounded text-xs font-bold animate-pulse ${
                    intelligence_data.market_threat_level === 'CRITICAL' ? 'bg-rose-500/20 text-rose-500 border border-rose-500/50' :
                    intelligence_data.market_threat_level === 'HIGH' ? 'bg-orange-500/20 text-orange-500 border border-orange-500/50' :
                    intelligence_data.market_threat_level === 'MEDIUM' ? 'bg-amber-500/20 text-amber-500 border border-amber-500/50' :
                    'bg-emerald-500/20 text-emerald-500 border border-emerald-500/50'
                  }`}>
                    {intelligence_data.market_threat_level} THREAT
                  </div>
                </div>
                
                <div className="space-y-4">
                  <ScoreBar label="Financial Stability" score={intelligence_data.combined_vulnerability_scores.financial} color="bg-rose-500" />
                  <ScoreBar label="Brand Sentiment" score={intelligence_data.combined_vulnerability_scores.sentiment} color="bg-amber-500" />
                  <ScoreBar label="Product Quality" score={intelligence_data.combined_vulnerability_scores.product} color="bg-blue-500" />
                  <ScoreBar label="Marketing Aggression" score={intelligence_data.combined_vulnerability_scores.marketing} color="bg-emerald-500" />
                </div>
                
                <div className="mt-6 p-4 bg-slate-900/20 backdrop-blur-[2px] rounded-lg border border-slate-700">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Core Market Vulnerability</span>
                  <p className="text-slate-300 mt-1 text-sm font-medium">{intelligence_data.core_vulnerability}</p>
                </div>
              </div>

              {/* Prediction */}
              <div className="bg-gradient-to-br from-indigo-900/20 to-purple-900/20 backdrop-blur-[2px] p-6 rounded-xl border border-indigo-700/30 shadow-lg relative overflow-hidden">
                <h2 className="text-xl font-bold text-slate-200 mb-4 flex items-center">
                  <Target className="mr-2 text-purple-400" size={24} /> Sector Prediction
                </h2>
                <div className="space-y-5 relative z-10">
                  <div>
                    <span className="text-xs font-semibold text-indigo-300 uppercase tracking-wider">Next Major Move</span>
                    <p className="text-white font-medium text-lg mt-1">{predictions.next_major_move}</p>
                  </div>
                  
                  <div className="bg-indigo-950/50 p-3 rounded-lg border border-indigo-800/50">
                    <span className="text-xs font-semibold text-indigo-300 uppercase tracking-wider mb-2 block">Risk Factors</span>
                    <ul className="space-y-1">
                      {predictions.risk_factors.map((risk, idx) => (
                        <li key={idx} className="text-indigo-200 text-xs flex items-start">
                          <span className="mr-2 text-rose-400">⚠️</span> {risk}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {predictions.supporting_data_points && predictions.supporting_data_points.length > 0 && (
                    <div>
                      <span className="text-xs font-semibold text-indigo-300 uppercase tracking-wider">Supporting Data</span>
                      <ul className="mt-1 space-y-1">
                        {predictions.supporting_data_points.map((pt, idx) => (
                          <li key={idx} className="text-indigo-200 text-xs opacity-80">• {pt}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="bg-rose-900/20 p-3 rounded-lg border border-rose-500/30">
                    <span className="text-xs font-semibold text-rose-400 uppercase tracking-wider block mb-1">Recommended Immediate Action</span>
                    <p className="text-rose-100 text-sm font-medium">{predictions.recommended_immediate_action}</p>
                  </div>

                  <div className="flex justify-between items-end border-t border-indigo-800/50 pt-4 mt-4">
                    <div>
                      <span className="text-xs text-indigo-300 block mb-1">Opportunity Window</span>
                      <p className="text-emerald-400 font-bold bg-emerald-900/30 px-2 py-1 rounded text-sm">{predictions.opportunity_window}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-indigo-300">Confidence</span>
                      <p className="text-emerald-400 font-bold text-xl"><Counter from={0} to={predictions.confidence_score} />%</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'dossiers' && (
          <motion.div 
            key="dossiers"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="space-y-8"
          >
            <div className="bg-slate-900/20 backdrop-blur-[2px] p-6 rounded-xl border border-slate-700/50 shadow-lg">
              <h2 className="text-xl font-bold text-slate-200 mb-4 flex items-center">
                <Globe className="mr-2 text-blue-400" size={24} /> Competitive Landscape Briefing
              </h2>
              <div className="bg-slate-900/20 backdrop-blur-[2px] p-5 rounded-lg border border-slate-700 text-sm">
                {renderMarkdown(data.delta_summary)}
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-bold text-slate-200 flex items-center">
                <Target className="mr-2 text-rose-400" size={24} /> Competitor Vulnerability Matrix
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {intelligence_data.per_competitor_breakdown.map((comp, idx) => {
                  const weakness = strategy_analysis.competitor_weaknesses.find(
                    w => w.competitor_name === comp.competitor_name
                  );
                  const isExpanded = expandedCard === comp.competitor_name;

                  return (
                    <motion.div 
                      key={idx} 
                      layout
                      className="bg-slate-900/20 backdrop-blur-[2px] rounded-xl border border-slate-700/50 shadow-lg overflow-hidden flex flex-col"
                    >
                      <div className="p-5 flex-1">
                        <div className="flex justify-between items-center mb-4">
                          <h3 className="text-xl font-bold text-slate-200 truncate">{comp.competitor_name}</h3>
                          <button 
                            onClick={() => setExpandedCard(isExpanded ? null : comp.competitor_name)}
                            className="text-xs text-blue-400 hover:text-blue-300 font-mono"
                          >
                            {isExpanded ? 'Hide Details' : 'Show Details'}
                          </button>
                        </div>
                        
                        <div className="space-y-3 mb-4">
                          <CompactScore label="FIN" score={comp.financial} color="text-rose-500" />
                          <AnimatePresence>
                            {isExpanded && (
                              <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="text-xs text-rose-300/80 mb-2 pl-8 overflow-hidden">{comp.financial_interpretation}</motion.p>
                            )}
                          </AnimatePresence>
                          
                          <CompactScore label="SEN" score={comp.sentiment} color="text-amber-500" />
                          <AnimatePresence>
                            {isExpanded && (
                              <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="text-xs text-amber-300/80 mb-2 pl-8 overflow-hidden">{comp.sentiment_interpretation}</motion.p>
                            )}
                          </AnimatePresence>
                          
                          <CompactScore label="PRD" score={comp.product} color="text-blue-500" />
                          <AnimatePresence>
                            {isExpanded && (
                              <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="text-xs text-blue-300/80 mb-2 pl-8 overflow-hidden">{comp.product_interpretation}</motion.p>
                            )}
                          </AnimatePresence>
                          
                          <CompactScore label="MKT" score={comp.marketing} color="text-emerald-500" />
                          <AnimatePresence>
                            {isExpanded && (
                              <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="text-xs text-emerald-300/80 mb-2 pl-8 overflow-hidden">{comp.marketing_interpretation}</motion.p>
                            )}
                          </AnimatePresence>
                        </div>

                        <AnimatePresence>
                          {isExpanded && comp.key_data_points.length > 0 && (
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mb-4 bg-slate-900/20 backdrop-blur-[2px] p-3 rounded border border-slate-700 overflow-hidden">
                              <h4 className="text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">Key Data Points</h4>
                              <ul className="space-y-1">
                                {comp.key_data_points.map((pt, i) => (
                                  <li key={i} className="text-xs text-slate-300 flex items-start">
                                    <span className="text-slate-500 mr-2">•</span>{pt}
                                  </li>
                                ))}
                              </ul>
                            </motion.div>
                          )}
                        </AnimatePresence>
                        
                        <div className="mt-auto bg-slate-900/20 backdrop-blur-[2px] p-3 rounded border-l-2 border-rose-500 text-xs">
                          <span className="font-bold text-slate-300 block mb-1">Exploitable Flaw:</span>
                          <span className="text-rose-400 block mb-1">{weakness?.exploitable_weakness || "No specific weakness identified."}</span>
                          {weakness?.supporting_evidence && (
                            <span className="text-slate-400 block italic text-[11px] mt-1">"{weakness.supporting_evidence}"</span>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
            
            <div className="bg-slate-900/20 backdrop-blur-[2px] p-6 rounded-xl border border-slate-700/50 shadow-lg">
               <h2 className="text-xl font-bold text-slate-200 mb-6 flex items-center">
                <Swords className="mr-2 text-amber-400" size={24} /> Strategic Battlecard
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="bg-slate-900/20 backdrop-blur-[2px] p-5 rounded-lg border border-slate-700">
                  <h3 className="text-rose-400 font-semibold mb-3 flex items-center">
                    <span className="w-2 h-2 rounded-full bg-rose-500 mr-2"></span> Over-Invested Areas
                  </h3>
                  <ul className="space-y-2">
                    {strategy_analysis.over_invested_areas.map((item, idx) => (
                      <li key={idx} className="text-slate-300 text-sm pl-4 border-l-2 border-rose-500/30">{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-slate-900/20 backdrop-blur-[2px] p-5 rounded-lg border border-slate-700">
                  <h3 className="text-amber-400 font-semibold mb-3 flex items-center">
                    <span className="w-2 h-2 rounded-full bg-amber-500 mr-2"></span> Under-Served Pain Points
                  </h3>
                  <ul className="space-y-2">
                    {strategy_analysis.under_served_pain_points.map((item, idx) => (
                      <li key={idx} className="text-slate-300 text-sm pl-4 border-l-2 border-amber-500/30">{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-blue-900/20 p-5 rounded-lg border border-blue-500/30">
                  <h3 className="text-blue-400 font-bold mb-2">White Space Opportunity</h3>
                  <p className="text-slate-200 text-sm">{strategy_analysis.white_space_opportunity}</p>
                </div>
                <div className="bg-emerald-900/20 p-5 rounded-lg border border-emerald-500/30">
                  <h3 className="text-emerald-400 font-bold mb-2">Recommended Positioning</h3>
                  <p className="text-slate-200 text-sm">{strategy_analysis.recommended_positioning_statement}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'arsenal' && (
          <motion.div 
            key="arsenal"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="space-y-8"
          >
            <div className="bg-slate-900/20 backdrop-blur-[2px] p-6 rounded-xl border border-slate-700/50 shadow-lg">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold flex items-center">
                  <Lightbulb className="mr-2 text-yellow-400" size={28} />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-600">The Arsenal</span>
                </h2>
                <button 
                  onClick={handleDeploy}
                  disabled={deployState !== 'idle'}
                  className={`px-5 py-2.5 rounded-lg font-bold shadow-lg transition-all flex items-center ${
                    deployState === 'idle' ? 'bg-emerald-500 hover:bg-emerald-400 text-black shadow-emerald-500/20' : 
                    deployState === 'done' ? 'bg-slate-900/20 backdrop-blur-[2px] text-emerald-400 border border-emerald-500/50' : 
                    'bg-slate-700 text-slate-300'
                  }`}
                >
                  {deployState === 'idle' && (
                    <>
                      Deploy Campaign 
                      <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                    </>
                  )}
                  {deployState === 'auth' && <span className="animate-pulse">Authenticating...</span>}
                  {deployState === 'webhook' && <span className="animate-pulse">Pushing to Slack...</span>}
                  {deployState === 'done' && <>✓ Deployed</>}
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Column 1: WhatsApp Mockup */}
                <div className="lg:col-span-1 flex justify-center">
                  <div className="w-[300px] h-fit bg-[#EFEAE2] rounded-3xl overflow-hidden shadow-2xl border-4 border-slate-800 flex flex-col">
                    {/* Header */}
                    <div className="bg-[#075E54] p-3 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-900/20 backdrop-blur-[2px]"></div>
                      <div>
                        <h3 className="text-white font-bold text-sm leading-tight">{companyName || "Your Brand"}</h3>
                        <p className="text-green-100 text-[10px]">Business Account ✓</p>
                      </div>
                    </div>
                    {/* Body */}
                    <div className="p-4 bg-[url('https://i.pinimg.com/736x/8c/98/99/8c98994518b575bfd8c949e91d20548b.jpg')] bg-cover min-h-[300px]">
                      <div className="bg-white p-3 rounded-lg rounded-tl-none shadow-sm text-sm text-slate-800 whitespace-pre-wrap relative max-w-[85%] float-left font-sans">
                        {recommendations.whatsapp_broadcast_template}
                        <span className="text-[10px] text-slate-400 float-right mt-2 ml-2">12:00 PM</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Column 2 & 3: Other Assets */}
                <div className="lg:col-span-2 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="text-slate-400 text-xs font-bold mb-3 uppercase tracking-wider">Instagram Reels / YT Shorts</h3>
                      <div className="space-y-2">
                        {recommendations.instagram_reels_hooks.map((hook, idx) => (
                          <div key={idx} className="bg-slate-900/20 backdrop-blur-[2px] p-3 rounded text-slate-200 text-sm border-l-2 border-pink-500">
                            {hook}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="text-slate-400 text-xs font-bold mb-3 uppercase tracking-wider">Meta Ad Copies</h3>
                      <div className="space-y-2">
                        {recommendations.meta_ad_copies.map((copy, idx) => (
                          <div key={idx} className="bg-slate-900/20 backdrop-blur-[2px] p-3 rounded text-slate-200 text-sm border-l-2 border-blue-500 whitespace-pre-wrap">
                            {copy}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-slate-400 text-xs font-bold mb-3 uppercase tracking-wider">Marketplace Listings (Amazon/Flipkart)</h3>
                    <div className="space-y-2">
                      {recommendations.marketplace_listing_copy.map((copy, idx) => (
                        <div key={idx} className="bg-slate-900/20 backdrop-blur-[2px] p-3 rounded text-slate-200 text-sm border-l-2 border-yellow-500">
                          {copy}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="text-slate-400 text-xs font-bold mb-3 uppercase tracking-wider">YouTube Ad Scripts</h3>
                      <div className="space-y-2">
                        {recommendations.youtube_ad_scripts.map((script, idx) => (
                          <div key={idx} className="bg-slate-900/20 backdrop-blur-[2px] p-3 rounded text-slate-200 text-sm border-l-2 border-red-500">
                            {script}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div>
                        <h3 className="text-slate-400 text-xs font-bold mb-3 uppercase tracking-wider">Email Subject Lines</h3>
                        <div className="space-y-2">
                          {recommendations.email_subject_lines.map((subject, idx) => (
                            <div key={idx} className="bg-slate-900/20 backdrop-blur-[2px] p-2 rounded text-slate-200 text-sm border-l-2 border-indigo-400">
                              {subject}
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <h3 className="text-slate-400 text-xs font-bold mb-3 uppercase tracking-wider">Landing Page Headline</h3>
                        <div className="bg-slate-900/20 backdrop-blur-[2px] p-3 rounded text-slate-200 text-lg font-bold border-l-4 border-indigo-600">
                          {recommendations.landing_page_headline}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-8 bg-slate-900/20 backdrop-blur-[2px] p-4 rounded-lg border border-slate-700 flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div>
                      <h3 className="text-slate-400 text-xs font-bold mb-1 uppercase tracking-wider">Core Positioning Angle</h3>
                      <p className="text-slate-200 text-sm">{recommendations.positioning_angle}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'analytics_hub' && (
          <motion.div 
            key="analytics_hub"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="space-y-8"
          >
            <div className="border-b border-slate-700 pb-4 mb-4">
              <h2 className="text-2xl font-bold text-slate-200 flex items-center">
                <FlaskConical className="mr-2 text-indigo-400" size={28} /> Analytics Hub
              </h2>
              <p className="text-slate-400 mt-2">Deep-dive visualizations powered by Chanakya-AI's scraping engine.</p>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
              {/* CHART 1: Parallel Coordinates Plot (Matrix Graph) */}
              <div className="bg-slate-900/20 backdrop-blur-[2px] p-6 rounded-xl border border-slate-700/50 shadow-lg">
                <h3 className="text-xl font-bold text-white mb-2 flex items-center"><Target className="mr-2 text-cyan-400" size={20} /> Competitive Matrix (Parallel Coordinates)</h3>
                <p className="text-slate-400 text-sm mb-6">Tracing strategic profiles across Product, Marketing, Financial, and Sentiment.</p>
                <div className="w-full h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={matrixData} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={true} horizontal={true} />
                      <XAxis dataKey="metric" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={{ stroke: '#334155' }} tickLine={false} />
                      <YAxis domain={[0, 10]} stroke="#64748b" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={{ stroke: '#334155' }} tickLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.5)' }}
                        itemStyle={{ fontWeight: 'bold' }}
                      />
                      <Legend iconType="circle" wrapperStyle={{ paddingTop: '15px', fontSize: '12px', color: '#cbd5e1' }} />
                      {intelligence_data.per_competitor_breakdown.map((comp, index) => (
                        <Line 
                          key={comp.competitor_name}
                          type="monotone" 
                          dataKey={comp.competitor_name} 
                          stroke={neonColors[index % neonColors.length]} 
                          strokeWidth={3}
                          activeDot={{ r: 6, strokeWidth: 0 }}
                          dot={{ r: 4, strokeWidth: 2, fill: '#0f172a' }}
                        />
                      ))}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* CHART 2: Threat Matrix (Heatmap) */}
              <div className="bg-slate-900/20 backdrop-blur-[2px] p-6 rounded-xl border border-slate-700/50 shadow-lg">
                <h3 className="text-xl font-bold text-white mb-2 flex items-center"><Globe className="mr-2 text-rose-400" size={20} /> Threat Matrix Heatmap</h3>
                <p className="text-slate-400 text-sm mb-6">Cross-metric vulnerability scanning across all rivals.</p>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-slate-400 uppercase bg-slate-800/50">
                      <tr>
                        <th className="px-4 py-3 rounded-tl-lg">Metric</th>
                        {intelligence_data.per_competitor_breakdown.map((comp) => (
                          <th key={comp.competitor_name} className="px-4 py-3">{comp.competitor_name}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {['financial', 'sentiment', 'product', 'marketing'].map((metric) => (
                        <tr key={metric} className="border-b border-slate-700/50">
                          <td className="px-4 py-3 font-bold text-slate-300 capitalize">{metric}</td>
                          {intelligence_data.per_competitor_breakdown.map((comp: any) => {
                            const score = comp[metric];
                            let bgColor = 'bg-rose-500/20 text-rose-400 border-rose-500/50';
                            if (score > 4 && score <= 7) bgColor = 'bg-amber-500/20 text-amber-400 border-amber-500/50';
                            if (score > 7) bgColor = 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50';
                            return (
                              <td key={comp.competitor_name} className="px-2 py-2">
                                <div className={`px-2 py-1 rounded border ${bgColor} font-mono text-center shadow-lg transition-all hover:scale-105`}>
                                  {score}/10
                                </div>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* CHART 3: Market Vulnerability (Donut) */}
              <div className="bg-slate-900/20 backdrop-blur-[2px] p-6 rounded-xl border border-slate-700/50 shadow-lg">
                <h3 className="text-xl font-bold text-white mb-2 flex items-center"><Swords className="mr-2 text-amber-400" size={20} /> Overall Market Vulnerability</h3>
                <p className="text-slate-400 text-sm mb-6">Combined macro weakness across the entire market sector.</p>
                <div className="w-full h-[300px] flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Financial', value: intelligence_data.combined_vulnerability_scores.financial },
                          { name: 'Sentiment', value: intelligence_data.combined_vulnerability_scores.sentiment },
                          { name: 'Product', value: intelligence_data.combined_vulnerability_scores.product },
                          { name: 'Marketing', value: intelligence_data.combined_vulnerability_scores.marketing },
                        ]}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                      >
                        {[0,1,2,3].map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={neonColors[index % neonColors.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc', borderRadius: '8px' }} formatter={(value: any) => Number(value).toFixed(1) + '/10'} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* CHART 4: Market Prediction Gauge (Radial Bar) */}
              <div className="bg-slate-900/20 backdrop-blur-[2px] p-6 rounded-xl border border-slate-700/50 shadow-lg">
                <h3 className="text-xl font-bold text-white mb-2 flex items-center"><Brain className="mr-2 text-emerald-400" size={20} /> Prediction Engine Confidence</h3>
                <p className="text-slate-400 text-sm mb-6">AI Confidence Gauge regarding the next major market move.</p>
                <div className="flex items-center h-[300px]">
                  <div className="w-1/2 h-full relative">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadialBarChart 
                        cx="50%" 
                        cy="50%" 
                        innerRadius="70%" 
                        outerRadius="100%" 
                        barSize={15} 
                        data={[{ name: 'Confidence', value: data.predictions.confidence_score, fill: '#10b981' }]}
                        startAngle={180}
                        endAngle={-180}
                      >
                        <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                        <RadialBar background dataKey="value" cornerRadius={10} />
                      </RadialBarChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
                      <span className="text-4xl font-mono font-bold text-emerald-400">{data.predictions.confidence_score}%</span>
                      <span className="text-xs text-slate-400 uppercase tracking-widest mt-1">Confidence</span>
                    </div>
                  </div>
                  <div className="w-1/2 pl-4 border-l border-slate-700/50 space-y-4">
                    <div>
                      <span className="text-xs text-slate-400 uppercase tracking-wider block mb-1">Opportunity Window</span>
                      <span className="text-slate-200 font-medium">{data.predictions.opportunity_window}</span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-400 uppercase tracking-wider block mb-1">Next Major Move</span>
                      <span className="text-slate-200 text-sm line-clamp-4">{data.predictions.next_major_move}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </motion.div>
        )}

        {activeTab === 'global_chat' && (
          <motion.div 
            key="global_chat"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="w-full h-[800px]"
          >
            <ChatTab />
          </motion.div>
        )}

        {activeTab === 'self_strategy' && (
          <motion.div 
            key="self_strategy"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="w-full"
          >
            <SelfStrategyTab />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Corsair Deployment Modal Overlay */}
      <AnimatePresence>
        {deployState !== 'idle' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-slate-900 border border-slate-700 p-8 rounded-2xl shadow-2xl w-full max-w-md"
            >
              <h3 className="text-xl font-bold text-white mb-6">Deploying Arsenal...</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  {deployState === 'auth' ? (
                    <div className="w-5 h-5 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin"></div>
                  ) : (
                    <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs">✓</div>
                  )}
                  <span className={deployState === 'auth' ? 'text-slate-300' : 'text-slate-400'}>Corsair.dev Authentication</span>
                </div>
                
                <div className="flex items-center gap-3">
                  {deployState === 'auth' ? (
                    <div className="w-5 h-5"></div>
                  ) : deployState === 'webhook' ? (
                    <div className="w-5 h-5 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin"></div>
                  ) : (
                    <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs">✓</div>
                  )}
                  <span className={deployState === 'auth' ? 'text-slate-600' : deployState === 'webhook' ? 'text-slate-300' : 'text-slate-400'}>
                    Webhook Handshake → <span className="font-mono">{corsair_status?.channel || '#marketing'}</span>
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  {deployState === 'done' ? (
                    <div className="w-5 h-5 rounded-full bg-emerald-500 text-black flex items-center justify-center text-xs font-bold">✓</div>
                  ) : (
                    <div className="w-5 h-5"></div>
                  )}
                  <span className={deployState === 'done' ? 'text-emerald-400 font-bold' : 'text-slate-600'}>Campaign Assets Pushed</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

// Pure Tailwind Compact Score for grid cards
function CompactScore({ label, score, color }: { label: string, score: number, color: string }) {
  const [count, setCount] = useState(0);
  
  useEffect(() => {
    let start = 0;
    const duration = 1000; // 1 second
    const stepTime = Math.abs(Math.floor(duration / score)) || duration;
    
    const timer = setInterval(() => {
      start += 1;
      setCount(start);
      if (start >= score) clearInterval(timer);
    }, stepTime);
    
    return () => clearInterval(timer);
  }, [score]);

  return (
    <div className="flex justify-between text-xs items-center">
      <span className="text-slate-400 font-mono w-8">{label}</span>
      <div className="flex items-center flex-1 ml-2">
        <span className={`font-bold mr-2 w-4 text-right ${color}`}>{count}</span>
        <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${(score / 10) * 100}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className={`h-full rounded-full bg-current ${color}`} 
          />
        </div>
      </div>
    </div>
  );
}

// Pure Tailwind Bar Visualizer
function ScoreBar({ label, score, color }: { label: string, score: number, color: string }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 1000; // 1 second
    const stepTime = Math.abs(Math.floor(duration / score)) || duration;
    
    const timer = setInterval(() => {
      start += 1;
      setCount(start);
      if (start >= score) clearInterval(timer);
    }, stepTime);
    
    return () => clearInterval(timer);
  }, [score]);

  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-slate-300 font-mono text-xs uppercase tracking-wider">{label}</span>
        <span className="text-slate-400 font-mono">{count}/10</span>
      </div>
      <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${(score / 10) * 100}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className={`h-2 rounded-full ${color}`} 
        />
      </div>
    </div>
  );
}

"use client";

import React, { useState, useRef, useEffect } from "react";
import { Terminal } from "lucide-react";

interface Message {
  role: "user" | "model";
  content: string;
  timestamp: string;
}

export default function ChatTab() {
  const [messages, setMessages] = useState<Message[]>(() => {
    if (typeof window !== "undefined") {
      const saved = sessionStorage.getItem("chat_messages");
      if (saved) return JSON.parse(saved);
    }
    return [];
  });
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("chat_messages", JSON.stringify(messages));
    }
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      role: "user",
      content: inputValue,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInputValue("");
    setIsLoading(true);

    try {
      // Pass the previous history excluding timestamps for the API payload
      const historyPayload = messages.map(msg => ({ role: msg.role, content: msg.content }));
      
      const res = await fetch("http://localhost:8000/api/chat/interactive", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage.content, history: historyPayload })
      });

      if (!res.ok) throw new Error("API Connection Error");
      
      const data = await res.json();
      
      const modelMessage: Message = {
        role: "model",
        content: data.response || "No response received.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      };
      
      setMessages(prev => [...prev, modelMessage]);
    } catch (err) {
      console.error(err);
      const errorMessage: Message = {
        role: "model",
        content: "[SYSTEM ERROR] Communication link severed.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSend();
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  return (
    <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800 rounded-xl flex flex-col h-full shadow-2xl overflow-hidden relative">
      {/* Header */}
      <div className="bg-slate-900/60 border-b border-slate-800 p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="text-cyan-400" size={20} />
          <h2 className="text-lg font-bold text-slate-200">Global Context Chat</h2>
        </div>
        <div className="flex items-center gap-4">
          <span className="font-mono text-xs text-cyan-400 animate-pulse">[CONNECTED VIA DEDICATED CHANNEL KEY_08]</span>
          <button 
            onClick={clearChat}
            className="text-xs font-mono text-slate-500 hover:text-rose-400 transition-colors"
          >
            [CLEAR_STATE]
          </button>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Side: Telemetry Index Log (Decorative/Conceptual) */}
        <div className="hidden md:block w-64 border-r border-slate-800 bg-slate-900/20 p-4 overflow-y-auto">
          <h3 className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-4">Telemetry Index</h3>
          <div className="space-y-3 font-mono text-[10px] text-slate-400">
            <p className="flex justify-between"><span>SYS.UPTIME</span><span className="text-emerald-400">99.9%</span></p>
            <p className="flex justify-between"><span>CTX.SIZE</span><span className="text-cyan-400">1.2MB</span></p>
            <p className="flex justify-between"><span>LATENCY</span><span className="text-emerald-400">42ms</span></p>
            <p className="flex justify-between"><span>THREAT_LVL</span><span className="text-rose-400">HIGH</span></p>
            <div className="h-px bg-slate-800 my-2"></div>
            <p className="text-slate-600">Watching Context Vectors...</p>
            <p className="text-slate-600">Awaiting user query input...</p>
          </div>
        </div>

        {/* Right Side: Chat Stream */}
        <div className="flex-1 flex flex-col relative">
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-center opacity-50">
                <Terminal size={48} className="text-slate-600 mb-4" />
                <p className="text-sm font-mono text-slate-400">Global Context terminal active.</p>
                <p className="text-xs font-mono text-slate-500 mt-2">Ask any question about the current strategic intelligence.</p>
              </div>
            )}
            
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-[10px] text-slate-500">{msg.timestamp}</span>
                  <span className={`text-xs font-bold uppercase tracking-wider ${msg.role === "user" ? "text-blue-400" : "text-emerald-400"}`}>
                    {msg.role === "user" ? "User_Input" : "Chanakya_Core"}
                  </span>
                </div>
                <div className={`max-w-[85%] p-4 rounded-lg text-sm ${msg.role === "user" ? "bg-blue-900/20 border border-blue-500/30 text-slate-200" : "bg-slate-800/40 border border-slate-700 text-slate-300 whitespace-pre-wrap leading-relaxed"}`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex flex-col items-start">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 animate-pulse">Chanakya_Core</span>
                </div>
                <div className="p-4 rounded-lg bg-slate-800/40 border border-slate-700 text-slate-300">
                  <span className="flex gap-1">
                    <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
                    <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
                    <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
                  </span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 border-t border-slate-800 bg-slate-900/60">
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-mono text-cyan-400 select-none">&gt;</span>
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Query global context..."
                disabled={isLoading}
                className="w-full bg-black/50 border border-slate-700 rounded-lg pl-8 pr-12 py-3 text-sm font-mono text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-cyan-500/50 transition-colors"
              />
              <button 
                onClick={handleSend}
                disabled={!inputValue.trim() || isLoading}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 rounded disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

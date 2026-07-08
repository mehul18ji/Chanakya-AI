"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { TelemetryEvent } from "../types";
interface QuantumLoaderProps {
  isComplete: boolean;
  onCancel?: () => void;
  telemetryLogs?: TelemetryEvent[];
}

export default function QuantumLoader({ isComplete, onCancel, telemetryLogs = [] }: QuantumLoaderProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState(1);

  // Derive activeStep from telemetry
  useEffect(() => {
    if (isComplete) {
      setActiveStep(6);
      return;
    }
    const lastLog = telemetryLogs[telemetryLogs.length - 1];
    if (lastLog) {
      if (lastLog.tag.startsWith("NODE") || lastLog.tag === "TACTICAL DETACHMENT" || lastLog.tag === "SYSTEM INGESTION") setActiveStep(1);
      else if (lastLog.tag === "FUSION ENGINE" || lastLog.tag === "AGENT 1") setActiveStep(2);
      else if (lastLog.tag === "AGENT 2") setActiveStep(3);
      else if (lastLog.tag === "AGENT 3") setActiveStep(4);
      else if (lastLog.tag === "AGENT 4") setActiveStep(5);
      else if (lastLog.tag === "AGENT 5" || lastLog.tag === "ACQUISITION COMPLETE") setActiveStep(6);
    }
  }, [telemetryLogs, isComplete]);

  // Three.js Scene Setup
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    // --- Snow White Nebula (Interactive Stars) ---
    const particleCount = 15000;
    const posArray = new Float32Array(particleCount * 3);
    const originalPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 8 + Math.random() * 20;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);
      posArray[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      posArray[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      posArray[i * 3 + 2] = r * Math.cos(phi);
    }
    originalPositions.set(posArray);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const material = new THREE.PointsMaterial({
      size: 0.05,
      color: 0xffffff,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending
    });
    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    // --- 6 Encircling Nodes (Spheres) ---
    const sphereGroup = new THREE.Group();
    const spheres: THREE.Mesh[] = [];
    const sphereCount = 6;
    const orbitRadius = 4.5;

    for (let i = 0; i < sphereCount; i++) {
      const geom = new THREE.IcosahedronGeometry(0.6, 3);
      const mat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0x88ccff, // Default ice-blue
        emissiveIntensity: 0.1,
        wireframe: true,
        transparent: true,
        opacity: 0.8
      });
      const sphere = new THREE.Mesh(geom, mat);
      const angle = (i / sphereCount) * Math.PI * 2;
      sphere.position.set(Math.cos(angle) * orbitRadius, Math.sin(angle) * orbitRadius, 0);
      spheres.push(sphere);
      sphereGroup.add(sphere);
    }
    scene.add(sphereGroup);

    const light = new THREE.PointLight(0xffffff, 2, 50);
    light.position.set(5, 5, 5);
    scene.add(light);
    scene.add(new THREE.AmbientLight(0x404040));

    camera.position.z = 12;

    // --- Interaction & Animation State ---
    const mouse = new THREE.Vector2(-999, -999);
    const raycaster = new THREE.Raycaster();
    let activeNodesCount = 0;
    let lastUpdate = 0;

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', handleMouseMove);

    let animationFrameId: number;

    const animate = (time: number) => {
      animationFrameId = requestAnimationFrame(animate);
      const t = time * 0.001;

      // Rotate core
      sphereGroup.rotation.z = t * 0.12;
      particles.rotation.y = t * 0.02;

      // Use activeStep instead of chain reaction
      if (isComplete) {
        activeNodesCount = 6; // All nodes active when complete
      } else {
        activeNodesCount = activeStep;
      }

      // Raycasting for hover detection
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(spheres);
      const hoveredNode = intersects.length > 0 ? intersects[0].object : null;

      spheres.forEach((s, idx) => {
        const mat = s.material as THREE.MeshStandardMaterial;
        const isActive = idx < activeNodesCount;
        const isHovered = (hoveredNode === s);

        // Completion state forces green emissive
        if (isComplete) {
          mat.emissive.setHex(0x00ffaa); // Neon green
          mat.emissiveIntensity = 5.0 + Math.sin(t * 5 + idx) * 1.5;
          mat.opacity = 1.0;
        } else {
          mat.emissive.setHex(0x88ccff); // Default ice blue
          if (isActive) {
            mat.emissiveIntensity = 4.0 + Math.sin(t * 5 + idx) * 1.2;
            mat.opacity = 1.0;
          } else {
            mat.emissiveIntensity = 0.1;
            mat.opacity = 0.4;
          }
        }

        // Pop-out logic: Scale up on hover
        if (isHovered && !isComplete) {
          s.scale.lerp(new THREE.Vector3(1.8, 1.8, 1.8), 0.15);
          mat.emissiveIntensity += 2.0;
        } else {
          s.scale.lerp(new THREE.Vector3(1.0, 1.0, 1.0), 0.1);
        }
        
        s.rotation.y += 0.03;
      });

      // Star "Scatter" Interaction
      const posAttr = geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        const px = posAttr.array[i3];
        const py = posAttr.array[i3+1];
        
        // Basic world-space interaction
        const dx = px - (mouse.x * 15);
        const dy = py - (mouse.y * 10);
        const dist = Math.sqrt(dx*dx + dy*dy);
        
        if (dist < 4) {
          const force = (4 - dist) * 0.12;
          posAttr.array[i3] += dx * force;
          posAttr.array[i3+1] += dy * force;
        }
        
        // Elastic return
        posAttr.array[i3] += (originalPositions[i3] - posAttr.array[i3]) * 0.04;
        posAttr.array[i3+1] += (originalPositions[i3+1] - posAttr.array[i3+1]) * 0.04;
        posAttr.array[i3+2] += (originalPositions[i3+2] - posAttr.array[i3+2]) * 0.04;
      }
      posAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate(0);

    const handleResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      
      // WebGL garbage collection
      container.removeChild(renderer.domElement);
      geometry.dispose();
      material.dispose();
      spheres.forEach(s => {
        s.geometry.dispose();
        (s.material as THREE.Material).dispose();
      });
      renderer.dispose();
    };
  }, [isComplete, activeStep]);

  const steps = [
    { id: 1, label: "Parallel Extractor", icon: "hub" },
    { id: 2, label: "Context Fusion", icon: "merge_type" },
    { id: 3, label: "Vulnerability Scanner", icon: "dns" },
    { id: 4, label: "Blue Ocean Engine", icon: "router" },
    { id: 5, label: "Tactical Deployer", icon: "cell_tower" },
    { id: 6, label: "Prediction Engine", icon: "sync" },
  ];

  return (
    <div className="text-white h-screen w-screen relative overflow-hidden bg-black font-['Space_Grotesk',sans-serif]">
      {/* 3D Background */}
      <div className="fixed inset-0 z-0">
        <div ref={mountRef} className="absolute inset-0 w-full h-full z-0"></div>
        {/* Fallback/Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-black/40 via-transparent to-blue-900/20 z-10 pointer-events-none"></div>
      </div>
      
      {/* Nav Bar */}
      <header className="fixed top-0 left-0 z-50 w-full bg-slate-900/20 backdrop-blur-[2px] border-b border-white/10 px-6 py-4 flex items-center justify-between">
        <div 
          onClick={onCancel} 
          className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
        >
          <img src="/logo 1.png" alt="Chanakya-AI Logo" className="w-8 h-8 object-contain drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]" />
          <span className="font-bold text-lg text-white tracking-tight">Chanakya-AI</span>
        </div>
      </header>
      
      {/* Main Content Area */}
      <main className="relative z-20 pt-24 px-8 pb-16 h-screen w-full flex flex-col md:flex-row gap-6 box-border">
        {/* Left Panel: AGENT_SYNC */}
        <aside className="w-full md:w-80 flex-shrink-0 flex flex-col gap-4">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-6 flex flex-col h-full rounded-xl shadow-[0_0_15px_rgba(255,255,255,0.1)]">
            <div className="flex items-center gap-4 mb-8">
              <div className={`w-12 h-12 border rounded-full flex items-center justify-center transition-all duration-500 ${isComplete ? 'bg-emerald-500/20 border-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.5)]' : 'bg-white/10 border-blue-400/50 shadow-[0_0_15px_rgba(137,206,255,0.2)]'}`}>
                <svg className={`w-6 h-6 ${isComplete ? 'text-emerald-400' : 'text-blue-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
              </div>
              <div>
                <h2 className="text-xl font-bold tracking-tight">AGENT_SYNC</h2>
                <p className="text-xs text-gray-400 font-mono mt-1">Protocol: V 2.0 (Parallel)</p>
              </div>
            </div>
            
            <div className="flex flex-col gap-2 flex-grow">
              {steps.map((step) => {
                const isActive = activeStep === step.id;
                const isPassed = activeStep > step.id;
                
                let btnStyle = "text-gray-400 border-transparent hover:bg-white/5";
                let iconStyle = "text-gray-400";
                
                if (isComplete) {
                  btnStyle = "bg-emerald-500/10 text-emerald-400 border-emerald-500";
                  iconStyle = "text-emerald-400";
                } else if (isActive) {
                  btnStyle = "bg-white/10 text-blue-400 border-blue-400";
                  iconStyle = "text-blue-400";
                } else if (isPassed) {
                  btnStyle = "text-white border-white/20";
                  iconStyle = "text-white";
                }
                
                return (
                  <div key={step.id} className={`flex items-center gap-3 px-4 py-3 rounded-r border-l-2 w-full text-left transition-all duration-300 ${btnStyle}`}>
                    <span className="flex-grow font-mono text-sm tracking-wider uppercase">{step.label}</span>
                    {isActive && !isComplete && (
                      <span className="font-mono text-[10px] bg-blue-500/20 px-1.5 py-0.5 rounded text-blue-400 animate-pulse">[ACTIVE]</span>
                    )}
                    {isComplete && (
                      <span className="font-mono text-[10px] bg-emerald-500/20 px-1.5 py-0.5 rounded text-emerald-400">[DONE]</span>
                    )}
                  </div>
                );
              })}
            </div>
            
            {onCancel && !isComplete && (
              <button 
                onClick={onCancel}
                className="mt-6 w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/50 hover:border-red-400 rounded transition-all duration-300 font-mono text-sm tracking-wider uppercase"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                Abort Sync
              </button>
            )}
          </div>
        </aside>

        {/* Center Panel: Completion State Message */}
        <div className="flex-grow flex flex-col items-center justify-center pointer-events-none z-30">
          {!isComplete && (
            <div className="w-full max-w-2xl pointer-events-auto">
              {/* LiveTerminal removed to show unobstructed 3D hacker theater */}
            </div>
          )}

          {isComplete && (
            <div className="transition-all duration-700 transform opacity-100 translate-y-0 scale-100">
              <h1 className="text-5xl md:text-6xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-emerald-500 filter drop-shadow-[0_0_20px_rgba(52,211,153,0.8)]">
                INTELLIGENCE ACQUIRED
              </h1>
              <p className="text-center mt-4 text-emerald-400/80 font-mono tracking-widest text-sm animate-pulse">
                INITIALIZING COMMAND CENTER...
              </p>
            </div>
          )}
        </div>
      </main>

    </div>
  );
}

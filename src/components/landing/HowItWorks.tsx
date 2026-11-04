import React, { useState, useMemo } from "react";
import {
  Sliders,
  PlayCircle,
  BarChart3,
  TrendingUp,
  GitCommit,
  History,
  Calculator,
} from "lucide-react";
import { ChartsView } from "../lab/ChartsView";
import { PipelineView } from "../lab/PipelineView";
import { RewindDebugger } from "../lab/RewindDebugger";
import { HandCheckPanel } from "../lab/HandCheckPanel";
import { Simulation, DEFAULT_CONFIG } from "../../engine/simulation";

export const HowItWorks: React.FC = () => {
  // Active bottom analysis tab for live preview
  const [analysisTab, setAnalysisTab] = useState<"charts" | "pipeline" | "debugger" | "handcheck">("charts");

  // Sample simulation for live interactive charts & pipeline preview on landing page
  const landingSim = useMemo(() => {
    const sim = new Simulation(DEFAULT_CONFIG);
    for (let i = 0; i < 28; i++) {
      sim.step();
    }
    return sim;
  }, []);

  const landingMetrics = landingSim.getMetrics();

  const steps = [
    {
      num: "1",
      title: "Configure",
      desc: "Select cache size, block size (16B–256B), associativity, CPU vs DMA transfer mode, and stream quality (480p to 4K).",
      icon: Sliders,
    },
    {
      num: "2",
      title: "Simulate",
      desc: "Watch live 32-bit memory addresses decompose into Tag | Index | Offset and flow across bus conduits into the cache bank.",
      icon: PlayCircle,
    },
    {
      num: "3",
      title: "Read Results",
      desc: "Inspect real-time Hit Ratio, AMAT (cycles), CPI, CPU Utilization Free %, and the live video player buffer stability tube.",
      icon: BarChart3,
    },
    {
      num: "4",
      title: "Analyze Curves",
      desc: "Inspect empirical U-curve trade-offs across block sizes (16B–256B), pipeline stalls, and DMA hardware efficiency.",
      icon: TrendingUp,
    },
  ];

  return (
    <section id="how-it-works" className="py-20 md:py-28 px-4 md:px-8 bg-[#FFFFFF] border-b-2 border-[#171717]">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-4xl mx-auto mb-10">
          <span className="font-mono text-xs uppercase tracking-widest text-[#171717] font-bold px-3 py-1 bg-[#D7FF38] border border-[#171717] rounded inline-block shadow-[2px_2px_0_#171717]">
            Interactive Workflow
          </span>
          <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl text-[#171717] mt-2 tracking-tight whitespace-nowrap">
            Four Steps to Hardware Mastery
          </h2>
          <p className="text-[#525252] mt-1.5 text-xs sm:text-sm max-w-lg mx-auto leading-relaxed">
            From adjusting raw silicon bus parameters to evaluating memory hierarchy and streaming telemetry.
          </p>
        </div>

        {/* 4 Stepper Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {steps.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div
                key={idx}
                className="bg-[#FFFFFF] border-2 border-[#171717] p-6 rounded-lg shadow-[4px_4px_0_#171717] hover:-translate-y-2 hover:shadow-[6px_6px_0_#171717] transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-display text-4xl text-[#D7FF38] drop-shadow-[2px_2px_0_#171717]">
                      {s.num}
                    </span>
                    <div className="w-10 h-10 rounded-md bg-[#F5F5F0] border border-[#171717] flex items-center justify-center">
                      <Icon size={18} className="text-[#171717]" />
                    </div>
                  </div>
                  <h3 className="font-display text-xl text-[#171717] mb-2">{s.title}</h3>
                  <p className="text-xs sm:text-sm text-[#5A6372] leading-relaxed">{s.desc}</p>
                </div>

                <div className="mt-6 pt-3 border-t border-[#171717]/10 flex items-center gap-1.5 font-mono text-[10px] text-[#171717] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#171717]"></span>
                  <span>Step {s.num} of 4</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Interactive Architecture Analysis Suite (Live Analytical Engine - Yellow Backdrop) */}
        <div className="mb-16 p-6 sm:p-8 rounded-2xl bg-[#D7FF38] border-3 border-[#171717] shadow-[8px_8px_0_#171717] space-y-6 text-[#171717]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b-2 border-[#171717]">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-[#D7FF38] font-black px-3 py-1 bg-[#171717] rounded-md inline-block shadow-[2px_2px_0_#2457FF]">
                Live Analytical Engine
              </span>
              <h3 className="font-display text-2xl sm:text-3xl text-[#171717] font-black mt-2 tracking-tight">
                Hardware Performance Analysis & AMAT Curves
              </h3>
            </div>
            <span className="font-mono text-xs font-bold text-[#171717] bg-[#FFFFFF] px-3 py-1.5 rounded-lg border-2 border-[#171717] shadow-[2px_2px_0_#171717]">
              Interactive Simulation Engine
            </span>
          </div>

          {/* Tab Navigation */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setAnalysisTab("charts")}
              className={`px-3.5 py-2 rounded-lg font-mono text-xs font-bold border-2 border-[#171717] flex items-center gap-1.5 transition-all cursor-pointer ${
                analysisTab === "charts"
                  ? "bg-[#171717] text-[#D7FF38] shadow-[3px_3px_0_#2457FF]"
                  : "bg-[#FFFFFF] text-[#171717] hover:bg-[#F5F5F0] shadow-[2px_2px_0_#171717]"
              }`}
            >
              <TrendingUp size={15} />
              <span>U-Shaped AMAT & Performance Charts</span>
            </button>

            <button
              onClick={() => setAnalysisTab("pipeline")}
              className={`px-3.5 py-2 rounded-lg font-mono text-xs font-bold border-2 border-[#171717] flex items-center gap-1.5 transition-all cursor-pointer ${
                analysisTab === "pipeline"
                  ? "bg-[#171717] text-[#D7FF38] shadow-[3px_3px_0_#2457FF]"
                  : "bg-[#FFFFFF] text-[#171717] hover:bg-[#F5F5F0] shadow-[2px_2px_0_#171717]"
              }`}
            >
              <GitCommit size={15} />
              <span>5-Stage Instruction Pipeline</span>
            </button>

            <button
              onClick={() => setAnalysisTab("debugger")}
              className={`px-3.5 py-2 rounded-lg font-mono text-xs font-bold border-2 border-[#171717] flex items-center gap-1.5 transition-all cursor-pointer ${
                analysisTab === "debugger"
                  ? "bg-[#171717] text-[#D7FF38] shadow-[3px_3px_0_#2457FF]"
                  : "bg-[#FFFFFF] text-[#171717] hover:bg-[#F5F5F0] shadow-[2px_2px_0_#171717]"
              }`}
            >
              <History size={15} />
              <span>Rewind Cycle Debugger</span>
            </button>

            <button
              onClick={() => setAnalysisTab("handcheck")}
              className={`px-3.5 py-2 rounded-lg font-mono text-xs font-bold border-2 border-[#171717] flex items-center gap-1.5 transition-all cursor-pointer ${
                analysisTab === "handcheck"
                  ? "bg-[#171717] text-[#D7FF38] shadow-[3px_3px_0_#2457FF]"
                  : "bg-[#FFFFFF] text-[#171717] hover:bg-[#F5F5F0] shadow-[2px_2px_0_#171717]"
              }`}
            >
              <Calculator size={15} />
              <span>Architecture Formula Verifier</span>
            </button>
          </div>

          {/* Tab Contents */}
          <div className="bg-[#FFFFFF] border-2 border-[#171717] rounded-xl shadow-[4px_4px_0_#171717] p-2 overflow-hidden">
            {analysisTab === "charts" && <ChartsView currentConfig={DEFAULT_CONFIG} />}
            {analysisTab === "pipeline" && (
              <PipelineView
                missRatio={landingMetrics.missRatio}
                missPenalty={landingMetrics.missPenalty}
              />
            )}
            {analysisTab === "debugger" && (
              <RewindDebugger
                history={landingSim.history}
                geometry={landingSim.cache.geometry}
              />
            )}
            {analysisTab === "handcheck" && (
              <HandCheckPanel config={DEFAULT_CONFIG} metrics={landingMetrics} />
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

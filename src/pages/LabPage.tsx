import React, { useState, useEffect, useRef } from "react";
import { Simulation, DEFAULT_CONFIG } from "../engine/simulation";
import { SimConfig, SimMetrics, SimStep } from "../engine/types";
import { Controls } from "../components/lab/Controls";
import { Motherboard3D } from "../components/lab/Motherboard3D";
import { RaceMode } from "../components/lab/RaceMode";
import { HandCheckPanel } from "../components/lab/HandCheckPanel";
import { PerformanceImprovementCard } from "../components/lab/PerformanceImprovementCard";
import { AutoAnalyzeTab } from "../components/lab/AutoAnalyzeTab";
import { TestScenariosPanel } from "../components/lab/TestScenariosPanel";
import { Cpu, BarChart3, Layers, Swords } from "lucide-react";

type LabTab = "simulator" | "auto-analyze" | "scenarios" | "race";

export const LabPage: React.FC = () => {
  const [config, setConfig] = useState<SimConfig>(DEFAULT_CONFIG);
  const simRef = useRef<Simulation>(new Simulation(DEFAULT_CONFIG));

  const [activeTab, setActiveTab] = useState<LabTab>("simulator");
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [speed, setSpeed] = useState<number>(1);
  const [activePreset, setActivePreset] = useState<string>("balanced");

  const [metrics, setMetrics] = useState<SimMetrics>(() => simRef.current.getMetrics());
  const [lastStep, setLastStep] = useState<SimStep | undefined>();
  const [recentSteps, setRecentSteps] = useState<SimStep[]>([]);
  const [history, setHistory] = useState<SimStep[]>([]);

  // Simulation Ticker: Calmed down to a steady, explainable pace
  useEffect(() => {
    if (!isRunning || activeTab === "race") return;

    const stepCount = speed >= 2 ? Math.round(2 * (speed / 2)) : 1;
    const intervalTime = Math.max(100, Math.round(500 / speed));

    const interval = setInterval(() => {
      const steps = simRef.current.step(stepCount);
      if (steps.length > 0) {
        const latest = steps[steps.length - 1];
        setLastStep(latest);
        setRecentSteps((prev) => [...prev.slice(-16), ...steps]);
        setHistory([...simRef.current.history]);
      }
      setMetrics({ ...simRef.current.getMetrics() });
    }, intervalTime);

    return () => clearInterval(interval);
  }, [isRunning, speed, activeTab]);

  // Handle configuration changes
  const handleConfigChange = (partial: Partial<SimConfig>) => {
    const updated = { ...config, ...partial };
    setConfig(updated);
    simRef.current.setConfig(partial);
    setMetrics({ ...simRef.current.getMetrics() });
  };

  // Step 1 Cycle
  const handleStep = () => {
    const steps = simRef.current.step(1);
    if (steps.length > 0) {
      setLastStep(steps[0]);
      setRecentSteps((prev) => [...prev.slice(-20), ...steps]);
      setHistory([...simRef.current.history]);
    }
    setMetrics({ ...simRef.current.getMetrics() });
  };

  // Reset Simulation
  const handleReset = () => {
    simRef.current.reset();
    setMetrics({ ...simRef.current.getMetrics() });
    setRecentSteps([]);
    setLastStep(undefined);
    setHistory([]);
  };

  // Preset Selection
  const handleSelectPreset = (presetName: string) => {
    setActivePreset(presetName);
    if (presetName === "balanced") {
      handleConfigChange({
        quality: "1080p",
        cacheSizeKB: 16,
        blockSizeB: 64,
        transferMode: "DMA",
        accessPattern: "sequential",
      });
    } else if (presetName === "phone") {
      handleConfigChange({
        quality: "480p",
        cacheSizeKB: 8,
        blockSizeB: 32,
        transferMode: "DMA",
        accessPattern: "sequential",
      });
    } else if (presetName === "weak_4k") {
      handleConfigChange({
        quality: "4K",
        cacheSizeKB: 4,
        blockSizeB: 16,
        transferMode: "CPU",
        accessPattern: "sequential",
      });
    } else if (presetName === "scrubbing") {
      handleConfigChange({
        quality: "1080p",
        cacheSizeKB: 16,
        blockSizeB: 128,
        transferMode: "DMA",
        accessPattern: "seeking",
        seekFrequency: 0.5,
      });
    }
  };

  const tabs = [
    {
      id: "simulator" as LabTab,
      label: "3D Architecture Lab",
      icon: Cpu,
      badge: "LIVE SIMULATOR",
    },
    {
      id: "auto-analyze" as LabTab,
      label: "Auto-Analyze (Sweep)",
      icon: BarChart3,
      badge: "EFFECT DETERMINATION",
    },
    {
      id: "scenarios" as LabTab,
      label: "Test Scenarios",
      icon: Layers,
      badge: "3 WORKLOADS RUN",
    },
    {
      id: "race" as LabTab,
      label: "Dual Race Mode",
      icon: Swords,
      badge: "CPU vs DMA",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5F5F0] flex flex-col">
      <div className="max-w-7xl mx-auto w-full px-4 md:px-8 py-6 space-y-6 flex-1">
        {/* Navigation Tabs Bar */}
        <div className="border-2 border-[#171717] bg-[#FFFFFF] rounded-xl p-1.5 shadow-[3px_3px_0_#171717]">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-1.5 font-mono text-xs">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`p-2.5 rounded-lg border-2 font-bold transition-all flex flex-col sm:flex-row items-center justify-center gap-2 cursor-pointer ${
                    isActive
                      ? "bg-[#171717] text-[#D7FF38] border-[#171717] shadow-[2px_2px_0_#2457FF]"
                      : "bg-[#FFFFFF] text-[#171717] border-transparent hover:bg-[#F5F5F0] hover:border-[#171717]/30"
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <Icon size={15} />
                    <span>{tab.label}</span>
                  </div>
                  <span
                    className={`text-[9px] px-1.5 py-0.2 rounded font-mono hidden md:inline-block ${
                      isActive
                        ? "bg-[#D7FF38] text-[#171717]"
                        : "bg-[#F5F5F0] text-[#5A6372] border border-[#171717]/20"
                    }`}
                  >
                    {tab.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab 1: 3D Architecture Lab (Simulator + Hand Check Formula + Defensible Improvements) */}
        {activeTab === "simulator" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Left Column: Controls (4 cols) */}
              <div className="lg:col-span-4 h-full">
                <Controls
                  config={config}
                  onChangeConfig={handleConfigChange}
                  onResetDefaults={() => handleConfigChange(DEFAULT_CONFIG)}
                  isRunning={isRunning}
                  onTogglePlay={() => setIsRunning(!isRunning)}
                  onStep={handleStep}
                  onReset={handleReset}
                  speed={speed}
                  onChangeSpeed={setSpeed}
                  activePreset={activePreset}
                  onSelectPreset={handleSelectPreset}
                  isRaceMode={false}
                  onToggleRaceMode={() => setActiveTab("race")}
                />
              </div>

              {/* Right Column: 3D Motherboard Simulator (8 cols) */}
              <div className="lg:col-span-8 h-full">
                <Motherboard3D
                  transferMode={config.transferMode}
                  isBuffering={metrics.isBuffering}
                  cpuUtilizationFree={metrics.cpuUtilizationFree}
                  hitRatio={metrics.hitRatio}
                  currentAddressHex={lastStep?.hexAddress}
                  lastStep={lastStep}
                  blockSizeB={config.blockSizeB}
                  cacheSizeKB={config.cacheSizeKB}
                />
              </div>
            </div>

            {/* Hand Check / Show Working Formula Walkthrough Panel */}
            <HandCheckPanel config={config} metrics={metrics} />

            {/* Defensible Architectural Improvements Card */}
            <PerformanceImprovementCard />
          </div>
        )}

        {/* Tab 2: Auto-Analyze Parameter Sweep (One Button, One Result Card) */}
        {activeTab === "auto-analyze" && (
          <AutoAnalyzeTab
            currentConfig={config}
            onApplyConfig={handleConfigChange}
            onNavigateToSimulator={() => setActiveTab("simulator")}
          />
        )}

        {/* Tab 3: Test Scenarios (3 Named Workloads with Before / After Comparison Table) */}
        {activeTab === "scenarios" && (
          <TestScenariosPanel
            onApplyPreset={handleConfigChange}
            onNavigateToSimulator={() => setActiveTab("simulator")}
          />
        )}

        {/* Tab 4: Dual Architecture Race Mode */}
        {activeTab === "race" && (
          <RaceMode
            baseConfig={config}
            onExit={() => setActiveTab("simulator")}
          />
        )}
      </div>
    </div>
  );
};

import React, { useState, useEffect } from "react";
import { SimConfig, SweepResult, AnalysisSummary } from "../../engine/types";
import { SweepEngine } from "../../engine/sweep";
import { Play, CheckCircle2, Sliders, ArrowUpRight, BarChart3, ShieldCheck } from "lucide-react";

interface AutoAnalyzeTabProps {
  currentConfig: SimConfig;
  onApplyConfig: (partial: Partial<SimConfig>) => void;
  onNavigateToSimulator?: () => void;
}

export const AutoAnalyzeTab: React.FC<AutoAnalyzeTabProps> = ({
  currentConfig,
  onApplyConfig,
  onNavigateToSimulator,
}) => {
  const [isSweeping, setIsSweeping] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(100);
  const [results, setResults] = useState<SweepResult[]>(() => {
    // Run initial baseline sweep so results are instantly viewable
    return SweepEngine.runSweep(currentConfig, 1500);
  });
  const [analysis, setAnalysis] = useState<AnalysisSummary>(() => {
    const initialResults = SweepEngine.runSweep(currentConfig, 1500);
    return SweepEngine.analyze(initialResults, currentConfig.quality);
  });

  const handleRunSweep = () => {
    setIsSweeping(true);
    setProgress(0);

    // Give UI a moment to show progress
    setTimeout(() => {
      const sweepResults = SweepEngine.runSweep(currentConfig, 2000, (pct) => {
        setProgress(pct);
      });
      const summary = SweepEngine.analyze(sweepResults, currentConfig.quality);
      setResults(sweepResults);
      setAnalysis(summary);
      setIsSweeping(false);
      setProgress(100);
    }, 150);
  };

  const bestResult = results.find(
    (r) =>
      r.blockSizeB === analysis.bestConfig.blockSizeB &&
      r.transferMode === analysis.bestConfig.transferMode
  ) || results[0];

  return (
    <div className="space-y-6">
      {/* Top Banner with One Single Action Button */}
      <div className="card-tactile p-6 bg-[#FFFFFF] border-2 border-[#171717]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <BarChart3 size={20} className="text-[#171717]" />
              <h2 className="font-display text-xl font-bold text-[#171717]">
                Auto-Analyze: Parameter Sweep & Effect Determination
              </h2>
            </div>
            <p className="text-xs font-mono text-[#5A6372]">
              Formal Problem Statement: Determine the quantitative effect of cache block sizes (16B - 256B) and transfer modes (CPU vs DMA) on memory latency and decoding throughput.
            </p>
          </div>

          {/* The Single Run Button */}
          <button
            onClick={handleRunSweep}
            disabled={isSweeping}
            className="btn-primary text-xs font-mono font-bold py-3 px-6 shadow-[3px_3px_0_#171717] hover:shadow-[5px_5px_0_#171717] active:translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer self-start md:self-auto min-w-[240px]"
          >
            <Play size={14} className={isSweeping ? "animate-spin" : "fill-current"} />
            <span>
              {isSweeping
                ? `SWEEPING ARCHITECTURES (${progress}%)...`
                : "RUN PARAMETER SWEEP"}
            </span>
          </button>
        </div>

        {/* Progress indicator */}
        {isSweeping && (
          <div className="mt-4 space-y-1">
            <div className="flex justify-between text-[10px] font-mono font-bold text-[#5A6372]">
              <span>Simulating 10 Architectural Combinations (PRNG fair seed)...</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full bg-[#E5E5E0] h-2 rounded-full overflow-hidden border border-[#171717]">
              <div
                className="bg-[#2457FF] h-full transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* The Single Result Card Answering Sir's Exact Question */}
      <div className="card-tactile p-6 bg-[#FFFFFF] border-2 border-[#171717] space-y-6">
        {/* Result Header & Winner Announcement */}
        <div className="border-b-2 border-[#171717]/10 pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#5A6372] block">
                Evaluation Result & Optimal Configuration
              </span>
              <div className="flex items-center gap-3">
                <h3 className="font-display text-2xl font-black text-[#171717]">
                  WINNER: {analysis.bestConfig.blockSizeB}B Block Size + {analysis.bestConfig.transferMode} Transfer Mode
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  onApplyConfig({
                    blockSizeB: analysis.bestConfig.blockSizeB,
                    transferMode: analysis.bestConfig.transferMode,
                  });
                  if (onNavigateToSimulator) onNavigateToSimulator();
                }}
                className="px-3.5 py-1.5 bg-[#D7FF38] text-[#171717] font-mono text-xs font-bold rounded border-2 border-[#171717] shadow-[2px_2px_0_#171717] hover:bg-[#C5F024] cursor-pointer flex items-center gap-1.5"
              >
                <span>Apply to Simulator</span>
                <ArrowUpRight size={13} />
              </button>
            </div>
          </div>

          {/* The Clear Explanatory Sentence Requested */}
          <div className="mt-4 p-4 bg-[#F5F5F0] border-2 border-[#171717] rounded-lg">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#5A6372] block mb-1">
              Architectural Explanation (Why This Configuration Wins)
            </span>
            <p className="font-mono text-sm font-bold text-[#171717] leading-relaxed">
              {analysis.bestConfig.blockSizeB}B blocks with {analysis.bestConfig.transferMode} mode provide the lowest global AMAT ({bestResult?.amat.toFixed(2)} cycles) with a {bestResult?.hitRatio.toFixed(1)}% hit ratio while leaving {bestResult?.cpuUtilizationFree.toFixed(1)}% of CPU capacity completely free for video decoding, resolving the spatial locality vs. bus latency trade-off.
            </p>
          </div>
        </div>

        {/* Detailed Effect Determination Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
          <div className="p-4 bg-[#FFFFFF] border-2 border-[#171717] rounded-lg space-y-2">
            <span className="text-[10px] font-bold uppercase text-[#5A6372] block">
              1. Effect of Block Size (U-Shaped AMAT Curve)
            </span>
            <p className="text-[12px] text-[#171717] leading-relaxed">
              At 16B and 32B, the block is too small to capture consecutive H.264 macroblock streams, leading to excessive compulsory misses. At 64B, spatial prefetching amortizes the bus startup latency across sequential frames. Beyond 64B (128B and 256B), the bus transfer penalty ((BlockSize / BusWidth) × Cycles) spikes to 64-128 cycles, causing overall AMAT to rise despite higher hit rates.
            </p>
          </div>

          <div className="p-4 bg-[#FFFFFF] border-2 border-[#171717] rounded-lg space-y-2">
            <span className="text-[10px] font-bold uppercase text-[#5A6372] block">
              2. Effect of Transfer Mode (CPU vs DMA)
            </span>
            <p className="text-[12px] text-[#171717] leading-relaxed">
              In CPU-driven mode, the processor executes tight programmed I/O load/store instructions for each word, consuming over 85% of CPU cycles and causing frequent pipeline buffer stalls. DMA offloads frame ingestion to dedicated hardware burst bus mastering, reducing CPU copy load to under 12% and completely eliminating video playback buffer underruns.
            </p>
          </div>
        </div>

        {/* Full Sweep Comparative Matrix Table (10 Configurations) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase text-[#171717]">
              Complete Empirical Parameter Sweep Matrix (10 Combinations)
            </span>
            <span className="text-[10px] font-mono text-[#5A6372]">
              Sorted by AMAT (Lower is Better)
            </span>
          </div>

          <div className="overflow-x-auto border-2 border-[#171717] rounded-lg">
            <table className="w-full text-left font-mono text-xs border-collapse">
              <thead>
                <tr className="bg-[#171717] text-white text-[11px]">
                  <th className="p-2.5">Block Size</th>
                  <th className="p-2.5">Transfer Mode</th>
                  <th className="p-2.5">AMAT</th>
                  <th className="p-2.5">Hit Ratio</th>
                  <th className="p-2.5">Miss Ratio</th>
                  <th className="p-2.5">CPI</th>
                  <th className="p-2.5">CPU Free %</th>
                  <th className="p-2.5">Buffer Stalls</th>
                  <th className="p-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#171717]/20 bg-white">
                {[...results]
                  .sort((a, b) => a.amat - b.amat)
                  .map((row, idx) => {
                    const isWinner =
                      row.blockSizeB === analysis.bestConfig.blockSizeB &&
                      row.transferMode === analysis.bestConfig.transferMode;

                    return (
                      <tr
                        key={`${row.blockSizeB}-${row.transferMode}`}
                        className={`transition-colors ${
                          isWinner
                            ? "bg-[#D7FF38] font-bold text-[#171717]"
                            : idx % 2 === 0
                            ? "bg-[#FFFFFF]"
                            : "bg-[#F9F9F7]"
                        }`}
                      >
                        <td className="p-2.5 border-r border-[#171717]/10 font-bold">
                          {row.blockSizeB} Bytes
                        </td>
                        <td className="p-2.5 border-r border-[#171717]/10">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                              row.transferMode === "DMA"
                                ? "bg-[#2457FF] text-white border-[#2457FF]"
                                : "bg-[#F5F5F0] text-[#171717] border-[#171717]/40"
                            }`}
                          >
                            {row.transferMode}
                          </span>
                        </td>
                        <td className="p-2.5 border-r border-[#171717]/10 font-bold">
                          {row.amat.toFixed(2)} c
                        </td>
                        <td className="p-2.5 border-r border-[#171717]/10">
                          {row.hitRatio.toFixed(1)}%
                        </td>
                        <td className="p-2.5 border-r border-[#171717]/10">
                          {row.missRatio.toFixed(1)}%
                        </td>
                        <td className="p-2.5 border-r border-[#171717]/10">
                          {row.cpi.toFixed(2)}
                        </td>
                        <td className="p-2.5 border-r border-[#171717]/10">
                          {row.cpuUtilizationFree.toFixed(1)}%
                        </td>
                        <td className="p-2.5 border-r border-[#171717]/10">
                          {row.isBuffering ? (
                            <span className="text-[#FF3B30] font-bold">STALLING</span>
                          ) : (
                            <span className="text-[#00875A] font-bold">STABLE</span>
                          )}
                        </td>
                        <td className="p-2.5">
                          {isWinner ? (
                            <span className="px-2 py-0.5 bg-[#171717] text-[#D7FF38] rounded text-[10px] font-bold">
                              WINNER (OPTIMAL)
                            </span>
                          ) : (
                            <span className="text-[#5A6372] text-[10px]">
                              Sub-optimal
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};


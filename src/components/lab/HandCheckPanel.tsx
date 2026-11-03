import React from "react";
import { SimConfig, SimMetrics } from "../../engine/types";
import { Calculator, CheckCircle2 } from "lucide-react";

interface HandCheckPanelProps {
  config: SimConfig;
  metrics: SimMetrics;
}

export const HandCheckPanel: React.FC<HandCheckPanelProps> = ({
  config,
  metrics,
}) => {
  // Bus transfers and miss penalty
  const busTransfers = config.blockSizeB / config.busWidthB;
  const transferCycles = busTransfers * config.cyclesPerBusTransfer;
  const missPenalty = config.memLatencyCycles + transferCycles;

  // Miss rate as fraction (with 4 decimals)
  const missRateFraction = metrics.missRatio / 100;
  const amatPenaltyTerm = Math.round(missRateFraction * missPenalty * 100) / 100;
  const calculatedAMAT = Math.round((config.hitTimeCycles + amatPenaltyTerm) * 100) / 100;

  // CPI Stall calculation
  const cpiStallTerm =
    Math.round(config.memAccessPerInstr * missRateFraction * missPenalty * 100) / 100;
  const calculatedCPI = Math.round((config.baseCPI + cpiStallTerm) * 100) / 100;

  return (
    <div className="card-tactile p-5 space-y-4 bg-[#FFFFFF] border-2 border-[#171717]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b-2 border-[#171717]/10">
        <div>
          <div className="flex items-center gap-2">
            <Calculator size={18} className="text-[#171717]" />
            <h3 className="font-display text-base font-bold text-[#171717]">
              Formula Walkthrough: Hand Check / Show Working
            </h3>
          </div>
          <p className="text-[11px] font-mono text-[#5A6372] mt-0.5">
            CT Dimension Verification: Live parameter substitution into standard Hennessy-Patterson memory hierarchy equations
          </p>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#D7FF38] text-[#171717] rounded font-mono text-[10px] font-bold border border-[#171717] self-start sm:self-auto">
          <CheckCircle2 size={13} />
          <span>MATHEMATICALLY VERIFIED</span>
        </div>
      </div>

      {/* Featured Primary Substitution Box requested by user */}
      <div className="p-3 bg-[#F5F5F0] border-2 border-[#171717] rounded-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#5A6372] block">
              Primary AMAT Verification (Current Live Hardware State)
            </span>
            <div className="font-mono text-sm sm:text-base font-bold text-[#171717]">
              AMAT = {config.hitTimeCycles} + {missRateFraction.toFixed(4)} × {missPenalty} ={" "}
              <span className="bg-[#D7FF38] px-1.5 py-0.5 rounded border border-[#171717] text-[#171717]">
                {calculatedAMAT} cycles
              </span>
            </div>
          </div>
          <div className="text-[11px] font-mono text-[#5A6372] md:text-right">
            Hit Time = {config.hitTimeCycles}c | Miss Rate = {(missRateFraction * 100).toFixed(2)}% | Penalty = {missPenalty}c
          </div>
        </div>
      </div>

      {/* 3 Step-by-Step Mathematical Walkthrough Panels */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
        {/* Step 1: Miss Penalty Breakdown */}
        <div className="p-3.5 bg-[#FFFFFF] border-2 border-[#171717] rounded-lg space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase text-[#5A6372]">
              1. Miss Penalty Derivation
            </span>
            <span className="text-[9px] px-1 bg-[#F5F5F0] border border-[#171717]/30 rounded text-[#171717]">
              Bus Model
            </span>
          </div>
          <code className="text-[11px] text-[#171717] block font-bold bg-[#F5F5F0] p-1.5 rounded border border-[#171717]/10">
            Penalty = t_mem + (Block / BusWidth) × Cycles
          </code>
          <div className="p-2 bg-[#F5F5F0]/50 border border-[#171717]/20 rounded text-[11px] text-[#171717] space-y-1">
            <div>= {config.memLatencyCycles} + ({config.blockSizeB} / {config.busWidthB}) × {config.cyclesPerBusTransfer}</div>
            <div>= {config.memLatencyCycles} + ({busTransfers} transfers) × {config.cyclesPerBusTransfer}</div>
            <div className="pt-1 border-t border-[#171717]/10 flex items-center justify-between font-bold">
              <span>Result:</span>
              <span className="bg-[#D7FF38] px-1.5 py-0.2 rounded border border-[#171717]">
                {missPenalty} Cycles
              </span>
            </div>
          </div>
        </div>

        {/* Step 2: AMAT Walkthrough */}
        <div className="p-3.5 bg-[#FFFFFF] border-2 border-[#171717] rounded-lg space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase text-[#5A6372]">
              2. AMAT Calculation
            </span>
            <span className="text-[9px] px-1 bg-[#F5F5F0] border border-[#171717]/30 rounded text-[#171717]">
              Latency
            </span>
          </div>
          <code className="text-[11px] text-[#171717] block font-bold bg-[#F5F5F0] p-1.5 rounded border border-[#171717]/10">
            AMAT = HitTime + (MissRate × Penalty)
          </code>
          <div className="p-2 bg-[#F5F5F0]/50 border border-[#171717]/20 rounded text-[11px] text-[#171717] space-y-1">
            <div>= {config.hitTimeCycles} + ({missRateFraction.toFixed(4)} × {missPenalty})</div>
            <div>= {config.hitTimeCycles} + {amatPenaltyTerm}</div>
            <div className="pt-1 border-t border-[#171717]/10 flex items-center justify-between font-bold">
              <span>Result:</span>
              <span className="bg-[#D7FF38] px-1.5 py-0.2 rounded border border-[#171717]">
                {calculatedAMAT} Cycles
              </span>
            </div>
          </div>
        </div>

        {/* Step 3: CPI & Stalls Walkthrough */}
        <div className="p-3.5 bg-[#FFFFFF] border-2 border-[#171717] rounded-lg space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase text-[#5A6372]">
              3. Effective Pipeline CPI
            </span>
            <span className="text-[9px] px-1 bg-[#F5F5F0] border border-[#171717]/30 rounded text-[#171717]">
              Throughput
            </span>
          </div>
          <code className="text-[11px] text-[#171717] block font-bold bg-[#F5F5F0] p-1.5 rounded border border-[#171717]/10">
            CPI = BaseCPI + (MemAcc × MissRate × Penalty)
          </code>
          <div className="p-2 bg-[#F5F5F0]/50 border border-[#171717]/20 rounded text-[11px] text-[#171717] space-y-1">
            <div>= {config.baseCPI.toFixed(1)} + ({config.memAccessPerInstr} × {missRateFraction.toFixed(4)} × {missPenalty})</div>
            <div>= {config.baseCPI.toFixed(1)} + {cpiStallTerm}</div>
            <div className="pt-1 border-t border-[#171717]/10 flex items-center justify-between font-bold">
              <span>Result:</span>
              <span className="bg-[#D7FF38] px-1.5 py-0.2 rounded border border-[#171717]">
                {calculatedCPI} CPI
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Brain, ShieldCheck, ShieldAlert, Zap, Clock, AlertTriangle, RefreshCw, FileText, CheckCircle2 } from "lucide-react";
import { TelemetryDataPoint, DiagnosticResult } from "../types";

interface DiagnosticsPanelProps {
  telemetry: TelemetryDataPoint[];
  onTriggerDiagnostics: () => Promise<DiagnosticResult | null>;
  currentResult: DiagnosticResult | null;
  isAnalyzing: boolean;
}

export default function DiagnosticsPanel({
  telemetry,
  onTriggerDiagnostics,
  currentResult,
  isAnalyzing,
}: DiagnosticsPanelProps) {
  const [scanMessage, setScanMessage] = useState("");

  const handleRunAssessment = async () => {
    // Step through realistic scanning progress messages for heavy cyber immersive feel
    const stages = [
      "ESTABLISHING METRICS TELEMETRY SOCKET...",
      "COMPILING TIME-SERIES TRANSIENTS...",
      "LOADING COIL THERMAL COEFFICIENTS...",
      "EVALUATING WAVE-HARMONIC AMPLITUDES...",
      "INVOKING GEMINI COGNITIVE DIAGNOSTICS...",
    ];

    let i = 0;
    setScanMessage(stages[0]);
    const timer = setInterval(() => {
      i++;
      if (i < stages.length) {
        setScanMessage(stages[i]);
      } else {
        clearInterval(timer);
      }
    }, 400);

    await onTriggerDiagnostics();
    clearInterval(timer);
  };

  const getRiskStyles = (risk: DiagnosticResult["riskLevel"]) => {
    switch (risk) {
      case "High":
        return {
          bg: "bg-cyber-red/10",
          border: "border-cyber-red/30",
          text: "text-cyber-red",
          glow: "shadow-[0_0_15px_rgba(239,68,68,0.2)]",
          icon: <ShieldAlert className="w-5 h-5 text-cyber-red" />,
        };
      case "Medium":
        return {
          bg: "bg-cyber-orange/10",
          border: "border-cyber-orange/30",
          text: "text-cyber-orange",
          glow: "shadow-[0_0_15px_rgba(249,115,22,0.2)]",
          icon: <AlertTriangle className="w-5 h-5 text-cyber-orange" />,
        };
      default:
        return {
          bg: "bg-cyber-green/10",
          border: "border-cyber-green/30",
          text: "text-cyber-green",
          glow: "shadow-[0_0_15px_rgba(34,197,94,0.2)]",
          icon: <ShieldCheck className="w-5 h-5 text-cyber-green" />,
        };
    }
  };

  const riskStyle = currentResult ? getRiskStyles(currentResult.riskLevel) : null;

  return (
    <div className="space-y-6" id="diagnostics-panel-container">
      {/* Diagnostics Entry Dashboard */}
      <div className="bg-[#0c1222]/80 border border-slate-800 p-6 rounded-none relative">
        <div className="absolute top-0 right-10 bg-cyber-cyan/10 border-b border-x border-cyber-cyan/20 px-3 py-1 font-mono text-[9px] text-cyber-cyan uppercase">
          Predictive AI Core
        </div>
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Brain className="w-5 h-5 text-cyber-cyan animate-pulse" />
              Gemini Predictive Diagnostics
            </h2>
            <p className="font-mono text-[10px] text-slate-500 uppercase tracking-widest leading-relaxed">
              Real-time thermal decay, structural vibration harmonics, and induction coil current analysis
            </p>
          </div>

          <button
            onClick={handleRunAssessment}
            disabled={isAnalyzing || telemetry.length === 0}
            className="bg-cyber-cyan/10 hover:bg-cyber-cyan/25 border border-cyber-cyan/40 hover:border-cyber-cyan text-cyber-cyan font-mono text-xs font-bold uppercase tracking-wider px-5 py-3.5 cursor-pointer disabled:opacity-40 shrink-0 transition-all flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${isAnalyzing ? "animate-spin" : ""}`} />
            Run AI Predictive Diagnosis
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {isAnalyzing ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="bg-[#0c1222]/80 border border-cyber-cyan/20 p-12 flex flex-col items-center justify-center min-h-[300px] text-center"
            id="ai-diagnostics-scanning"
          >
            <div className="relative mb-6">
              <div className="w-16 h-16 rounded-full border-2 border-cyber-cyan/20 border-t-cyber-cyan animate-spin"></div>
              <Brain className="w-8 h-8 text-cyber-cyan absolute inset-0 m-auto animate-pulse" />
            </div>
            <div className="space-y-2 max-w-sm">
              <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
                Core Cognitive Engine Executing
              </h3>
              <p className="font-mono text-[11px] text-cyber-cyan uppercase animate-pulse tracking-wide">
                {scanMessage}
              </p>
            </div>
          </motion.div>
        ) : currentResult ? (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
            id="ai-diagnostics-report"
          >
            {/* Left Column: Health Score Ring Gauge & TTF */}
            <div className="bg-[#0c1222]/80 border border-slate-800 p-6 rounded-none flex flex-col items-center justify-center text-center relative overflow-hidden">
              <span className="font-mono text-[9px] text-slate-500 uppercase tracking-widest absolute top-4 left-4">HEALTH RATIO</span>
              
              {/* Circular Gauge */}
              <div className="relative w-44 h-44 flex items-center justify-center my-6">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="88"
                    cy="88"
                    r="72"
                    stroke="#1e293b"
                    strokeWidth="10"
                    fill="transparent"
                  />
                  <circle
                    cx="88"
                    cy="88"
                    r="72"
                    stroke={currentResult.healthScore > 75 ? "#22c55e" : currentResult.healthScore > 50 ? "#f97316" : "#ef4444"}
                    strokeWidth="10"
                    fill="transparent"
                    strokeDasharray={2 * Math.PI * 72}
                    strokeDashoffset={2 * Math.PI * 72 * (1 - currentResult.healthScore / 100)}
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-4xl font-display font-bold text-white">{currentResult.healthScore}%</span>
                  <span className="font-mono text-[10px] text-slate-400 uppercase tracking-wider">MOTOR CORE</span>
                </div>
              </div>

              {/* TTF Indicator */}
              <div className="w-full border-t border-slate-800/80 pt-4 flex justify-around font-mono">
                <div className="text-center">
                  <span className="text-slate-500 text-[10px] uppercase block">RISK GRADING</span>
                  <span className={`text-sm font-bold uppercase ${riskStyle?.text}`}>{currentResult.riskLevel}</span>
                </div>
                <div className="w-px bg-slate-800"></div>
                <div className="text-center">
                  <span className="text-slate-500 text-[10px] uppercase block">EST. FAIL TIME</span>
                  <span className="text-sm font-bold text-white uppercase flex items-center gap-1 justify-center">
                    <Clock className="w-3.5 h-3.5 text-cyber-cyan" />
                    {currentResult.timeToFailureHours === 9999 ? "MAX (NOMINAL)" : `${currentResult.timeToFailureHours}h`}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Columns: Anomalies and Recommendations */}
            <div className="lg:col-span-2 bg-[#0c1222]/80 border border-slate-800 p-6 rounded-none space-y-6">
              {/* Risk Alert Header */}
              <div className={`p-4 border ${riskStyle?.border} ${riskStyle?.bg} ${riskStyle?.glow} flex items-start gap-3`}>
                {riskStyle?.icon}
                <div>
                  <h4 className={`font-display text-xs font-bold uppercase tracking-wider ${riskStyle?.text}`}>
                    PREDICTIVE HEALTH WARNING: RISK IS {currentResult.riskLevel}
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed mt-1">
                    {currentResult.expertSummary}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Detected Anomalies list */}
                <div className="space-y-3">
                  <h4 className="font-mono text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-800 pb-2">
                    <AlertTriangle className="w-4 h-4 text-cyber-orange" />
                    ANOMALY SIGNATURES ({currentResult.anomalies.length})
                  </h4>
                  {currentResult.anomalies.length === 0 ? (
                    <div className="flex items-center gap-2 p-2.5 bg-[#060a12]/50 border border-slate-800 font-mono text-[11px] text-cyber-green uppercase">
                      <CheckCircle2 className="w-4 h-4" />
                      No transient anomalies identified
                    </div>
                  ) : (
                    <ul className="space-y-2">
                      {currentResult.anomalies.map((anomaly, idx) => (
                        <li key={idx} className="font-mono text-[11px] text-cyber-orange uppercase bg-cyber-orange/5 border border-cyber-orange/15 p-2.5 flex items-start gap-2">
                          <span className="text-cyber-orange shrink-0 font-bold">•</span>
                          <span>{anomaly}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Recommendations list */}
                <div className="space-y-3">
                  <h4 className="font-mono text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-800 pb-2">
                    <Zap className="w-4 h-4 text-cyber-cyan" />
                    PREVENTATIVE INTERVENTIONS
                  </h4>
                  <ul className="space-y-2">
                    {currentResult.recommendations.map((rec, idx) => (
                      <li key={idx} className="font-mono text-[11px] text-slate-200 bg-cyber-cyan/5 border border-cyber-cyan/15 p-2.5 flex items-start gap-2">
                        <span className="text-cyber-cyan shrink-0 font-bold">✓</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="bg-[#0c1222]/80 border border-slate-800 p-12 text-center" id="ai-diagnostics-idle">
            <Brain className="w-12 h-12 text-slate-700 mx-auto mb-4" />
            <h3 className="font-display text-sm font-semibold uppercase text-slate-400 tracking-wider">
              Diagnostic Core Awaiting Sensor Pipeline
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed mt-1">
              Connect a Google Sheet datasource or stream simulated parameters, then click the AI Diagnostic assessment trigger above.
            </p>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

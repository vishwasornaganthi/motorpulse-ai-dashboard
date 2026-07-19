import React, { useState } from "react";
import { motion } from "motion/react";
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import {
  Activity,
  Thermometer,
  Zap,
  Gauge,
  Database,
  Link2,
  RefreshCw,
  Play,
  Pause,
  HelpCircle,
  FileSpreadsheet,
} from "lucide-react";
import { TelemetryDataPoint } from "../types";

interface TelemetryPlotsProps {
  data: TelemetryDataPoint[];
  isLoading: boolean;
  onLoadGoogleSheet: (url: string) => Promise<boolean>;
  sheetSource: "synthetic_demo" | "google_sheets";
  isSimulatingLive: boolean;
  onToggleSimulation: () => void;
  activeSheetId?: string;
}

export default function TelemetryPlots({
  data,
  isLoading,
  onLoadGoogleSheet,
  sheetSource,
  isSimulatingLive,
  onToggleSimulation,
  activeSheetId,
}: TelemetryPlotsProps) {
  const [sheetUrlInput, setSheetUrlInput] = useState("");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isUrlSubmitting, setIsUrlSubmitting] = useState(false);
  const [activeParamTab, setActiveParamTab] = useState<"all" | "temp" | "vib" | "elec">("all");

  const lastPoint = data[data.length - 1] || {
    voltage: 0,
    current: 0,
    temperature: 0,
    vibration: 0,
  };

  const handleSheetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sheetUrlInput.trim()) return;
    setLoadError(null);
    setIsUrlSubmitting(true);

    try {
      const success = await onLoadGoogleSheet(sheetUrlInput);
      if (success) {
        setSheetUrlInput("");
      } else {
        setLoadError("Failed to import. Check URL and make sure spreadsheet sharing is public.");
      }
    } catch (err: any) {
      setLoadError(err.message || "Network error. Try again.");
    } finally {
      setIsUrlSubmitting(false);
    }
  };

  // Helper thresholds and assessments
  const getTempStatus = (val: number) => {
    if (val >= 80) return { label: "CRITICAL", color: "text-cyber-red", border: "border-cyber-red/30", bg: "bg-cyber-red/10", led: "bg-cyber-red" };
    if (val >= 65) return { label: "CAUTION", color: "text-cyber-orange", border: "border-cyber-orange/30", bg: "bg-cyber-orange/10", led: "bg-cyber-orange" };
    return { label: "NORMAL", color: "text-cyber-green", border: "border-cyber-green/20", bg: "bg-cyber-green/10", led: "bg-cyber-green" };
  };

  const getVibStatus = (val: number) => {
    if (val >= 4.5) return { label: "CRITICAL", color: "text-cyber-red", border: "border-cyber-red/30", bg: "bg-cyber-red/10", led: "bg-cyber-red" };
    if (val >= 2.5) return { label: "CAUTION", color: "text-cyber-orange", border: "border-cyber-orange/30", bg: "bg-cyber-orange/10", led: "bg-cyber-orange" };
    return { label: "NORMAL", color: "text-cyber-green", border: "border-cyber-green/20", bg: "bg-cyber-green/10", led: "bg-cyber-green" };
  };

  const getElecStatus = (v: number, c: number) => {
    const vAnomaly = Math.abs(v - 230) > 23;
    const cAnomaly = c > 15;
    if (vAnomaly || cAnomaly) return { label: "ANOMALOUS", color: "text-cyber-orange", border: "border-cyber-orange/30", bg: "bg-cyber-orange/10", led: "bg-cyber-orange" };
    return { label: "NOMINAL", color: "text-cyber-green", border: "border-cyber-green/20", bg: "bg-cyber-green/10", led: "bg-cyber-green" };
  };

  const tempStatus = getTempStatus(lastPoint.temperature);
  const vibStatus = getVibStatus(lastPoint.vibration);
  const elecStatus = getElecStatus(lastPoint.voltage, lastPoint.current);

  return (
    <div className="space-y-6" id="telemetry-plots-container">
      {/* Sensor Hero Status Board */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4" id="sensor-board">
        {/* Voltage Sensor */}
        <div className="bg-[#0c1222]/80 border border-slate-800 p-5 rounded-none relative overflow-hidden flex flex-col justify-between h-36">
          <div className="flex justify-between items-start">
            <span className="font-mono text-[10px] uppercase text-slate-400 tracking-wider">01 // Voltage (V)</span>
            <Zap className="w-4 h-4 text-cyber-cyan" />
          </div>
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-display font-bold tracking-tight text-white">{lastPoint.voltage}</span>
              <span className="font-mono text-xs text-slate-400">V</span>
            </div>
            <p className="font-mono text-[9px] text-slate-500 uppercase mt-1">Nominal: 230V ±10%</p>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <span className={`w-1.5 h-1.5 rounded-full ${elecStatus.led} animate-pulse`}></span>
            <span className={`font-mono text-[9px] uppercase ${elecStatus.color}`}>{elecStatus.label}</span>
          </div>
        </div>

        {/* Current Sensor */}
        <div className="bg-[#0c1222]/80 border border-slate-800 p-5 rounded-none relative overflow-hidden flex flex-col justify-between h-36">
          <div className="flex justify-between items-start">
            <span className="font-mono text-[10px] uppercase text-slate-400 tracking-wider">02 // Current (I)</span>
            <Gauge className="w-4 h-4 text-cyber-cyan" />
          </div>
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-display font-bold tracking-tight text-white">{lastPoint.current}</span>
              <span className="font-mono text-xs text-slate-400">A</span>
            </div>
            <p className="font-mono text-[9px] text-slate-500 uppercase mt-1">Nominal Load: ~12.5A</p>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <span className={`w-1.5 h-1.5 rounded-full ${elecStatus.led} animate-pulse`}></span>
            <span className={`font-mono text-[9px] uppercase ${elecStatus.color}`}>{elecStatus.label}</span>
          </div>
        </div>

        {/* Temperature Sensor */}
        <div className={`bg-[#0c1222]/80 border border-slate-800 p-5 rounded-none relative overflow-hidden flex flex-col justify-between h-36 ${tempStatus.border} transition-colors duration-300`}>
          <div className="flex justify-between items-start">
            <span className="font-mono text-[10px] uppercase text-slate-400 tracking-wider">03 // Winding Temp</span>
            <Thermometer className="w-4 h-4 text-cyber-orange" />
          </div>
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-display font-bold tracking-tight text-white">{lastPoint.temperature}</span>
              <span className="font-mono text-xs text-slate-400">°C</span>
            </div>
            <p className="font-mono text-[9px] text-slate-500 uppercase mt-1">Limit Threshold: 80°C</p>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <span className={`w-1.5 h-1.5 rounded-full ${tempStatus.led} animate-pulse`}></span>
            <span className={`font-mono text-[9px] uppercase ${tempStatus.color} font-bold`}>{tempStatus.label}</span>
          </div>
        </div>

        {/* Vibration Sensor */}
        <div className={`bg-[#0c1222]/80 border border-slate-800 p-5 rounded-none relative overflow-hidden flex flex-col justify-between h-36 ${vibStatus.border} transition-colors duration-300`}>
          <div className="flex justify-between items-start">
            <span className="font-mono text-[10px] uppercase text-slate-400 tracking-wider">04 // Vibration Velocity</span>
            <Activity className="w-4 h-4 text-cyber-amber" />
          </div>
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-display font-bold tracking-tight text-white">{lastPoint.vibration}</span>
              <span className="font-mono text-xs text-slate-400">mm/s</span>
            </div>
            <p className="font-mono text-[9px] text-slate-500 uppercase mt-1">ISO Grade Limit: 4.5 mm/s</p>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <span className={`w-1.5 h-1.5 rounded-full ${vibStatus.led} animate-pulse`}></span>
            <span className={`font-mono text-[9px] uppercase ${vibStatus.color} font-bold`}>{vibStatus.label}</span>
          </div>
        </div>
      </div>

      {/* Controller Controls / Google Sheets Connection Status Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Sheet Connection Status */}
        <div className="lg:col-span-2 bg-[#0c1222]/80 border border-slate-800 p-6 rounded-none relative">
          <div className="absolute top-0 right-10 bg-cyber-cyan/10 border-b border-x border-cyber-cyan/30 px-3 py-1 font-mono text-[9px] text-cyber-cyan uppercase">
            System Data Source
          </div>
          <h2 className="font-display text-lg font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-2">
            <Database className="w-4 h-4 text-cyber-cyan" />
            Active IoT Telemetry Feed
          </h2>

          <div className="space-y-4">
            <p className="text-xs text-slate-400 leading-relaxed">
              This panel displays the status of the active telemetry stream. To protect operational secrets and maintain clean industrial layouts, the datasource is configured directly inside the server code (<code>server.ts</code> or via the <code>GOOGLE_SHEET_URL</code> environment variable) rather than entering URLs in the web client.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#060a12]/50 p-4 border border-slate-800/80 font-mono text-[10px]">
              <div>
                <span className="text-slate-500 uppercase block mb-1">DATA TYPE MAP</span>
                <span className="text-white">Time Series Parameters (V, I, T, Vib)</span>
              </div>
              <div>
                <span className="text-slate-500 uppercase block mb-1">SCHEMA STANDARDS</span>
                <span className="text-cyber-cyan">time, voltage, current, temperature, vibration</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800/40 font-mono text-[10px]">
              <div className="flex items-center gap-2">
                <span className="text-slate-500 uppercase">ACTIVE FEED SOURCE:</span>
                {sheetSource === "google_sheets" ? (
                  <span className="text-cyber-green font-semibold uppercase flex items-center gap-1.5 bg-cyber-green/5 border border-cyber-green/20 px-2.5 py-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyber-green animate-pulse"></span>
                    ACTIVE GOOGLE SPREADSHEET (ID: {activeSheetId?.substring(0, 14)}...)
                  </span>
                ) : (
                  <span className="text-cyber-orange font-semibold uppercase flex items-center gap-1.5 bg-cyber-orange/5 border border-cyber-orange/20 px-2.5 py-1">
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    PRESET SYNTHETIC INDUSTRIAL TELEMETRY
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-500 uppercase">BUFFER SIZE:</span>
                <span className="text-white font-bold bg-slate-800 px-2 py-1 border border-slate-700">{data.length} RECOGNIZED RECORDS</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Simulation Controller */}
        <div className="bg-[#0c1222]/80 border border-slate-800 p-6 rounded-none relative flex flex-col justify-between">
          <div>
            <h3 className="font-display text-sm font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyber-orange" />
              Live IoT Feed Simulator
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Toggle real-time streaming simulation. When active, new sensor telemetry frames will feed into the dashboard dynamically, shifting historic plots and creating a living, high-tech industrial environment perfect for testing.
            </p>
          </div>

          <div className="space-y-3">
            <button
              onClick={onToggleSimulation}
              className={`w-full py-3 font-mono text-xs uppercase tracking-wider font-semibold cursor-pointer border flex items-center justify-center gap-2 transition-all duration-300 ${
                isSimulatingLive
                  ? "bg-cyber-orange/10 border-cyber-orange/40 hover:bg-cyber-orange/20 text-cyber-orange"
                  : "bg-cyber-green/10 border-cyber-green/40 hover:bg-cyber-green/20 text-cyber-green"
              }`}
            >
              {isSimulatingLive ? (
                <>
                  <Pause className="w-3.5 h-3.5 animate-pulse" />
                  Halt Active Simulator
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  Stream Real-Time IoT Feed
                </>
              )}
            </button>
            <div className="text-center">
              <span className="font-mono text-[9px] text-slate-500 uppercase">
                {isSimulatingLive ? "STREAMS INJECTED EVERY 1.5S // INTERVAL RUNNING" : "SIMULATION OFFLINE // DISPLAYING STATIC Telemetry HISTORIC BATCH"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Charts Plotting Terminal */}
      <div className="bg-[#0c1222]/80 border border-slate-800 p-6 rounded-none" id="telemetry-plots">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-800/80 pb-4 mb-6 gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-white uppercase tracking-wider">
              Motor Telemetry Analysis Plots
            </h2>
            <p className="font-mono text-[10px] text-slate-500 uppercase tracking-widest mt-0.5">
              Time-series wave data points fetched from datasource
            </p>
          </div>

          {/* Tab Filter buttons */}
          <div className="flex flex-wrap gap-1 bg-[#060a12] p-1 border border-slate-800 font-mono text-[10px]">
            <button
              onClick={() => setActiveParamTab("all")}
              className={`px-3 py-1.5 cursor-pointer uppercase ${activeParamTab === "all" ? "bg-cyber-cyan/15 text-cyber-cyan border border-cyber-cyan/30" : "text-slate-400 hover:text-white border border-transparent"}`}
            >
              All Signals
            </button>
            <button
              onClick={() => setActiveParamTab("temp")}
              className={`px-3 py-1.5 cursor-pointer uppercase ${activeParamTab === "temp" ? "bg-cyber-orange/15 text-cyber-orange border border-cyber-orange/30" : "text-slate-400 hover:text-white border border-transparent"}`}
            >
              Temperature
            </button>
            <button
              onClick={() => setActiveParamTab("vib")}
              className={`px-3 py-1.5 cursor-pointer uppercase ${activeParamTab === "vib" ? "bg-cyber-amber/15 text-cyber-amber border border-cyber-amber/30" : "text-slate-400 hover:text-white border border-transparent"}`}
            >
              Vibration
            </button>
            <button
              onClick={() => setActiveParamTab("elec")}
              className={`px-3 py-1.5 cursor-pointer uppercase ${activeParamTab === "elec" ? "bg-cyber-cyan/15 text-cyber-cyan border border-cyber-cyan/30" : "text-slate-400 hover:text-white border border-transparent"}`}
            >
              Electrical (V/I)
            </button>
          </div>
        </div>

        {/* Chart Window */}
        <div className="h-96 w-full" id="telemetry-chart-viewport">
          {isLoading ? (
            <div className="w-full h-full flex flex-col items-center justify-center font-mono text-xs text-cyber-cyan uppercase gap-3">
              <RefreshCw className="w-8 h-8 animate-spin" />
              <span>Updating Telemetry buffers...</span>
            </div>
          ) : data.length === 0 ? (
            <div className="w-full h-full flex items-center justify-center font-mono text-xs text-slate-500 uppercase">
              No data loaded yet. Align sheet columns or enable live simulator.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              {activeParamTab === "temp" ? (
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f97316" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="time" stroke="#64748b" fontSize={10} fontFamily="monospace" />
                  <YAxis stroke="#64748b" fontSize={10} fontFamily="monospace" unit="°C" domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0c1222", borderColor: "#f97316" }}
                    labelStyle={{ fontFamily: "monospace", color: "#94a3b8" }}
                    itemStyle={{ fontFamily: "monospace", color: "#ffffff" }}
                  />
                  <ReferenceLine y={80} stroke="#ef4444" strokeDasharray="4 4" label={{ value: "CRITICAL 80°C", fill: "#ef4444", fontSize: 10, fontFamily: "monospace", position: "top" }} />
                  <ReferenceLine y={65} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: "WARNING 65°C", fill: "#f59e0b", fontSize: 10, fontFamily: "monospace", position: "top" }} />
                  <Area type="monotone" dataKey="temperature" name="Temp (°C)" stroke="#f97316" fillOpacity={1} fill="url(#tempGrad)" strokeWidth={2} />
                </AreaChart>
              ) : activeParamTab === "vib" ? (
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="vibGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="time" stroke="#64748b" fontSize={10} fontFamily="monospace" />
                  <YAxis stroke="#64748b" fontSize={10} fontFamily="monospace" unit=" mm/s" domain={[0, 8]} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0c1222", borderColor: "#f59e0b" }}
                    labelStyle={{ fontFamily: "monospace", color: "#94a3b8" }}
                    itemStyle={{ fontFamily: "monospace", color: "#ffffff" }}
                  />
                  <ReferenceLine y={4.5} stroke="#ef4444" strokeDasharray="4 4" label={{ value: "CRITICAL 4.5 mm/s", fill: "#ef4444", fontSize: 10, fontFamily: "monospace", position: "top" }} />
                  <ReferenceLine y={2.5} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: "WARNING 2.5 mm/s", fill: "#f59e0b", fontSize: 10, fontFamily: "monospace", position: "top" }} />
                  <Area type="monotone" dataKey="vibration" name="Vib (mm/s)" stroke="#f59e0b" fillOpacity={1} fill="url(#vibGrad)" strokeWidth={2} />
                </AreaChart>
              ) : activeParamTab === "elec" ? (
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="time" stroke="#64748b" fontSize={10} fontFamily="monospace" />
                  <YAxis yAxisId="left" stroke="#06b6d4" fontSize={10} fontFamily="monospace" unit="V" domain={[200, 260]} />
                  <YAxis yAxisId="right" orientation="right" stroke="#ec4899" fontSize={10} fontFamily="monospace" unit="A" domain={[0, 25]} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0c1222", borderColor: "#06b6d4" }}
                    labelStyle={{ fontFamily: "monospace", color: "#94a3b8" }}
                  />
                  <Legend wrapperStyle={{ fontSize: 10, fontFamily: "monospace" }} />
                  <Line yAxisId="left" type="monotone" dataKey="voltage" name="Voltage (V)" stroke="#06b6d4" strokeWidth={2} dot={false} />
                  <Line yAxisId="right" type="monotone" dataKey="current" name="Current (A)" stroke="#ec4899" strokeWidth={2} dot={false} />
                </LineChart>
              ) : (
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="time" stroke="#64748b" fontSize={10} fontFamily="monospace" />
                  <YAxis stroke="#64748b" fontSize={10} fontFamily="monospace" />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0c1222", borderColor: "#1e293b" }}
                    labelStyle={{ fontFamily: "monospace", color: "#94a3b8" }}
                  />
                  <Legend wrapperStyle={{ fontSize: 10, fontFamily: "monospace" }} />
                  {/* Scaled/Normalized multi plot view */}
                  <Line type="monotone" dataKey="voltage" name="Voltage (V)" stroke="#06b6d4" strokeWidth={1.5} dot={false} />
                  <Line type="monotone" dataKey="current" name="Current (A)" stroke="#ec4899" strokeWidth={1.5} dot={false} />
                  <Line type="monotone" dataKey="temperature" name="Temp (°C)" stroke="#f97316" strokeWidth={1.5} dot={false} />
                  <Line type="monotone" dataKey="vibration" name="Vib (mm/s)" stroke="#f59e0b" strokeWidth={1.5} dot={false} />
                </LineChart>
              )}
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Wrench,
  Activity,
  Brain,
  LogOut,
  User,
  Clock,
  Cpu,
  AlertTriangle,
  Terminal,
  FileSpreadsheet,
} from "lucide-react";

import { TelemetryDataPoint, DiagnosticResult, RepairRecord } from "./types";
import LoginScreen from "./components/LoginScreen";
import TelemetryPlots from "./components/TelemetryPlots";
import DiagnosticsPanel from "./components/DiagnosticsPanel";
import RepairHistory from "./components/RepairHistory";

const DEFAULT_REPAIRS: RepairRecord[] = [
  {
    id: "rep-1",
    date: "2026-05-12",
    technician: "Marcus Vance",
    motorId: "ROTOR_MTR_04",
    type: "Bearing Replacement",
    cost: 1250,
    partsReplaced: ["SKF 6312-C3 Ball Bearings", "Nitrile Shaft Seal"],
    notes: "Vibration velocity amplitude exceeded grade ISO 10816 limit (4.2 mm/s). Replaced coupling side bearing assembly. Shaft alignment recalibrated to <0.02mm runout.",
  },
  {
    id: "rep-2",
    date: "2026-06-30",
    technician: "Sarah Lin",
    motorId: "ROTOR_MTR_04",
    type: "Routine Lubrication",
    cost: 150,
    partsReplaced: ["Mobilith SHC 100 Grease"],
    notes: "Quarterly preventative lubrication completed on drive-end and non-drive-end greasing ports. Casing cleared of particulate dust.",
  },
  {
    id: "rep-3",
    date: "2026-07-02",
    technician: "Marcus Vance",
    motorId: "ROTOR_MTR_04",
    type: "Shaft Alignment",
    cost: 450,
    partsReplaced: ["Precision Steel Shims"],
    notes: "Corrected parallel misalignment of 0.35mm between the motor stator shaft and gearbox input box. Root vibration dropped to 1.3 mm/s.",
  },
];

export default function App() {
  const [operator, setOperator] = useState<string | null>(() => {
    return localStorage.getItem("motorpulse_operator");
  });
  const [currentTab, setCurrentTab] = useState<"plots" | "diagnostics" | "repairs">("plots");
  const [telemetry, setTelemetry] = useState<TelemetryDataPoint[]>([]);
  const [isLoadingTelemetry, setIsLoadingTelemetry] = useState(false);
  const [sheetSource, setSheetSource] = useState<"synthetic_demo" | "google_sheets">("synthetic_demo");
  const [activeSheetId, setActiveSheetId] = useState<string>("");
  const [isSimulatingLive, setIsSimulatingLive] = useState(false);
  
  // Repair Logs state, loaded from LocalStorage
  const [repairLogs, setRepairLogs] = useState<RepairRecord[]>(() => {
    const saved = localStorage.getItem("motorpulse_repairs");
    return saved ? JSON.parse(saved) : DEFAULT_REPAIRS;
  });

  // Diagnostics result state
  const [diagnostics, setDiagnostics] = useState<DiagnosticResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Time state for the high-tech terminal header
  const [currentTime, setCurrentTime] = useState("");

  const simulationTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Sync repair logs to storage
    localStorage.setItem("motorpulse_repairs", JSON.stringify(repairLogs));
  }, [repairLogs]);

  useEffect(() => {
    // Tick high-tech header clock
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleString("en-US", { hour12: false }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Fetch initial telemetry dataset on boot
  useEffect(() => {
    const fetchInitialTelemetry = async () => {
      setIsLoadingTelemetry(true);
      try {
        const response = await fetch("/api/sheets");
        const json = await response.json();
        if (json.success) {
          setTelemetry(json.data);
          setSheetSource(json.source === "google_sheets" ? "google_sheets" : "synthetic_demo");
          if (json.sheetId) {
            setActiveSheetId(json.sheetId);
          }
        }
      } catch (err) {
        console.error("Failed to fetch initial telemetry:", err);
      } finally {
        setIsLoadingTelemetry(false);
      }
    };
    fetchInitialTelemetry();
  }, []);

  // Toggle Live Simulation Loop
  useEffect(() => {
    if (isSimulatingLive) {
      simulationTimerRef.current = setInterval(() => {
        setTelemetry((prev) => {
          if (prev.length === 0) return prev;
          const lastPoint = prev[prev.length - 1];

          // Determine simulation drift direction to make the dataset interesting over time
          // Let's create an oscillating drift to make the plots look organic
          const tickCount = prev.length;
          const driftCycle = Math.sin(tickCount / 10);
          
          const nextVoltage = parseFloat(
            (230 + driftCycle * 2 + (Math.random() - 0.5) * 1.2).toFixed(1)
          );
          
          // Let current, temperature, and vibration drift up slowly if we exceed 80 points, mimicking a motor strain
          const fatigueFactor = prev.length > 70 ? (prev.length - 70) * 0.25 : 0;

          const nextCurrent = parseFloat(
            Math.max(
              4,
              12.2 + driftCycle * 0.4 + fatigueFactor * 0.15 + (Math.random() - 0.5) * 0.35
            ).toFixed(2)
          );

          const nextTemp = parseFloat(
            Math.max(
              25,
              53.5 + driftCycle * 1.5 + fatigueFactor * 0.8 + (Math.random() - 0.5) * 0.5
            ).toFixed(1)
          );

          const nextVib = parseFloat(
            Math.max(
              0.2,
              1.4 + Math.cos(tickCount / 8) * 0.15 + fatigueFactor * 0.08 + (Math.random() - 0.5) * 0.12
            ).toFixed(2)
          );

          const now = new Date();
          const timestamp = now.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          });

          const newPoint: TelemetryDataPoint = {
            time: timestamp,
            voltage: nextVoltage,
            current: nextCurrent,
            temperature: nextTemp,
            vibration: nextVib,
          };

          const updated = [...prev, newPoint];
          // Keep sliding window of 80 points
          if (updated.length > 80) {
            updated.shift();
          }
          return updated;
        });
      }, 1500);
    } else {
      if (simulationTimerRef.current) {
        clearInterval(simulationTimerRef.current);
        simulationTimerRef.current = null;
      }
    }

    return () => {
      if (simulationTimerRef.current) {
        clearInterval(simulationTimerRef.current);
      }
    };
  }, [isSimulatingLive]);

  const handleLogin = (user: string) => {
    setOperator(user);
    localStorage.setItem("motorpulse_operator", user);
  };

  const handleLogout = () => {
    setOperator(null);
    localStorage.removeItem("motorpulse_operator");
    setIsSimulatingLive(false);
  };

  // Google sheet linker triggers Express backend fetching proxy
  const handleLoadGoogleSheet = async (url: string): Promise<boolean> => {
    setIsLoadingTelemetry(true);
    try {
      const response = await fetch(`/api/sheets?sheetUrl=${encodeURIComponent(url)}`);
      const json = await response.json();
      if (json.success) {
        setTelemetry(json.data);
        setSheetSource("google_sheets");
        setActiveSheetId(json.sheetId);
        setIsSimulatingLive(false); // Pause simulation to let them inspect custom data
        return true;
      }
      return false;
    } catch (err) {
      console.error("Failed to link sheet:", err);
      return false;
    } finally {
      setIsLoadingTelemetry(false);
    }
  };

  // Trigger Gemini Predictive AI Engine
  const handleTriggerDiagnostics = async (): Promise<DiagnosticResult | null> => {
    setIsAnalyzing(true);
    try {
      const response = await fetch("/api/predictive-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ telemetry }),
      });
      const json = await response.json();
      if (json.success && json.diagnosis) {
        setDiagnostics(json.diagnosis);
        return json.diagnosis;
      }
      return null;
    } catch (err) {
      console.error("AI diagnostics failed:", err);
      return null;
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAddRepair = (record: Omit<RepairRecord, "id">) => {
    const newRecord: RepairRecord = {
      ...record,
      id: `rep-${Date.now()}`,
    };
    setRepairLogs((prev) => [newRecord, ...prev]);
  };

  const handleDeleteRepair = (id: string) => {
    setRepairLogs((prev) => prev.filter((r) => r.id !== id));
  };

  // Guard routing with Login Screen
  if (!operator) {
    return <LoginScreen onLoginSuccess={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-[#070a13] text-[#e2e8f0] relative flex flex-col font-sans" id="app-root">
      {/* Aesthetic Cyber Hex Mesh Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:3rem_3rem] opacity-40 pointer-events-none"></div>

      {/* Futuristic Operational Header */}
      <header className="border-b border-slate-800 bg-[#0b0f19]/90 backdrop-blur-md relative z-10 py-4 px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4" id="app-header">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-cyber-cyan/10 border border-cyber-cyan/30 rounded-none flex items-center justify-center">
            <Cpu className="w-6 h-6 text-cyber-cyan animate-pulse" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold tracking-wider text-white uppercase flex items-center gap-2">
              MotorPulse AI
              <span className="font-mono text-[9px] bg-cyber-cyan/10 border border-cyber-cyan/30 text-cyber-cyan px-2 py-0.5 font-bold uppercase tracking-widest rounded-none">
                Live Server
              </span>
            </h1>
            <p className="font-mono text-[9px] text-slate-500 uppercase tracking-wider">
              Asset ID: ROTOR_MTR_04 // 415V Induction Rotor Motor
            </p>
          </div>
        </div>

        {/* Live status indicators and operator details */}
        <div className="flex flex-wrap items-center gap-6 font-mono text-[10px] text-slate-400">
          <div className="flex items-center gap-2 bg-[#060a12] px-3 py-1.5 border border-slate-800">
            <Clock className="w-3.5 h-3.5 text-cyber-cyan" />
            <span className="text-white uppercase">SYS_TIME: {currentTime}</span>
          </div>

          <div className="flex items-center gap-2 bg-[#060a12] px-3 py-1.5 border border-slate-800">
            <User className="w-3.5 h-3.5 text-cyber-cyan" />
            <span>OPERATOR:</span>
            <span className="text-white font-bold uppercase">{operator}</span>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-slate-400 hover:text-cyber-red border border-slate-800 hover:border-cyber-red/40 bg-slate-900/40 px-3 py-1.5 uppercase cursor-pointer transition-all duration-300"
            id="logout-btn"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </header>

      {/* Main Container Area */}
      <main className="flex-grow max-w-7xl w-full mx-auto p-6 space-y-6 relative z-10" id="main-content-layout">
        {/* Navigation Tabs Bar */}
        <div className="flex border-b border-slate-800 font-mono text-xs uppercase" id="navigation-tabs">
          <button
            onClick={() => setCurrentTab("plots")}
            className={`flex items-center gap-2 px-6 py-3.5 border-b-2 font-semibold cursor-pointer transition-all duration-200 ${
              currentTab === "plots"
                ? "border-cyber-cyan text-white bg-cyber-cyan/5 font-bold"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Activity className="w-4 h-4 text-cyber-cyan" />
            Sensor Telemetry Plots
          </button>
          <button
            onClick={() => setCurrentTab("diagnostics")}
            className={`flex items-center gap-2 px-6 py-3.5 border-b-2 font-semibold cursor-pointer transition-all duration-200 ${
              currentTab === "diagnostics"
                ? "border-cyber-cyan text-white bg-cyber-cyan/5 font-bold"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Brain className="w-4 h-4 text-cyber-cyan" />
            AI Predictive Diagnostics
          </button>
          <button
            onClick={() => setCurrentTab("repairs")}
            className={`flex items-center gap-2 px-6 py-3.5 border-b-2 font-semibold cursor-pointer transition-all duration-200 ${
              currentTab === "repairs"
                ? "border-cyber-cyan text-white bg-cyber-cyan/5 font-bold"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Wrench className="w-4 h-4 text-cyber-cyan" />
            History of Repairments
          </button>
        </div>

        {/* Tab Viewports Router */}
        <div id="tab-viewport" className="min-h-[400px]">
          <AnimatePresence mode="wait">
            {currentTab === "plots" && (
              <motion.div
                key="plots"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <TelemetryPlots
                  data={telemetry}
                  isLoading={isLoadingTelemetry}
                  onLoadGoogleSheet={handleLoadGoogleSheet}
                  sheetSource={sheetSource}
                  isSimulatingLive={isSimulatingLive}
                  onToggleSimulation={() => setIsSimulatingLive(!isSimulatingLive)}
                  activeSheetId={activeSheetId}
                />
              </motion.div>
            )}

            {currentTab === "diagnostics" && (
              <motion.div
                key="diagnostics"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <DiagnosticsPanel
                  telemetry={telemetry}
                  onTriggerDiagnostics={handleTriggerDiagnostics}
                  currentResult={diagnostics}
                  isAnalyzing={isAnalyzing}
                />
              </motion.div>
            )}

            {currentTab === "repairs" && (
              <motion.div
                key="repairs"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <RepairHistory
                  records={repairLogs}
                  onAddRecord={handleAddRepair}
                  onDeleteRecord={handleDeleteRepair}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Cyberpunk Status Footer */}
      <footer className="border-t border-slate-800 bg-[#060a12] py-4 px-6 text-center font-mono text-[10px] text-slate-600 uppercase flex flex-col sm:flex-row items-center justify-between gap-2 z-10" id="app-footer">
        <div className="flex items-center gap-2">
          <Terminal className="w-3.5 h-3.5 text-cyber-cyan" />
          <span>MOTORPULSE DIAGNOSTIC SYSTEMS v3.2.0</span>
        </div>
        <div>
          <span>CRAFTED FOR ADVANCED INDUSTRIAL PREDICTIVE MAINTENANCE MONITORING</span>
        </div>
      </footer>
    </div>
  );
}

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Shield, Key, User, Cpu, AlertTriangle } from "lucide-react";

interface LoginScreenProps {
  onLoginSuccess: (username: string) => void;
}

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    // Short artificial delay to mimic tech biometric/decryption check
    setTimeout(() => {
      if (username === "admin" && password === "1234") {
        onLoginSuccess("admin");
      } else {
        setError("AUTHENTICATION FAILED: ACCESS DENIED. CHECK SIGNATURE.");
        setIsSubmitting(false);
      }
    }, 800);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden bg-[#070b13]" id="login-container">
      {/* Dynamic tech grid background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#141b2d_1px,transparent_1px),linear-gradient(to_bottom,#141b2d_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-60"></div>

      {/* Cyber ambient glow bubbles */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyber-cyan/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyber-orange/5 rounded-full blur-3xl pointer-events-none"></div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md relative z-10"
        id="login-panel"
      >
        {/* Frame borders for tech aesthetic */}
        <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-cyber-cyan"></div>
        <div className="absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-2 border-cyber-cyan"></div>
        <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-2 border-cyber-cyan"></div>
        <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-cyber-cyan"></div>

        <div className="bg-[#0c1322]/90 backdrop-blur-xl border border-cyber-cyan/20 p-8 rounded-none shadow-[0_0_50px_rgba(6,182,212,0.15)]">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center p-3 bg-cyber-cyan/10 border border-cyber-cyan/30 rounded-none mb-3 relative">
              <Cpu className="w-8 h-8 text-cyber-cyan animate-pulse" />
              <div className="absolute -top-0.5 -left-0.5 w-1 h-1 bg-cyber-cyan"></div>
              <div className="absolute -bottom-0.5 -right-0.5 w-1 h-1 bg-cyber-cyan"></div>
            </div>
            
            <h1 className="font-display text-2xl font-bold tracking-wider text-white uppercase cyber-glow-cyan">
              MotorPulse AI
            </h1>
            <p className="font-mono text-xs text-cyber-cyan/60 uppercase tracking-widest mt-1">
              Industrial Predictive Maintenance Portal
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block font-mono text-xs uppercase text-slate-400 tracking-wider mb-2">
                Operator Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <User className="h-4 w-4 text-cyber-cyan/70" />
                </div>
                <input
                  type="text"
                  required
                  placeholder="admin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 bg-[#080d1a] border border-slate-800 text-white font-mono text-sm rounded-none focus:outline-none focus:border-cyber-cyan/60 focus:ring-1 focus:ring-cyber-cyan/30 transition-all placeholder:text-slate-600"
                  id="username-input"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block font-mono text-xs uppercase text-slate-400 tracking-wider">
                  Access Code
                </label>
                <span className="font-mono text-[10px] text-slate-600 uppercase">
                  Level 2 Clearance
                </span>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Key className="h-4 w-4 text-cyber-cyan/70" />
                </div>
                <input
                  type="password"
                  required
                  placeholder="••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 bg-[#080d1a] border border-slate-800 text-white font-mono text-sm rounded-none focus:outline-none focus:border-cyber-cyan/60 focus:ring-1 focus:ring-cyber-cyan/30 transition-all placeholder:text-slate-600"
                  id="password-input"
                />
              </div>
            </div>

            <AnimatePresence mode="wait">
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-cyber-red/10 border border-cyber-red/30 p-3 flex items-start gap-2"
                  id="login-error"
                >
                  <AlertTriangle className="w-4 h-4 text-cyber-red shrink-0 mt-0.5" />
                  <span className="font-mono text-[11px] text-cyber-red uppercase leading-relaxed tracking-wide">
                    {error}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={isSubmitting}
              className="relative w-full py-3 bg-cyber-cyan/10 hover:bg-cyber-cyan/20 border border-cyber-cyan/40 hover:border-cyber-cyan text-cyber-cyan font-mono text-xs font-semibold tracking-widest uppercase transition-all duration-300 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 overflow-hidden group"
              id="submit-login-btn"
            >
              {/* Button cyber slide effect */}
              <span className="absolute inset-0 w-full h-full bg-cyber-cyan/10 -translate-x-full group-hover:translate-x-0 transition-transform duration-300 ease-out"></span>
              
              <Shield className="w-4 h-4 relative z-10 shrink-0" />
              <span className="relative z-10">
                {isSubmitting ? "Decrypting Signature..." : "Initialize Session"}
              </span>
            </button>
          </form>

          {/* Cyber decoration/telemetry line */}
          <div className="mt-8 pt-4 border-t border-slate-800/60 flex justify-between font-mono text-[10px] text-slate-500 uppercase">
            <span>NODE: HOST-3000</span>
            <span>KEY: ROTOR_MTR_04</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

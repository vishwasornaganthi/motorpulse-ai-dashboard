import React, { useState } from "react";
import { motion } from "motion/react";
import { Wrench, Calendar, DollarSign, User, ShieldAlert, Plus, Layers, Trash2 } from "lucide-react";
import { RepairRecord } from "../types";

interface RepairHistoryProps {
  records: RepairRecord[];
  onAddRecord: (record: Omit<RepairRecord, "id">) => void;
  onDeleteRecord: (id: string) => void;
}

export default function RepairHistory({ records, onAddRecord, onDeleteRecord }: RepairHistoryProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [technician, setTechnician] = useState("");
  const [motorId, setMotorId] = useState("ROTOR_MTR_04");
  const [type, setType] = useState<RepairRecord["type"]>("Routine Lubrication");
  const [cost, setCost] = useState("");
  const [parts, setParts] = useState("");
  const [notes, setNotes] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!technician || !cost) return;

    onAddRecord({
      date,
      technician,
      motorId,
      type,
      cost: parseFloat(cost) || 0,
      partsReplaced: parts ? parts.split(",").map(p => p.trim()) : [],
      notes,
    });

    // Reset Form
    setTechnician("");
    setCost("");
    setParts("");
    setNotes("");
    setIsFormOpen(false);
  };

  const getRecordColor = (type: RepairRecord["type"]) => {
    switch (type) {
      case "Stator Rewinding":
      case "Bearing Replacement":
        return { border: "border-cyber-red/30", text: "text-cyber-red", bg: "bg-cyber-red/5" };
      case "Shaft Alignment":
      case "Cooling Fan Repair":
        return { border: "border-cyber-orange/30", text: "text-cyber-orange", bg: "bg-cyber-orange/5" };
      default:
        return { border: "border-cyber-cyan/30", text: "text-cyber-cyan", bg: "bg-cyber-cyan/5" };
    }
  };

  return (
    <div className="space-y-6" id="repair-history-container">
      {/* Header and Add button */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-[#0c1222]/80 border border-slate-800 p-6 rounded-none gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Wrench className="w-5 h-5 text-cyber-cyan" />
            Maintenance & Repair Registry
          </h2>
          <p className="font-mono text-[10px] text-slate-500 uppercase tracking-widest mt-0.5">
            Chronological log of physical interventions, windings rewires & bearings replacements
          </p>
        </div>

        <button
          onClick={() => setIsFormOpen(!isFormOpen)}
          className="bg-cyber-cyan/10 hover:bg-cyber-cyan/20 border border-cyber-cyan/30 hover:border-cyber-cyan text-cyber-cyan font-mono text-xs uppercase px-4 py-2.5 transition-all shrink-0 cursor-pointer flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          {isFormOpen ? "Cancel Registry" : "Log New Intervention"}
        </button>
      </div>

      {/* Slide-out or Drop-down Log Form */}
      {isFormOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#0c1324] border border-cyber-cyan/20 p-6 rounded-none relative"
          id="add-repair-form"
        >
          <div className="absolute top-0 right-10 bg-cyber-cyan/10 border-b border-x border-cyber-cyan/20 px-3 py-1 font-mono text-[9px] text-cyber-cyan uppercase">
            Add Intervention Report
          </div>
          <h3 className="font-display text-sm font-bold text-white uppercase tracking-wider mb-4">
            Record Motor Maintenance Event
          </h3>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block font-mono text-[10px] uppercase text-slate-400 tracking-wider mb-1.5">Intervention Date</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="block w-full px-3 py-2 bg-[#060a12] border border-slate-800 text-white font-mono text-xs rounded-none focus:outline-none focus:border-cyber-cyan/60"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase text-slate-400 tracking-wider mb-1.5">Lead Field Engineer</label>
              <input
                type="text"
                required
                placeholder="e.g. Robert Chen"
                value={technician}
                onChange={(e) => setTechnician(e.target.value)}
                className="block w-full px-3 py-2 bg-[#060a12] border border-slate-800 text-white font-mono text-xs rounded-none focus:outline-none focus:border-cyber-cyan/60"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase text-slate-400 tracking-wider mb-1.5">Motor Identification</label>
              <input
                type="text"
                required
                value={motorId}
                onChange={(e) => setMotorId(e.target.value)}
                className="block w-full px-3 py-2 bg-[#060a12] border border-slate-800 text-white font-mono text-xs rounded-none focus:outline-none focus:border-cyber-cyan/60"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase text-slate-400 tracking-wider mb-1.5">Intervention Classification</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as RepairRecord["type"])}
                className="block w-full px-3 py-2 bg-[#060a12] border border-slate-800 text-white font-mono text-xs rounded-none focus:outline-none focus:border-cyber-cyan/60"
              >
                <option value="Routine Lubrication">Routine Lubrication</option>
                <option value="Shaft Alignment">Shaft Alignment</option>
                <option value="Bearing Replacement">Bearing Replacement</option>
                <option value="Stator Rewinding">Stator Rewinding</option>
                <option value="Cooling Fan Repair">Cooling Fan Repair</option>
                <option value="General Overhaul">General Overhaul</option>
              </select>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase text-slate-400 tracking-wider mb-1.5">Intervention Cost ($ USD)</label>
              <input
                type="number"
                required
                placeholder="e.g. 450"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                className="block w-full px-3 py-2 bg-[#060a12] border border-slate-800 text-white font-mono text-xs rounded-none focus:outline-none focus:border-cyber-cyan/60"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase text-slate-400 tracking-wider mb-1.5">Components Replaced (Comma Separated)</label>
              <input
                type="text"
                placeholder="e.g. Ball Bearings, Rotor Seal"
                value={parts}
                onChange={(e) => setParts(e.target.value)}
                className="block w-full px-3 py-2 bg-[#060a12] border border-slate-800 text-white font-mono text-xs rounded-none focus:outline-none focus:border-cyber-cyan/60"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block font-mono text-[10px] uppercase text-slate-400 tracking-wider mb-1.5">Engineering Diagnosis Notes & Actions</label>
              <textarea
                placeholder="Details of coil winding heat, bearing vibration frequencies, and final shaft alignment laser measurements."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="block w-full px-3 py-2 bg-[#060a12] border border-slate-800 text-white font-mono text-xs rounded-none focus:outline-none focus:border-cyber-cyan/60"
              />
            </div>

            <div className="md:col-span-3 flex justify-end">
              <button
                type="submit"
                className="bg-cyber-cyan hover:bg-cyan-500 text-slate-950 font-mono text-xs uppercase font-bold px-6 py-2.5 cursor-pointer"
              >
                Commit Record
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Repair Timeline list */}
      <div className="space-y-4" id="repair-timeline">
        {records.length === 0 ? (
          <div className="bg-[#0c1222]/80 border border-slate-800 p-8 text-center font-mono text-xs text-slate-500 uppercase">
            No maintenance records registered for this asset.
          </div>
        ) : (
          records.map((record) => {
            const style = getRecordColor(record.type);
            return (
              <div
                key={record.id}
                className={`bg-[#0c1222]/80 border-l-4 ${style.border} border-y border-r border-slate-800 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 relative group`}
              >
                <div className="space-y-2 flex-grow">
                  {/* Title and date row */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`font-display text-sm font-bold uppercase tracking-wide ${style.text}`}>
                      {record.type}
                    </span>
                    <span className="font-mono text-[9px] bg-slate-800/60 text-slate-400 px-2 py-0.5 rounded-none uppercase flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-cyber-cyan" />
                      {record.date}
                    </span>
                    <span className="font-mono text-[9px] bg-slate-800/60 text-slate-400 px-2 py-0.5 rounded-none uppercase flex items-center gap-1">
                      <Layers className="w-3 h-3 text-cyber-orange" />
                      ASSET: {record.motorId}
                    </span>
                  </div>

                  {/* Diagnoses Notes */}
                  <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
                    {record.notes}
                  </p>

                  {/* Components replaced and metadata */}
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[10px] text-slate-400 pt-1">
                    <div className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-cyber-cyan" />
                      ENGINEER: <span className="text-white">{record.technician}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <DollarSign className="w-3.5 h-3.5 text-cyber-green" />
                      TOTAL COST: <span className="text-cyber-green font-bold">${record.cost.toLocaleString()} USD</span>
                    </div>
                    {record.partsReplaced.length > 0 && (
                      <div className="flex items-center gap-1 flex-wrap">
                        <span className="text-slate-500">PARTS:</span>
                        {record.partsReplaced.map((part, idx) => (
                          <span key={idx} className="bg-[#060a12] border border-slate-800 text-[9px] text-cyber-cyan px-1.5 py-0.5 rounded-none uppercase">
                            {part}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions / Delete */}
                <button
                  onClick={() => onDeleteRecord(record.id)}
                  className="absolute top-4 right-4 md:relative md:top-auto md:right-auto text-slate-600 hover:text-cyber-red p-2 opacity-0 group-hover:opacity-100 md:opacity-40 hover:opacity-100 transition-opacity cursor-pointer duration-200"
                  title="Remove Maintenance Entry"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export interface TelemetryDataPoint {
  time: string;
  voltage: number;
  current: number;
  temperature: number;
  vibration: number;
}

export interface DiagnosticResult {
  healthScore: number;
  riskLevel: "Low" | "Medium" | "High";
  timeToFailureHours: number;
  anomalies: string[];
  recommendations: string[];
  expertSummary: string;
}

export interface RepairRecord {
  id: string;
  date: string;
  technician: string;
  motorId: string;
  type: "Routine Lubrication" | "Shaft Alignment" | "Bearing Replacement" | "Stator Rewinding" | "Cooling Fan Repair" | "General Overhaul";
  cost: number;
  partsReplaced: string[];
  notes: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  username: string | null;
}

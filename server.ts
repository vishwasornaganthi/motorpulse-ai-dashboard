import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK lazily to prevent crash if key is missing on startup
let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Generate realistic synthetic motor data as a fallback / default demo
function generateSyntheticData(): any[] {
  const data = [];
  const baseTime = Date.now();
  
  // Create 50 data points spanning some hours
  for (let i = 0; i < 50; i++) {
    const timeOffset = i * 10 * 60 * 1000; // 10 minute intervals
    const timestamp = new Date(baseTime - (49 - i) * 10 * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    // Add some interesting failure pattern towards the end of the telemetry
    let anomalyFactor = 1.0;
    if (i > 38) {
      // Motor starting to overheat and vibrate more after point 38
      anomalyFactor = 1.0 + (i - 38) * 0.08;
    }
    
    const voltage = parseFloat((230 + Math.sin(i / 2) * 3 + (Math.random() - 0.5) * 1.5).toFixed(1));
    const current = parseFloat((12.5 + Math.cos(i / 3) * 0.5 + (i > 38 ? (i - 38) * 0.4 : 0) + (Math.random() - 0.5) * 0.4).toFixed(2));
    const temperature = parseFloat((54.2 + (i > 35 ? (i - 35) * 2.8 : Math.sin(i / 5) * 2) + (Math.random() - 0.5) * 0.8).toFixed(1));
    const vibration = parseFloat((1.6 + (i > 38 ? (i - 38) * 0.32 : Math.sin(i / 4) * 0.2) + (Math.random() - 0.5) * 0.15).toFixed(2));
    
    data.push({
      time: timestamp,
      voltage,
      current,
      temperature,
      vibration,
    });
  }
  return data;
}

// Helper to parse Google Sheets CSV contents
function parseCSV(csvText: string): any[] {
  const lines = csvText.split(/\r?\n/);
  if (lines.length < 2) return [];

  // Parse headers
  const headers = lines[0].split(",").map(h => h.trim().toLowerCase());
  
  // Find column indices
  const timeIdx = headers.findIndex(h => h.includes("time") || h.includes("timestamp") || h.includes("date"));
  const currentIdx = headers.findIndex(h => h.includes("current") || h.includes("amp") || h.includes("ampere"));
  const voltageIdx = headers.findIndex(h => h.includes("voltage") || h.includes("volt"));
  const tempIdx = headers.findIndex(h => h.includes("temp") || h.includes("temperature"));
  const vibIdx = headers.findIndex(h => h.includes("vibr") || h.includes("vibration"));

  const dataPoints: any[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    // Split by comma, handling potential quotes if needed, but standard sensor sheets are plain CSV
    const cols = line.split(",").map(c => c.replace(/^["']|["']$/g, "").trim());
    if (cols.length < Math.max(timeIdx, currentIdx, voltageIdx, tempIdx, vibIdx) + 1) {
      continue;
    }

    const time = timeIdx !== -1 ? cols[timeIdx] : `Pt ${i}`;
    const current = currentIdx !== -1 ? parseFloat(cols[currentIdx]) : 10;
    const voltage = voltageIdx !== -1 ? parseFloat(cols[voltageIdx]) : 230;
    const temperature = tempIdx !== -1 ? parseFloat(cols[tempIdx]) : 50;
    const vibration = vibIdx !== -1 ? parseFloat(cols[vibIdx]) : 1.5;

    if (!isNaN(current) && !isNaN(voltage) && !isNaN(temperature) && !isNaN(vibration)) {
      dataPoints.push({
        time,
        current,
        voltage,
        temperature,
        vibration,
      });
    }
  }

  return dataPoints;
}

// 1. Google Sheets CSV Fetch Proxy
app.get("/api/sheets", async (req, res) => {
  let sheetUrl = (req.query.sheetUrl as string) || "";
  let sheetId = (req.query.sheetId as string) || "";

  // =========================================================================
  // HARDCODE YOUR GOOGLE SHEET URL HERE:
  // Paste your public Google Sheet URL below. Make sure the sheet is shared
  // as "Anyone with the link can view".
  // =========================================================================
  const CONFIG_GOOGLE_SHEET_URL = process.env.GOOGLE_SHEET_URL || "https://docs.google.com/spreadsheets/d/1g-zO38zC9uH06yW6eW9g8bW4-F62_P6bM6mH2991eAc/edit";

  // If no specific sheet URL was provided in the query parameters, use the hardcoded/env configuration
  if (!sheetUrl && !sheetId && CONFIG_GOOGLE_SHEET_URL) {
    sheetUrl = CONFIG_GOOGLE_SHEET_URL;
  }

  // If no URL is set at all, serve the synthetic demo data
  if (!sheetUrl && !sheetId) {
    return res.json({
      success: true,
      source: "synthetic_demo",
      data: generateSyntheticData()
    });
  }

  let targetId = sheetId;
  if (sheetUrl) {
    // Extract ID from URL: e.g. /spreadsheets/d/1234abcd/edit...
    const match = sheetUrl.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    if (match && match[1]) {
      targetId = match[1];
    }
  }

  if (!targetId) {
    // If query parameters failed to extract ID
    if (req.query.sheetUrl) {
      return res.status(400).json({
        success: false,
        message: "Could not extract a valid Google Sheet ID from the provided URL/ID."
      });
    } else {
      // Fallback gracefully to synthetic data if default url parsing fails
      return res.json({
        success: true,
        source: "synthetic_demo",
        data: generateSyntheticData()
      });
    }
  }

  try {
    // Construct public export CSV URL
    const csvUrl = `https://docs.google.com/spreadsheets/d/${targetId}/gviz/tq?tqx=out:csv`;
    const response = await fetch(csvUrl);
    
    if (!response.ok) {
      throw new Error(`Google Sheets responded with status ${response.status}`);
    }

    const csvText = await response.text();
    const parsed = parseCSV(csvText);

    if (parsed.length === 0) {
      throw new Error("Sheet fetched successfully, but parsed 0 valid data rows.");
    }

    res.json({
      success: true,
      source: "google_sheets",
      sheetId: targetId,
      data: parsed
    });
  } catch (error: any) {
    console.error("Error fetching Google Sheet:", error);
    
    // If we're loading the default configured sheet and it fails (e.g. invalid URL, offline, permissions),
    // fallback gracefully to synthetic data so the site is never broken on boot.
    if (!req.query.sheetUrl && !req.query.sheetId) {
      console.log("Configured Google Sheet fetch failed; falling back to synthetic generator.");
      return res.json({
        success: true,
        source: "synthetic_demo_fallback",
        data: generateSyntheticData(),
        message: `Failed to load configured sheet: ${error.message}`
      });
    }

    res.status(500).json({
      success: false,
      message: `Failed to fetch or parse the Google Sheet. Make sure the sheet is 'Anyone with link can view' (Public). Error: ${error.message}`
    });
  }
});

// 2. Gemini AI Predictive Maintenance Diagnostics
app.post("/api/predictive-analysis", async (req, res) => {
  const { telemetry } = req.body;

  if (!telemetry || !Array.isArray(telemetry) || telemetry.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Telemetry dataset is required for AI predictive maintenance diagnosis."
    });
  }

  // Slice last 10 points to avoid overwhelming prompt size while providing enough trends
  const trendSample = telemetry.slice(-12);

  const prompt = `
    Analyze the following industrial induction motor sensor telemetry stream to perform predictive maintenance diagnostics.
    
    The motor telemetry stream (last 12 readings):
    ${JSON.stringify(trendSample, null, 2)}
    
    Evaluate the parameters according to standard motor operational bounds:
    - Temperature (Celsius): Normal (<65°C), Caution (65-80°C), Critical (>80°C)
    - Vibration (mm/s RMS): Normal (<2.5 mm/s), Caution (2.5-4.5 mm/s), Critical (>4.5 mm/s)
    - Current (Amps): Nominal current is ~12A. Phase imbalance or sudden rising spikes indicate winding faults or severe load friction.
    - Voltage (Volts): Rated voltage is 230V. Fluctuations greater than +/- 10% can cause issues.
    
    Formulate a structured diagnosis:
    1. Overall health score (0 to 100).
    2. Primary risk level ("Low", "Medium", "High").
    3. Estimated Time-To-Failure (TTF) in hours (use 9999 for indefinite / normal operation).
    4. Detected anomalies list.
    5. Recommended proactive maintenance action steps.
    6. Expert summary rationale explaining the trend analysis.
  `;

  try {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            healthScore: {
              type: Type.INTEGER,
              description: "Numeric score from 0 (failed) to 100 (perfect health)."
            },
            riskLevel: {
              type: Type.STRING,
              description: "One of: 'Low', 'Medium', 'High'."
            },
            timeToFailureHours: {
              type: Type.INTEGER,
              description: "Estimated hours before serious failure. Use 9999 if motor is healthy."
            },
            anomalies: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of identified anomalies in the data (e.g. 'Vibration spike', 'Temperature rise')."
            },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Concrete maintenance steps the technician should take."
            },
            expertSummary: {
              type: Type.STRING,
              description: "Detailed description of what is happening in the data and why the diagnosis was made."
            }
          },
          required: ["healthScore", "riskLevel", "timeToFailureHours", "anomalies", "recommendations", "expertSummary"]
        }
      }
    });

    const diagnosis = JSON.parse(response.text || "{}");
    res.json({
      success: true,
      diagnosis
    });
  } catch (error: any) {
    console.error("Gemini diagnostics failed:", error);
    
    // Provide a neat fallback diagnostic so the app doesn't crash if API keys are not set up or fail
    const isTempHigh = trendSample.some(p => p.temperature > 75);
    const isVibHigh = trendSample.some(p => p.vibration > 3.5);
    
    let healthScore = 95;
    let riskLevel = "Low";
    let timeToFailureHours = 9999;
    const anomalies = [];
    const recommendations = ["Perform scheduled visual inspection during normal shift change."];
    let expertSummary = "Telemetry is within rated operational margins. Standard thermal dissipation and rotor dynamic balance are steady.";

    if (isTempHigh || isVibHigh) {
      healthScore = isTempHigh && isVibHigh ? 42 : 68;
      riskLevel = isTempHigh && isVibHigh ? "High" : "Medium";
      timeToFailureHours = isTempHigh && isVibHigh ? 36 : 140;
      
      if (isTempHigh) {
        anomalies.push("Elevated winding temperature (thermal threshold warning)");
        recommendations.push("Verify auxiliary fan operation and clear ambient ventilation grilles.");
      }
      if (isVibHigh) {
        anomalies.push("Harmonic amplitude vibration surge");
        recommendations.push("Inspect mounting bolt torques and perform shaft alignment laser testing.");
      }
      expertSummary = `Heuristic Diagnostics: Motor is demonstrating abnormal telemetry profiles. ${isTempHigh ? "Thermal dissipation is degraded." : ""} ${isVibHigh ? "Vibration velocity exceeds grade ISO 10816 limits." : ""} Prompt scheduling of visual alignment and lubrication is recommended.`;
    }

    res.json({
      success: true,
      fallback: true,
      diagnosis: {
        healthScore,
        riskLevel,
        timeToFailureHours,
        anomalies,
        recommendations,
        expertSummary
      }
    });
  }
});

// Vite middleware integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`MotorPulse Backend Server listening on http://localhost:${PORT}`);
  });
}

startServer();

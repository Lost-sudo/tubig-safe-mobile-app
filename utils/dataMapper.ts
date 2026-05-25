import { SensorReading, WaterStatus } from "@/store/useSensorStore";

export interface SensorDataJSON {
  temperature: number;
  ph: number;
  tds: number;
}

export const calculateStatus = (data: SensorDataJSON): WaterStatus => {
  const percentage = calculateWaterQualityPercentage(data);
  return getQualityLabel(percentage) as WaterStatus;
};

export const getQualityLabel = (percentage: number): string => {
  if (percentage >= 80) return "safe";
  if (percentage >= 50) return "warning";
  return "danger";
};

export const calculateWaterQualityPercentage = (
  data: SensorDataJSON,
): number => {
  // === HARD DISQUALIFIERS — instant 0 ===
  // Cement/alkaline water: pH > 9.5 or < 5.5
  if (data.ph > 9.5 || data.ph < 5.5) return 0;
  // Extremely high TDS (contaminated/mineral-laden water)
  if (data.tds > 1200) return 0;
  // Dangerous temperature
  if (data.temperature > 45 || data.temperature < 5) return 0;

  // === TEMPERATURE SCORE (weight: 20%) ===
  const tempScore = (): number => {
    if (data.temperature >= 20 && data.temperature <= 30) return 1;
    if (data.temperature >= 10 && data.temperature < 20)
      return 0.5 + ((data.temperature - 10) / 10) * 0.5;
    if (data.temperature > 30 && data.temperature <= 45)
      return 0.5 - ((data.temperature - 30) / 15) * 0.5;
    return 0;
  };

  // === pH SCORE (weight: 40%) — most critical for cement detection ===
  const phScore = (): number => {
    if (data.ph >= 6.5 && data.ph <= 8.5) return 1; // WHO ideal range
    if (data.ph >= 6.0 && data.ph < 6.5) return 0.7; // slightly acidic
    if (data.ph > 8.5 && data.ph <= 9.0) return 0.7; // slightly alkaline
    if (data.ph >= 5.5 && data.ph < 6.0) return 0.3; // concerning
    if (data.ph > 9.0 && data.ph <= 9.5) return 0.3; // concerning (pre-cement range)
    return 0; // already caught by disqualifier
  };

  // === TDS SCORE (weight: 40%) — critical for dissolved contaminants ===
  const tdsScore = (): number => {
    if (data.tds <= 300) return 1; // WHO ideal
    if (data.tds <= 600) return 0.8; // acceptable
    if (data.tds <= 900) return 0.5; // poor
    if (data.tds <= 1200) return 0.2; // very poor (caught by disqualifier above 1200)
    return 0;
  };

  // Weighted average: pH and TDS are 2x more important than temperature
  const weightedScore = tempScore() * 0.2 + phScore() * 0.4 + tdsScore() * 0.4;

  return Math.round(weightedScore * 100);
};

export const mapWiFiToSensorReading = (data: SensorDataJSON): SensorReading => {
  return {
    ...data,
    status: calculateStatus(data),
    timestamp: new Date().toISOString(),
  };
};

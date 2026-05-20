import { SensorReading, WaterStatus } from '@/store/useSensorStore';

export interface SensorDataJSON {
  temperature: number;
  ph: number;
  tds: number;
  turbidity: number;
}

export const calculateStatus = (data: SensorDataJSON): WaterStatus => {
  const isTempSafe = data.temperature >= 20 && data.temperature <= 30;
  const isPhSafe = data.ph >= 6.5 && data.ph <= 8.5;
  const isTdsSafe = data.tds < 500;
  const isTurbiditySafe = data.turbidity < 5;

  if (isTempSafe && isPhSafe && isTdsSafe && isTurbiditySafe) {
    return 'safe';
  }

  // Warning if only one parameter is slightly off (example logic)
  // Danger if pH is extreme or TDS/Turbidity are very high
  if (data.ph < 5.0 || data.ph > 10.0 || data.tds > 1000 || data.turbidity > 20) {
    return 'danger';
  }

  return 'warning';
};

export const getQualityLabel = (percentage: number): string => {
  if (percentage >= 80) return 'safe';
  if (percentage >= 50) return 'warning';
  return 'danger';
};

export const calculateWaterQualityPercentage = (data: SensorDataJSON): number => {
  const tempScore = () => {
    if (data.temperature >= 20 && data.temperature <= 30) return 1;
    if (data.temperature < 20) return Math.max(0, data.temperature / 20);
    return Math.max(0, (50 - data.temperature) / 20);
  };

  const phScore = () => {
    if (data.ph >= 6.5 && data.ph <= 8.5) return 1;
    if (data.ph < 6.5) return Math.max(0, data.ph / 6.5);
    return Math.max(0, (14 - data.ph) / 5.5);
  };

  const tdsScore = () => {
    if (data.tds <= 500) return 1;
    if (data.tds <= 1000) return 1 - ((data.tds - 500) / 500) * 0.5;
    if (data.tds <= 2000) return 0.5 - ((data.tds - 1000) / 1000) * 0.5;
    return 0;
  };

  const turbidityScore = () => {
    if (data.turbidity <= 5) return 1;
    if (data.turbidity <= 20) return 1 - ((data.turbidity - 5) / 15) * 0.5;
    if (data.turbidity <= 50) return 0.5 - ((data.turbidity - 20) / 30) * 0.5;
    return 0;
  };

  const average = (tempScore() + phScore() + tdsScore() + turbidityScore()) / 4;
  return Math.round(average * 100);
};

export const mapWiFiToSensorReading = (data: SensorDataJSON): SensorReading => {
  return {
    ...data,
    status: calculateStatus(data),
    timestamp: new Date().toISOString(),
  };
};




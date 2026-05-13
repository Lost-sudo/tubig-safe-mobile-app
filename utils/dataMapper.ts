import { SensorReading, WaterStatus } from '@/store/useSensorStore';

export interface BLEPacket {
  t: number; // temp
  p: number; // ph
  d: number; // tds
  u: number; // turbidity
  s: number; // status code
  b: number; // battery
}

const statusMap: Record<number, WaterStatus> = {
  1: 'safe',
  2: 'warning',
  3: 'danger',
};

export const mapBLEToSensorReading = (packet: BLEPacket): SensorReading => {
  return {
    temperature: packet.t,
    ph: packet.p,
    tds: packet.d,
    turbidity: packet.u,
    status: statusMap[packet.s] || 'warning',
    timestamp: new Date().toISOString(),
  };
};

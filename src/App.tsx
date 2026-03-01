import { useEffect, useState } from "react";
import { CurrentStatus } from "./components/CurrentStatus";
import { ElevatorAnimation } from "./components/ElevatorAnimation";
import { AnomalyStatus } from "./components/AnomalyStatus";
import { TripHistory } from "./components/TripHistory";
import { firebase } from "./firebase";

export interface Trip {
  id: string;
  fromFloor: number;
  toFloor: number;
  timestamp: Date;
}

export interface Anomaly {
  id: string;
  type: string;
  description: string;
  timestamp: Date;
  severity: "normal" | "warning" | "critical";
}

export interface ElevatorStatus {
  currentFloor: number;
  isMoving: boolean;
  direction?: "up" | "down";
  door: {
    isMoving: boolean;
    direction: 'opening' | 'closing' | 'idle';
  }
}

export type SensorId =
  | "acceleration"
  | "gyroscope"
  | "magnetic"
  | "pressure"
  | "temperature";

type HistoryPoint = {
  timestamp: Date;
  value: number;
  direction?: string;
};

const isSensorId = (t: string): t is SensorId =>
  t === "acceleration" ||
  t === "gyroscope" ||
  t === "magnetic" ||
  t === "pressure" ||
  t === "temperature";

export default function App() {
  const [status, setStatus] = useState<ElevatorStatus>({
    currentFloor: 2,
    isMoving: false,
    door: {
      isMoving: false,
      direction: 'idle',
    },
  });

  const [trips, setTrips] = useState<Trip[]>([]);
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [hasAnomaly, setHasAnomaly] = useState(false);

  const [readings, setReadings] = useState<Record<string, number>>({});
  const [lastKnownReadings, setLastKnownReadings] = useState<Record<string, number>>({});

  const [sensorHistory, setSensorHistory] = useState<Record<SensorId, HistoryPoint[]>>({
    acceleration: [],
    gyroscope: [],
    magnetic: [],
    pressure: [],
    temperature: [],
  });

  const [activeAnomalies, setActiveAnomalies] = useState<Record<string, Anomaly["severity"]>>({});
  const [anomalyOverrides, setAnomalyOverrides] = useState<Record<string, number>>({});
  const prevFloorRef = { current: null as number | null };
  const tripStartRef = { current: null as number | null };
  const stopTimerRef = { current: null as number | null };

  useEffect(() => {
    let unsubFloor: (() => void) | null = null;
    let unsubSensors: (() => void) | null = null;
    let unsubAnomalies: (() => void) | null = null;
    let unsubDoor: (() => void) | null = null;

    let seenAnomalyIds = new Set<string>();
    let anomalyTimer: number | null = null;

    let currentKey: string | null = null;
    let prevFloor: number | null = null;
    let tripStartFloor: number | null = null;
    let stopTimer: number | null = null;

    const subscribeToKey = (key: string) => {
      unsubAnomalies?.();
      unsubSensors?.();
      unsubFloor?.();
      unsubDoor?.();

      if (anomalyTimer != null) window.clearTimeout(anomalyTimer);
      if (stopTimer != null) window.clearTimeout(stopTimer);

      // better safe than sorry :/ Resets only when a new key is detected, so it won't reset the trip if the elevator goes idle for a bit
      seenAnomalyIds = new Set<string>();
      setHasAnomaly(false);
      setActiveAnomalies({});
      setAnomalyOverrides({});

      /* prevFloor = null;
      tripStartFloor = null;
      stopTimer = null; */

      prevFloor = prevFloor ?? status.currentFloor;
      stopTimer = null;

      const anomaliesRoute = `sensorData/${key}/anomalies`;

      type GatewayAnomaly = {
        type?: string;
        value?: number | string;
        timestamp?: number;
        direction?: string;
        score?: number;
        ML?: { deviation?: number };
        ml?: { deviation?: number };
        cloud?: {
          severity?: "info" | "warning" | "critical" | "unknown";
          riskScore?: number | null;
          modelVersion?: string;
          updatedAt?: number;
        };
      };

      unsubAnomalies = firebase.subscribe<Record<string, GatewayAnomaly> | null>(
        anomaliesRoute,
        (obj) => {
          if (!obj) return;
          for (const [id, a] of Object.entries(obj)) {
            const uniqueId = `${key}:${id}`;

            const type = a.type ?? "unknown";

            const cloudSeverity = a.cloud?.severity;
            const mappedSeverity: Anomaly["severity"] =
              cloudSeverity === "critical"
                ? "critical"
                : cloudSeverity === "warning"
                  ? "warning"
                  : "normal";

            if (isSensorId(type) && cloudSeverity) {
              setActiveAnomalies((prev) => ({ ...prev, [type]: mappedSeverity }));
              setAnomalies((prev) =>
                prev.map((x) => (x.id === uniqueId ? { ...x, severity: mappedSeverity } : x))
              );
            }

            if (seenAnomalyIds.has(uniqueId)) continue;
            seenAnomalyIds.add(uniqueId);

            const rawVal = a.value;
            const val = typeof rawVal === "number" ? rawVal : rawVal != null ? Number(rawVal) : null;

            const deviation = a.ML?.deviation ?? a.ml?.deviation;

            if (isSensorId(type) && val != null && !Number.isNaN(val)) {
              setSensorHistory((prev) => {
                const point: HistoryPoint = {
                  timestamp: new Date(),
                  value: val,
                  ...(type === "acceleration" && a.direction ? { direction: a.direction } : {}),
                };

                const next = [point, ...prev[type]];
                return { ...prev, [type]: next.slice(0, 5) };
              });

              setAnomalyOverrides((prev) => ({ ...prev, [type]: val }));
            }

            const descParts = [
              val != null && !Number.isNaN(val) ? `Value: ${val}` : null,
              deviation != null ? `Deviation: ${deviation}` : null,
            ].filter(Boolean);

            const newAnomaly: Anomaly = {
              id: uniqueId,
              type,
              description: descParts.join(" | ") || "Anomaly detected",
              timestamp: new Date(),
              severity: mappedSeverity,
            };

            setActiveAnomalies((prev) => ({ ...prev, [type]: mappedSeverity }));
            setAnomalies((prev) => [newAnomaly, ...prev].slice(0, 5));

            setHasAnomaly(true);
            if (anomalyTimer != null) window.clearTimeout(anomalyTimer);
            anomalyTimer = window.setTimeout(() => setHasAnomaly(false), 3000);
          }
        }
      );

      const sensorsRoute = `sensorData/${key}/sensors`;

      type SensorTree = Record<string, { value?: number | string }>;

      unsubSensors = firebase.subscribe<SensorTree | null>(sensorsRoute, (tree) => {
        if (!tree) return;

        const read = (name: string) => {
          const raw = tree?.[name]?.value;
          const n = typeof raw === "number" ? raw : raw != null ? Number(raw) : NaN;
          return Number.isNaN(n) ? null : n;
        };

        const nextReadings: Record<string, number> = {};
        for (const name of ["acceleration", "gyroscope", "magnetic", "pressure", "temperature"] as const) {
          const v = read(name);
          if (v != null) nextReadings[name] = v;
        }

        setReadings(nextReadings);

        setLastKnownReadings((prev) => ({ ...prev, ...nextReadings }));
      });

      const doorRoute = `sensorData/${key}/status/elevator/door`;

      unsubDoor = firebase.subscribe<string | null>(doorRoute, (doorVal) => {
        if (!doorVal) return;

        const door = doorVal.toLowerCase();

        setStatus((prev) => ({
          ...prev,
          door: {
            ...prev.door,
            // map RTDB "static" -> UI "idle"
            direction:
              door === "opening" ? "opening" :
                door === "closing" ? "closing" :
                  "idle",
            isMoving: door === "opening" || door === "closing",
          },
        }));
      });

      const floorRoute = `sensorData/${key}/status/elevator/floor`;

      unsubFloor = firebase.subscribe<number | string | null>(floorRoute, (floorVal) => {
        if (floorVal == null) return;
        const f = typeof floorVal === "number" ? floorVal : Number(floorVal);
        if (Number.isNaN(f)) return;

        const fromFloor = prevFloorRef.current;

        const direction =
          fromFloor == null ? undefined :
            f > fromFloor ? "up" :
              f < fromFloor ? "down" :
                undefined;

        if (direction && tripStartRef.current == null && fromFloor != null) {
          tripStartRef.current = fromFloor;
        }

        prevFloorRef.current = f;

        setStatus((prev) => ({
          ...prev,
          currentFloor: f,
          isMoving: !!direction,
          direction: direction ?? prev.direction,
        }));

        if (stopTimerRef.current != null) window.clearTimeout(stopTimerRef.current);
        stopTimerRef.current = window.setTimeout(() => {
          setStatus((prev) => ({ ...prev, isMoving: false, direction: undefined }));

          if (tripStartRef.current != null && tripStartRef.current !== f) {
            const newTrip: Trip = {
              id: Date.now().toString(),
              fromFloor: tripStartRef.current,
              toFloor: f,
              timestamp: new Date(),
            };
            setTrips((prevTrips) => [newTrip, ...prevTrips].slice(0, 5));
          }
          tripStartRef.current = null;
        }, 1500);
      });
    };

    // FOR TESTING PURPOSES ONLY - REMOVE IN PRODUCTION
    const debugKey = new URLSearchParams(window.location.search).get("key");

    const startWithKey = (key: string) => {
      if (key === currentKey) return;
      currentKey = key;
      subscribeToKey(key);
    };

    if (debugKey) {
      startWithKey(debugKey);

      return () => {
        unsubFloor?.();
        unsubSensors?.();
        unsubAnomalies?.();
        if (stopTimer != null) window.clearTimeout(stopTimer);
        if (anomalyTimer != null) window.clearTimeout(anomalyTimer);
      };
    }

    const unsubLatest = firebase.subscribeLatestChild<any>("sensorData", (latestKey) => {
      if (latestKey === currentKey) return;
      currentKey = latestKey;
      subscribeToKey(latestKey);
    });

    return () => {
      unsubLatest();
      unsubFloor?.();
      unsubDoor?.();
      unsubSensors?.();
      unsubAnomalies?.();
      if (stopTimer != null) window.clearTimeout(stopTimer);
      if (anomalyTimer != null) window.clearTimeout(anomalyTimer);
    };
  }, []);

  return (
    <div className="h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white overflow-hidden flex flex-col">
      <div className="max-w-[1600px] mx-auto w-full flex flex-col h-full p-4">
        <div className="mb-4 flex-shrink-0">
          <h1 className="text-3xl font-bold mb-1 bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
            Elevator IoT Monitor
          </h1>
          <p className="text-slate-400 text-sm">Real-time monitoring and diagnostics</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 flex-1 overflow-hidden">
          <div className="lg:col-span-1 flex flex-col gap-4 h-full">
            <CurrentStatus status={status} />
            <ElevatorAnimation status={status} />
          </div>

          <div className="lg:col-span-2 flex flex-col gap-4 h-full overflow-hidden">
            <AnomalyStatus
              readings={readings}
              sensorHistory={sensorHistory}
              activeAnomalies={activeAnomalies}
              anomalyOverrides={anomalyOverrides}
              lastKnownReadings={lastKnownReadings}
            />
            <TripHistory trips={trips} />
          </div>
        </div>
      </div>
    </div>
  );
}
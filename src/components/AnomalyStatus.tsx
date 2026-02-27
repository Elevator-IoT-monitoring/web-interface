import { useState } from "react";
import { ChevronDown, Rotate3D, Thermometer, Gauge, Timer, Magnet } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { SensorId } from "../App";

interface AnomalyMonitor {
  id: string;
  type: string;
  icon: React.ReactNode;
  status: "normal" | "warning" | "critical";
  statusText: string;
  history: AnomalyHistoryItem[];
}

interface AnomalyHistoryItem {
  timestamp: Date;
  value: string;
  status: "normal" | "warning" | "critical";
}

type HistoryPoint = {
  timestamp: Date;
  value: number;
  direction?: string;
};

interface AnomalyStatusProps {
  readings: Record<string, number>;
  sensorHistory: Record<SensorId, HistoryPoint[]>;
  activeAnomalies: Record<string, "normal" | "warning" | "critical">;
  anomalyOverrides?: Record<string, number>;
  lastKnownReadings: Record<string, number>;
}

export function AnomalyStatus({
  readings,
  sensorHistory,
  activeAnomalies,
  anomalyOverrides,
  lastKnownReadings,
}: AnomalyStatusProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // We don't really need this but it's here as a backup logic. Can delete it if we ONLY want to rely on the gateway to send anomaly data.
  /*const rules = {
    temperature: { warn: 28, crit: 35 },
    pressure: { warn: 102000, crit: 103000 },
    gyroscope: { warn: 10, crit: 20 },
    magnetic: { warn: 50, crit: 80 },
    acceleration: { warn: 1200, crit: 1600 },
  } as const;*/

  const getReadingStatus = (
    id: SensorId
  ): { status: "normal" | "warning" | "critical"; text: string } => {
    const forced = activeAnomalies?.[id];
    if (forced && forced !== "normal") {
      return { status: forced, text: forced === "critical" ? "CRITICAL" : "ANOMALY" };
    }

    const override = anomalyOverrides?.[id];
    const current = readings?.[id];
    const fallback = lastKnownReadings?.[id];
    const v = override ?? current ?? fallback;

    if (v == null) return { status: "normal", text: "NO DATA" };
    return { status: "normal", text: "NORMAL" };
  };

  const formatValueWithUnit = (id: string, v: number) => {
    switch (id) {
      case "temperature":
        return `${v.toFixed(1)} °C`;
      case "pressure":
        return `${(v / 1000).toFixed(1)} kPa`; // DB is Pa
      case "acceleration":
        return `${(v * 0.00980665).toFixed(3)} m/s²`; // milli-g
      case "gyroscope":
        return `${v.toFixed(3)} deg/s`;
      case "magnetic":
        return `${v.toFixed(3)} µT`;
      default:
        return `${v}`;
    }
  };

  const formatReading = (monitorId: string) => {
    const override = anomalyOverrides?.[monitorId];
    if (override != null) return formatValueWithUnit(monitorId, override);

    const current = readings?.[monitorId];
    if (current != null) return formatValueWithUnit(monitorId, current);

    const fallback = lastKnownReadings?.[monitorId];
    if (fallback != null) return formatValueWithUnit(monitorId, fallback);

    return "—";
  };

  // Define all anomaly monitors
  const monitors: AnomalyMonitor[] = ([
    {
      id: "acceleration",
      type: "ACCELERATION",
      icon: <Gauge className="w-5 h-5" />,
    },
    {
      id: "temperature",
      type: "TEMPERATURE",
      icon: <Thermometer className="w-5 h-5" />,
    },
    {
      id: "magnetic",
      type: "MOTOR MAGNETIC FIELD",
      icon: <Magnet className="w-5 h-5" />,
    },
    {
      id: "pressure",
      type: "PRESSURE LEVEL",
      icon: <Timer className="w-5 h-5" />,
    },
    {
      id: "gyroscope",
      type: "GYROSCOPE",
      icon: <Rotate3D className="w-5 h-5" />,
    },
  ] as const).map((base) => {
    const st = getReadingStatus(base.id as SensorId);

    return {
      ...base,
      status: st.status,
      statusText: st.text,
      history: (sensorHistory[base.id as SensorId] ?? []).map((p) => ({
        timestamp: p.timestamp,
        value:
          base.id === "acceleration" && p.direction
            ? `${formatValueWithUnit(base.id, p.value)} (${p.direction.toUpperCase()})`
            : formatValueWithUnit(base.id, p.value),
        status: st.status,
      })),
    };
  });

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const getStatusColors = (status: string) => {
    switch (status) {
      case "critical":
        return {
          border: "border-red-500/60",
          bg: "bg-red-950/20",
          text: "text-red-400",
          iconBg: "bg-red-500/10",
          iconBorder: "border-red-500/40",
        };
      case "warning":
        return {
          border: "border-amber-500/60",
          bg: "bg-amber-950/20",
          text: "text-amber-400",
          iconBg: "bg-amber-500/10",
          iconBorder: "border-amber-500/40",
        };
      default:
        return {
          border: "border-green-500/60",
          bg: "bg-green-950/20",
          text: "text-green-400",
          iconBg: "bg-green-500/10",
          iconBorder: "border-green-500/40",
        };
    }
  };

  const formatTimestamp = (date: Date) => {
    return date.toLocaleString("en-US", {
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
  };

  const lastUpdate = new Date().toLocaleString("en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  return (
    <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-4 flex-shrink-0">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-slate-500 text-xs uppercase tracking-widest font-mono">
          ANOMALY MONITOR
        </h2>
        <div className="text-red-400 text-xs font-mono">Last: {lastUpdate}</div>
      </div>

      {/* Monitor List */}
      <div className="space-y-2">
        {monitors.map((monitor) => {
          const colors = getStatusColors(monitor.status);
          const isExpanded = expandedId === monitor.id;

          return (
            <div key={monitor.id}>
              <motion.button
                onClick={() => toggleExpand(monitor.id)}
                className={`w-full border-2 ${colors.border} ${colors.bg} rounded-lg p-3 transition-all hover:brightness-110`}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {/* Icon */}
                    <div
                      className={`w-10 h-10 rounded-lg ${colors.iconBg} border-2 ${colors.iconBorder} flex items-center justify-center ${colors.text}`}
                    >
                      {monitor.icon}
                    </div>

                    {/* Type and Status */}
                    <div className="text-left">
                      <div className="text-white font-mono text-xs uppercase tracking-wider">
                        {monitor.type}
                      </div>
                      <div className={`${colors.text} font-mono text-xs uppercase tracking-wider`}>
                        {monitor.statusText}
                      </div>
                      <div className="text-slate-300 font-mono text-xs tracking-wider">
                        {formatReading(monitor.id)}
                      </div>
                    </div>
                  </div>

                  {/* Chevron */}
                  <motion.div
                    animate={{ rotate: isExpanded ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="text-slate-500"
                  >
                    <ChevronDown className="w-3 h-3" />
                  </motion.div>
                </div>
              </motion.button>

              {/* Expanded History */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-2 bg-slate-900/50 border border-slate-800 rounded-lg p-3">
                      <h4 className="text-slate-500 text-xs uppercase tracking-wider font-mono mb-2">
                        History (Last 5)
                      </h4>
                      <div className="space-y-1.5">
                        {monitor.history.map((item, index) => {
                          const itemColors = getStatusColors(item.status);
                          return (
                            <motion.div
                              key={index}
                              initial={{ x: -10, opacity: 0 }}
                              animate={{ x: 0, opacity: 1 }}
                              transition={{ delay: index * 0.05 }}
                              className="flex items-center justify-between text-xs font-mono border-l-2 pl-2 py-1.5 border-slate-700"
                            >
                              <div className="flex items-center gap-2">
                                <div
                                  className={`w-1.5 h-1.5 rounded-full ${itemColors.text.replace(
                                    "text-",
                                    "bg-"
                                  )}`}
                                />
                                <span className="text-slate-400">{formatTimestamp(item.timestamp)}</span>
                              </div>
                              <span className={itemColors.text}>{item.value}</span>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
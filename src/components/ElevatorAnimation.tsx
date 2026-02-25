import { motion } from 'framer-motion';
import type { ElevatorStatus } from '../App';

interface ElevatorAnimationProps {
  status: ElevatorStatus;
}

export function ElevatorAnimation({ status }: ElevatorAnimationProps) {
  const MIN_FLOOR = 2;
  const MAX_FLOOR = 7;
  const FLOORS = Array.from(
    { length: MAX_FLOOR - MIN_FLOOR + 1 },
    (_, i) => MAX_FLOOR - i
  );

  const t = (MAX_FLOOR - status.currentFloor) / (MAX_FLOOR - MIN_FLOOR);

  const elevatorPosition = t * 100;;
  const MIN_POS = 6;  
  const MAX_POS = 94;

  const safeElevatorPosition = Math.min(Math.max(elevatorPosition, MIN_POS), MAX_POS);

  const clampedFloor = Math.min(Math.max(status.currentFloor, MIN_FLOOR), MAX_FLOOR);

  return (
    <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-4 flex-1 flex flex-col min-h-0">
      <h2 className="text-slate-500 text-xs uppercase tracking-widest font-mono mb-4 flex-shrink-0">
        VISUAL STATUS
      </h2>

      <div className="relative flex-1 flex justify-center min-h-0">
        {/* Elevator Shaft */}
        <div className="relative w-32 bg-slate-950/50 border-2 border-slate-700/50 rounded-lg overflow-hidden">
          {/* Floor Markers */}
          <div className="absolute inset-0 flex flex-col justify-between py-4">
            {FLOORS.map((floor) => (
              <div key={floor} className="flex items-center justify-between px-2">
                <span className="text-xs text-slate-500 font-mono w-4">{floor}</span>
                <div className="flex-1 mx-2 border-t border-slate-700/50"></div>
              </div>
            ))}
          </div>

          {/* Elevator Car */}
          <motion.div
            animate={{
              top: `${safeElevatorPosition}%`,
            }}
            transition={{
              type: 'spring',
              stiffness: 100,
              damping: 20,
              mass: 1
            }}
            className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-24"
            style={{ top: `${safeElevatorPosition}%` }}
          >
            <div className="relative">
              {/* Elevator Body */}
              <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg shadow-2xl shadow-cyan-500/50 p-2.5 border-2 border-cyan-400/30">
                {/* Elevator Details */}
                <div className="bg-slate-900/90 rounded h-12 flex items-center justify-center">
                  <motion.div
                    animate={status.isMoving ? {
                      opacity: [0.5, 1, 0.5],
                    } : {}}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="text-cyan-300 text-2xl font-bold font-mono"
                  >
                    {clampedFloor}
                  </motion.div>
                </div>
              </div>

              {/* Cable */}
              <motion.div
                className="absolute left-1/2 -translate-x-1/2 w-0.5 bg-gradient-to-b from-slate-600 to-transparent"
                style={{
                  height: `${safeElevatorPosition * 5}px`,
                  bottom: '100%'
                }}
              />

              {/* Movement Indicator */}
              {status.isMoving && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 1, 0] }}
                  transition={{ repeat: Infinity, duration: 1 }}
                  className="absolute -top-6 left-1/2 -translate-x-1/2"
                >
                  <div className={`text-cyan-400 text-sm font-bold ${status.direction === 'up' ? 'rotate-0' : 'rotate-180'
                    }`}>
                    ▲
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>

          {/* Shaft Lights Effect */}
          {status.isMoving && (
            <motion.div
              animate={{
                top: [`${safeElevatorPosition}%`, `${safeElevatorPosition + (status.direction === 'down' ? 10 : -10)}%`],
                opacity: [0, 0.3, 0]
              }}
              transition={{ repeat: Infinity, duration: 1 }}
              className="absolute left-0 right-0 h-10 bg-cyan-500/20 blur-xl"
              style={{ top: `${safeElevatorPosition}%` }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
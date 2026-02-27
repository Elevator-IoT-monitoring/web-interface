import { ArrowUp, ArrowDown, Minus } from 'lucide-react';
import { motion } from 'framer-motion';
import type { ElevatorStatus } from '../App';

interface CurrentStatusProps {
  status: ElevatorStatus;
}

export function CurrentStatus({ status }: CurrentStatusProps) {
  return (
    <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-4 flex-shrink-0">
      <h2 className="text-slate-500 text-xs uppercase tracking-widest font-mono mb-4">
        CURRENT STATUS
      </h2>

      <div className="space-y-4">
        {/* Floor Number */}
        <div>
          <div className="text-slate-500 text-xs mb-2 font-mono uppercase tracking-wider">Floor</div>
          <motion.div
            key={status.currentFloor}
            initial={{ scale: 1.2, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-5xl font-bold bg-gradient-to-br from-blue-400 to-cyan-400 bg-clip-text text-transparent font-mono"
          >
            {status.currentFloor}
          </motion.div>
        </div>

        {/* Movement Status */}
        <div>
          <div className="text-slate-500 text-xs mb-2 font-mono uppercase tracking-wider">Movement</div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2"
          >
            {status.isMoving ? (
              <>
                <motion.div
                  animate={{ y: status.direction === 'up' ? [-2, 2] : [2, -2] }}
                  transition={{ repeat: Infinity, duration: 0.6, repeatType: 'reverse' }}
                  className="text-cyan-400"
                >
                  {status.direction === 'up' ? (
                    <ArrowUp className="w-5 h-5" />
                  ) : (
                    <ArrowDown className="w-5 h-5" />
                  )}
                </motion.div>
                <span className="text-cyan-400 font-medium text-sm font-mono uppercase">
                  Moving {status.direction}
                </span>
              </>
            ) : (
              <>
                <Minus className="w-5 h-5 text-slate-500" />
                <span className="text-slate-400 text-sm font-mono uppercase">Stationary</span>
              </>
            )}
          </motion.div>
        </div>

        {/* Door Status */}
        <div>
          <div className="text-slate-500 text-xs mb-2 font-mono uppercase tracking-wider">
            Door
          </div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2"
          >
            {status.door?.direction === 'opening' && (
              <>
                <motion.div
                  animate={{ x: [-2, 2] }}
                  transition={{ repeat: Infinity, duration: 0.6, repeatType: 'reverse' }}
                  className="text-amber-400"
                >
                  <Minus className="w-5 h-5 rotate-90" />
                </motion.div>
                <span className="text-amber-400 text-sm font-mono uppercase">
                  Opening
                </span>
              </>
            )}

            {status.door?.direction === 'closing' && (
              <>
                <motion.div
                  animate={{ x: [2, -2] }}
                  transition={{ repeat: Infinity, duration: 0.6, repeatType: 'reverse' }}
                  className="text-orange-400"
                >
                  <Minus className="w-5 h-5 rotate-90" />
                </motion.div>
                <span className="text-orange-400 text-sm font-mono uppercase">
                  Closing
                </span>
              </>
            )}

            {status.door?.direction === "idle" && (
              <>
                <Minus className="w-5 h-5 text-slate-500" />
                <span className="text-slate-400 text-sm font-mono uppercase">
                  Static
                </span>
              </>
            )}
          </motion.div>
        </div>

      </div>
    </div>
  );
}
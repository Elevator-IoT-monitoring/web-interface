import { ArrowUp, ArrowDown, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Trip } from '../App';

interface TripHistoryProps {
  trips: Trip[];
}

export function TripHistory({ trips }: TripHistoryProps) {
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
  };

  const formatRelativeTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  };

  return (
    <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-4 flex-1 flex flex-col min-h-0">
      <h2 className="text-slate-500 text-xs uppercase tracking-widest font-mono mb-4 flex-shrink-0">
        RECENT TRIPS
      </h2>

      <div className="space-y-2 overflow-y-auto min-h-0">
        {trips.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            No trips recorded yet
          </div>
        ) : (
          trips.map((trip, index) => {
            const isGoingUp = trip.toFloor > trip.fromFloor;
            
            return (
              <motion.div
                key={trip.id}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-slate-800/50 rounded-lg p-3 border border-slate-700 hover:border-slate-600 transition-all hover:shadow-lg hover:shadow-cyan-500/10"
              >
                <div className="flex items-center justify-between">
                  {/* Trip Direction and Floors */}
                  <div className="flex items-center gap-3">
                    {/* Direction Icon */}
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      isGoingUp 
                        ? 'bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/30' 
                        : 'bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/30'
                    }`}>
                      {isGoingUp ? (
                        <ArrowUp className={`w-4 h-4 ${isGoingUp ? 'text-green-400' : 'text-blue-400'}`} />
                      ) : (
                        <ArrowDown className={`w-4 h-4 text-blue-400`} />
                      )}
                    </div>

                    {/* Floor Information */}
                    <div className="flex items-center gap-2">
                      <div className="text-center">
                        <div className="text-xs text-slate-500 font-mono">From</div>
                        <div className="text-base font-bold text-white font-mono">
                          {trip.fromFloor}
                        </div>
                      </div>
                      
                      <div className="text-slate-600 text-sm">→</div>
                      
                      <div className="text-center">
                        <div className="text-xs text-slate-500 font-mono">To</div>
                        <div className="text-base font-bold text-cyan-400 font-mono">
                          {trip.toFloor}
                        </div>
                      </div>
                    </div>

                    {/* Trip Stats */}
                    <div className="hidden md:flex items-center gap-2 px-2 py-1 bg-slate-900/50 rounded text-xs text-slate-500 font-mono">
                      {Math.abs(trip.toFloor - trip.fromFloor)} floors
                    </div>
                  </div>

                  {/* Timestamp */}
                  <div className="text-right">
                    <div className="flex items-center gap-1 text-xs text-slate-400 font-mono">
                      <Clock className="w-3 h-3" />
                      {formatTime(trip.timestamp)}
                    </div>
                    <div className="text-xs text-slate-600 font-mono">
                      {formatRelativeTime(trip.timestamp)}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
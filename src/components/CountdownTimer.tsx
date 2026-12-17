import React, { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, Timer } from 'lucide-react';
import { soundFX } from '../utils/sound';

interface CountdownTimerProps {
  seconds: number;
  cardId: string;
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({ seconds, cardId }) => {
  const [timeLeft, setTimeLeft] = useState(seconds);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    setTimeLeft(seconds);
    setRunning(false);
    setFinished(false);
  }, [seconds, cardId]);

  useEffect(() => {
    if (!running) return;
    if (timeLeft <= 0) {
      setRunning(false);
      setFinished(true);
      soundFX.playAlarm();
      return;
    }

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev - 1;
        if (next > 0 && next <= 5) {
          soundFX.playTick();
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [running, timeLeft]);

  const progress = Math.max(0, Math.min(100, (timeLeft / seconds) * 100));

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (finished) {
      setTimeLeft(seconds);
      setFinished(false);
      setRunning(true);
      return;
    }
    setRunning((r) => !r);
  };

  const handleReset = (e: React.MouseEvent) => {
    e.stopPropagation();
    setRunning(false);
    setFinished(false);
    setTimeLeft(seconds);
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`mt-3 rounded-2xl border px-3.5 py-2.5 transition-all ${
        finished
          ? 'border-rose-500/70 bg-rose-500/20 animate-pulse'
          : running && timeLeft <= 5
          ? 'border-amber-400/70 bg-amber-500/15'
          : 'border-white/15 bg-black/35'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Timer className={`w-4 h-4 ${finished ? 'text-rose-300' : 'text-cyan-300'}`} />
          <span className="text-xs font-medium text-white/75">
            {finished ? 'HẾT GIỜ RỒI!' : 'Đồng hồ thử thách'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`font-display text-xl font-bold tabular-nums ${
              finished
                ? 'text-rose-300'
                : timeLeft <= 5
                ? 'text-amber-300'
                : 'text-white'
            }`}
          >
            {timeLeft}s
          </span>

          <button
            type="button"
            onClick={handleToggle}
            className="flex items-center gap-1 rounded-xl bg-white/15 hover:bg-white/25 active:scale-95 px-2.5 py-1.5 text-xs font-semibold text-white transition cursor-pointer"
          >
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {finished ? 'Đếm lại' : running ? 'Tạm dừng' : 'Bắt đầu'}
          </button>

          {(running || timeLeft !== seconds) && (
            <button
              type="button"
              onClick={handleReset}
              title="Đặt lại"
              className="rounded-xl bg-white/10 hover:bg-white/20 p-1.5 text-white/75 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full transition-all duration-500 rounded-full ${
            finished
              ? 'bg-rose-500'
              : timeLeft <= 5
              ? 'bg-amber-400'
              : 'bg-gradient-to-r from-cyan-400 to-fuchsia-400'
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};

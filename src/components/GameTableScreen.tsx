import React from 'react';
import {
  ArrowLeft,
  Trophy,
  Volume2,
  VolumeX,
  CheckCircle2,
  Beer,
  RefreshCw,
  SkipForward,
  SlidersHorizontal,
  ArrowLeftRight,
  Shuffle,
} from 'lucide-react';
import { GameCard, Player } from '../types/game';
import { Card3D } from './Card3D';

interface GameTableScreenProps {
  currentCard: GameCard | null;
  isFlipped: boolean;
  onFlipCard: () => void;
  onCompleteMission: () => void;
  onDrinkPenalty: () => void;
  onRedrawSameTurn: () => void;
  onSkipTurn: () => void;
  onForceReshuffle: () => void;
  players: Player[];
  currentPlayerIndex: number;
  revealedPlayer: Player | null;
  turnDirection: 1 | -1;
  onToggleDirection: () => void;
  onSelectPlayerTurn: (index: number) => void;
  usedCount: number;
  totalPoolCount: number;
  reshuffleBanner: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenLobby: () => void;
  onOpenScoreboard: () => void;
  onBackHome: () => void;
}

export const GameTableScreen: React.FC<GameTableScreenProps> = ({
  currentCard,
  isFlipped,
  onFlipCard,
  onCompleteMission,
  onDrinkPenalty,
  onRedrawSameTurn,
  onSkipTurn,
  onForceReshuffle,
  players,
  currentPlayerIndex,
  revealedPlayer,
  turnDirection,
  onToggleDirection,
  onSelectPlayerTurn,
  usedCount,
  totalPoolCount,
  reshuffleBanner,
  soundEnabled,
  onToggleSound,
  onOpenLobby,
  onOpenScoreboard,
  onBackHome,
}) => {
  const activePlayer = players.length > 0 ? players[currentPlayerIndex % players.length] : null;
  const rawRemaining = Math.max(0, totalPoolCount - usedCount);
  const remainingCount = rawRemaining === 0 && !isFlipped ? totalPoolCount : rawRemaining;
  const progressPercent =
    totalPoolCount > 0 ? Math.min(100, Math.round((usedCount / totalPoolCount) * 100)) : 0;

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-xl flex-col justify-between px-4 pb-5 pt-4 sm:px-6">
      {/* Top Navigation & Room Bar */}
      <div>
        <header className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.06] hover:bg-white/15 px-3 py-2 text-xs font-bold text-white transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Thoát</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenLobby}
              title="Đổi bộ bài / Thêm người chơi"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] hover:bg-white/15 px-3 py-2 text-xs font-bold text-white transition cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-fuchsia-300" />
              <span>Bộ bài</span>
            </button>

            <button
              type="button"
              onClick={onOpenScoreboard}
              title="Bảng vàng & lịch sử"
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/15 hover:bg-amber-500/25 px-3 py-2 text-xs font-bold text-amber-200 transition cursor-pointer"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-300" />
              <span>Bảng điểm</span>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label="Âm thanh"
              className="rounded-full border border-white/15 bg-white/[0.06] hover:bg-white/15 p-2 text-white transition cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-300" />
              ) : (
                <VolumeX className="w-4 h-4 text-white/40" />
              )}
            </button>
          </div>
        </header>

        {/* Deck Non-Repeating Progress Bar */}
        <div className="mt-3 flex items-center gap-3">
          <div className="flex-1">
            <div className="flex items-center justify-between text-[11px] text-white/55 mb-1">
              <span>Tiến độ bộ bài (chống trùng lặp)</span>
              <span className="font-bold text-fuchsia-200">
                {usedCount} / {totalPoolCount} lá
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-fuchsia-500 via-pink-500 to-amber-400 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={onForceReshuffle}
            title="Xáo lại toàn bộ bài"
            className="rounded-xl border border-white/15 bg-white/[0.05] hover:bg-white/15 p-2 text-white/70 hover:text-white transition cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Player Turn Strip */}
        {players.length > 0 && (
          <div className="mt-3 flex items-center gap-2">
            <div className="flex flex-1 items-center gap-1.5 overflow-x-auto py-1 no-scrollbar">
              {players.map((p, idx) => {
                const isTurn = idx === currentPlayerIndex % players.length;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSelectPlayerTurn(idx)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border pl-1.5 pr-3 py-1 text-xs font-bold transition cursor-pointer ${
                      isTurn
                        ? 'border-fuchsia-400 bg-gradient-to-r from-fuchsia-600/85 to-pink-600/85 text-white shadow-[0_0_16px_rgba(217,70,239,0.5)] scale-105'
                        : 'border-white/10 bg-white/[0.04] text-white/55 hover:text-white'
                    }`}
                  >
                    {p.photoUrl ? (
                      <img
                        src={p.photoUrl}
                        alt={p.name}
                        className="h-5 w-5 rounded-full object-cover ring-1 ring-white/40"
                      />
                    ) : (
                      <span className="pl-1">{p.avatar}</span>
                    )}
                    <span>{p.name}</span>
                  </button>
                );
              })}
            </div>

            {players.length > 2 && (
              <button
                type="button"
                onClick={onToggleDirection}
                title="Đảo chiều vòng quay lượt"
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/15 bg-white/[0.06] hover:bg-white/15 px-2.5 py-1 text-[11px] font-bold text-cyan-200 transition cursor-pointer"
              >
                <ArrowLeftRight className="w-3 h-3" />
                {turnDirection === 1 ? 'Thuận ↻' : 'Ngược ↺'}
              </button>
            )}
          </div>
        )}

        {/* Reshuffle Toast Banner */}
        {reshuffleBanner && (
          <div className="mt-2.5 rounded-2xl border border-amber-400/40 bg-amber-500/15 px-3.5 py-2 text-center text-xs font-bold text-amber-200 animate-card-deal">
            🎉 Đã lật hết 1 vòng bài! Hệ thống vừa xáo lại bộ bài mới tinh cho bàn tiệc!
          </div>
        )}
      </div>

      {/* Center 3D Card Stage */}
      <main className="my-3 flex flex-col items-center justify-center">
        <Card3D
          card={currentCard}
          isFlipped={isFlipped}
          onFlip={onFlipCard}
          currentPlayerName={activePlayer?.name}
          currentPlayerAvatar={activePlayer?.avatar}
          currentPlayerPhoto={activePlayer?.photoUrl}
          revealedPlayerName={revealedPlayer?.name}
          revealedPlayerAvatar={revealedPlayer?.avatar}
          revealedPlayerPhoto={revealedPlayer?.photoUrl}
          remainingCount={remainingCount}
          totalPoolCount={totalPoolCount}
        />
      </main>

      {/* Bottom One-Handed Ergonomic Controls */}
      <footer className="min-h-[108px] flex flex-col justify-end">
        {isFlipped && (
          <div className="space-y-2.5 animate-card-deal">
            {/* Primary 2 Outcomes: Completed vs Drink/Penalty */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onCompleteMission}
                className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3.5 px-4 text-sm sm:text-base font-black text-white shadow-[0_0_22px_rgba(16,185,129,0.4)] hover:brightness-110 active:scale-[0.98] transition cursor-pointer"
              >
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>Hoàn thành</span>
              </button>

              <button
                type="button"
                onClick={onDrinkPenalty}
                className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 py-3.5 px-4 text-sm sm:text-base font-black text-white shadow-[0_0_22px_rgba(249,115,22,0.4)] hover:brightness-110 active:scale-[0.98] transition cursor-pointer"
              >
                <Beer className="w-5 h-5 shrink-0" />
                <span>Uống / Nhận phạt</span>
              </button>
            </div>

            {/* Secondary Actions: Redraw same turn vs Skip */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onRedrawSameTurn}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] hover:bg-white/[0.12] py-2.5 text-xs font-bold text-white/85 active:scale-[0.98] transition cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-cyan-300" />
                <span>Bốc lại lá khác</span>
              </button>

              <button
                type="button"
                onClick={onSkipTurn}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] hover:bg-white/[0.12] py-2.5 text-xs font-bold text-white/75 active:scale-[0.98] transition cursor-pointer"
              >
                <SkipForward className="w-3.5 h-3.5 text-white/60" />
                <span>Bỏ qua & qua lượt</span>
              </button>
            </div>
          </div>
        )}
      </footer>
    </div>
  );
};

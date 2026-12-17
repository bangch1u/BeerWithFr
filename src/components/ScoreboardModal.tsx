import React from 'react';
import { X, Trophy, Beer, CheckCircle2, SkipForward, History } from 'lucide-react';
import { HistoryEntry, Player } from '../types/game';

interface ScoreboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  players: Player[];
  history: HistoryEntry[];
  onResetStats: () => void;
}

export const ScoreboardModal: React.FC<ScoreboardModalProps> = ({
  isOpen,
  onClose,
  players,
  history,
  onResetStats,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md p-0 sm:p-4">
      <div className="relative flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-amber-500/30 bg-[#130b24] shadow-[0_0_50px_rgba(245,158,11,0.2)]">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <h3 className="text-lg font-extrabold text-white">Bảng Vàng Bàn Nhậu</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-white/10 p-2 text-white/70 hover:bg-white/20 hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-5">
          {/* Player Stats */}
          {players.length > 0 ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-white/50">
                  Thống kê người chơi
                </span>
                <button
                  type="button"
                  onClick={onResetStats}
                  className="text-xs font-semibold text-fuchsia-300 hover:underline cursor-pointer"
                >
                  Đặt lại điểm
                </button>
              </div>

              {players.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {p.photoUrl ? (
                      <img
                        src={p.photoUrl}
                        alt={p.name}
                        className="h-9 w-9 shrink-0 rounded-full object-cover ring-2 ring-fuchsia-400/50"
                      />
                    ) : (
                      <span className="text-xl">{p.avatar}</span>
                    )}
                    <span className="font-bold text-sm text-white truncate">
                      {p.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs font-bold shrink-0">
                    <span
                      title="Hoàn thành nhiệm vụ"
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-1 text-emerald-300"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {p.completedCount}
                    </span>
                    <span
                      title="Số lần nhận phạt / nâng ly"
                      className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2 py-1 text-amber-300"
                    >
                      <Beer className="w-3.5 h-3.5" />
                      {p.drinkCount}
                    </span>
                    <span
                      title="Bỏ qua"
                      className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-white/60"
                    >
                      <SkipForward className="w-3.5 h-3.5" />
                      {p.skipCount}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-center text-xs text-white/60">
              Đang chơi ở chế độ Tự Do (không nhập tên). Bạn có thể thêm tên người chơi trong Phòng Chơi để theo dõi thống kê ai uống nhiều nhất!
            </p>
          )}

          {/* Recent Card History */}
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white/50 mb-2.5">
              <History className="w-3.5 h-3.5" />
              Lịch sử lá bài vừa bốc ({history.length})
            </div>

            {history.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-white/10 py-6 text-center text-xs text-white/45">
                Chưa có lượt bốc bài nào được ghi nhận.
              </p>
            ) : (
              <div className="space-y-2">
                {history.slice(0, 20).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-white truncate">
                        {item.playerName}: <span className="text-fuchsia-300">{item.cardTitle}</span>
                      </p>
                      <p className="text-[11px] text-white/45">{item.deckName}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        item.outcome === 'completed'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : item.outcome === 'drank'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-white/10 text-white/60'
                      }`}
                    >
                      {item.outcome === 'completed'
                        ? 'Hoàn thành'
                        : item.outcome === 'drank'
                        ? 'Nâng ly 🍻'
                        : 'Bỏ qua'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

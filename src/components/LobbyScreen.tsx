import React, { useState } from 'react';
import {
  ArrowLeft,
  UserPlus,
  X,
  Check,
  Play,
  Sparkles,
  Users,
  Layers,
  Flame,
} from 'lucide-react';
import { DeckId, Difficulty, Player } from '../types/game';
import { DIFFICULTY_INFO, GAME_DECKS } from '../data/decks';

interface LobbyScreenProps {
  players: Player[];
  onAddPlayer: (name: string) => void;
  onRemovePlayer: (id: string) => void;
  onAddQuickGroup: () => void;
  onClearPlayers: () => void;
  selectedDecks: DeckId[];
  onToggleDeck: (id: DeckId) => void;
  onSelectAllDecks: () => void;
  selectedDifficulties: Difficulty[];
  onToggleDifficulty: (diff: Difficulty) => void;
  matchingCardsCount: number;
  onStartGame: () => void;
  onBackHome: () => void;
  onOpenCustomCards: () => void;
  customCardsCount: number;
}

const ALL_DIFFICULTIES: Difficulty[] = ['Easy', 'Medium', 'Hard', 'Extreme'];

export const LobbyScreen: React.FC<LobbyScreenProps> = ({
  players,
  onAddPlayer,
  onRemovePlayer,
  onAddQuickGroup,
  onClearPlayers,
  selectedDecks,
  onToggleDeck,
  onSelectAllDecks,
  selectedDifficulties,
  onToggleDifficulty,
  matchingCardsCount,
  onStartGame,
  onBackHome,
  onOpenCustomCards,
  customCardsCount,
}) => {
  const [nameInput, setNameInput] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    onAddPlayer(nameInput.trim());
    setNameInput('');
  };

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-2xl flex-col px-4 pb-28 pt-5 sm:px-6">
      {/* Header */}
      <header className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] hover:bg-white/15 px-3.5 py-2 text-xs font-bold text-white transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Trang chủ
        </button>

        <h1 className="text-base font-extrabold text-white">Thiết Lập Phòng Chơi</h1>

        <button
          type="button"
          onClick={onOpenCustomCards}
          className="inline-flex items-center gap-1 rounded-full border border-fuchsia-400/35 bg-fuchsia-500/15 px-3 py-1.5 text-xs font-bold text-fuchsia-200 hover:bg-fuchsia-500/25 transition cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          +Thẻ ({customCardsCount})
        </button>
      </header>

      {/* Step 1: Players */}
      <section className="mt-6 rounded-3xl border border-white/10 bg-[#140c29]/90 p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-cyan-300" />
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
              1. Danh sách người chơi ({players.length})
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {players.length === 0 ? (
              <button
                type="button"
                onClick={onAddQuickGroup}
                className="text-xs font-bold text-cyan-300 hover:underline cursor-pointer"
              >
                + Thêm mẫu 4 người
              </button>
            ) : (
              <button
                type="button"
                onClick={onClearPlayers}
                className="text-xs font-semibold text-white/45 hover:text-rose-300 cursor-pointer"
              >
                Xóa hết
              </button>
            )}
          </div>
        </div>

        <p className="mt-1 text-xs text-white/55">
          Nhập tên để tự động xoay lượt & tính điểm, hoặc bỏ trống nếu muốn bốc tự do quanh bàn.
        </p>

        <form onSubmit={handleAdd} className="mt-3.5 flex gap-2">
          <input
            type="text"
            maxLength={24}
            placeholder="Nhập tên chiến hữu (VD: Minh, Thảo, Tuấn...)"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            className="flex-1 rounded-2xl border border-white/15 bg-[#1d1238] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-fuchsia-400 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-2xl bg-fuchsia-600 hover:bg-fuchsia-500 active:scale-95 px-4 py-3 text-sm font-extrabold text-white transition cursor-pointer shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            Thêm
          </button>
        </form>

        {players.length > 0 && (
          <div className="mt-3.5 flex flex-wrap gap-2">
            {players.map((p, idx) => (
              <span
                key={p.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] pl-3 pr-2 py-1.5 text-xs font-bold text-white"
              >
                <span className="text-white/40 text-[10px]">{idx + 1}.</span>
                <span>{p.avatar}</span>
                <span>{p.name}</span>
                <button
                  type="button"
                  onClick={() => onRemovePlayer(p.id)}
                  className="ml-0.5 rounded-full p-0.5 text-white/50 hover:bg-white/15 hover:text-rose-300 transition cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Step 2: Select Decks */}
      <section className="mt-5 rounded-3xl border border-white/10 bg-[#140c29]/90 p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-fuchsia-300" />
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
              2. Chọn bộ bài ({selectedDecks.length}/{GAME_DECKS.length})
            </h2>
          </div>

          <button
            type="button"
            onClick={onSelectAllDecks}
            className="text-xs font-bold text-fuchsia-300 hover:underline cursor-pointer"
          >
            Chọn tất cả {GAME_DECKS.length} bộ
          </button>
        </div>

        <p className="mt-1 text-xs text-white/55">
          Có thể chọn 1 bộ chuyên biệt hoặc kết hợp nhiều bộ để bốc ngẫu nhiên đầy bất ngờ.
        </p>

        <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {GAME_DECKS.map((deck) => {
            const active = selectedDecks.includes(deck.id);
            return (
              <button
                key={deck.id}
                type="button"
                onClick={() => onToggleDeck(deck.id)}
                className={`flex items-center justify-between rounded-2xl border p-3.5 text-left transition cursor-pointer ${
                  active
                    ? `${deck.borderGlow} bg-white/[0.09]`
                    : 'border-white/10 bg-white/[0.02] opacity-60 hover:opacity-90'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-2xl shrink-0">{deck.emoji}</span>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-white truncate">
                      {deck.viName}
                    </p>
                    <p className="text-[11px] text-white/50 truncate">{deck.name}</p>
                  </div>
                </div>

                <div
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    active
                      ? 'border-fuchsia-400 bg-fuchsia-500 text-white'
                      : 'border-white/25 bg-transparent'
                  }`}
                >
                  {active && <Check className="w-3 h-3 stroke-[3]" />}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 3: Select Difficulty */}
      <section className="mt-5 rounded-3xl border border-white/10 bg-[#140c29]/90 p-5">
        <div className="flex items-center gap-2">
          <Flame className="w-4 h-4 text-orange-400" />
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
            3. Cấp độ nhiệt ({selectedDifficulties.length}/4)
          </h2>
        </div>

        <div className="mt-3.5 grid grid-cols-2 gap-2.5">
          {ALL_DIFFICULTIES.map((diffKey) => {
            const info = DIFFICULTY_INFO[diffKey];
            const active = selectedDifficulties.includes(diffKey);
            return (
              <button
                key={diffKey}
                type="button"
                onClick={() => onToggleDifficulty(diffKey)}
                className={`flex flex-col rounded-2xl border p-3 text-left transition cursor-pointer ${
                  active
                    ? `${info.color} shadow-sm`
                    : 'border-white/10 bg-white/[0.02] text-white/45 opacity-60 hover:opacity-90'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold">{info.label}</span>
                  {active && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
                <span className="mt-1 text-[11px] opacity-80">{info.desc}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Sticky Bottom Start Button */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#090514]/90 backdrop-blur-lg px-4 py-3.5">
        <div className="mx-auto max-w-2xl">
          <button
            type="button"
            disabled={matchingCardsCount === 0}
            onClick={onStartGame}
            className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-fuchsia-600 via-pink-600 to-orange-500 py-4 text-base font-black text-white shadow-[0_0_28px_rgba(236,72,153,0.45)] hover:brightness-110 active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>
              VÀO BÀN BỐC BÀI ({matchingCardsCount} LÁ SẴN SÀNG)
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { Sparkles, Beer } from 'lucide-react';
import { GameCard } from '../types/game';
import { DECK_MAP, DIFFICULTY_INFO } from '../data/decks';
import { CountdownTimer } from './CountdownTimer';

interface Card3DProps {
  card: GameCard | null;
  isFlipped: boolean;
  onFlip: () => void;
  currentPlayerName?: string;
  currentPlayerAvatar?: string;
  currentPlayerPhoto?: string;
  revealedPlayerName?: string;
  revealedPlayerAvatar?: string;
  revealedPlayerPhoto?: string;
  remainingCount: number;
  totalPoolCount: number;
}

const SUBTYPE_BADGE: Record<string, { label: string; style: string }> = {
  TRUTH: { label: 'TRUTH · SỰ THẬT', style: 'bg-sky-500/25 text-sky-200 border-sky-400/40' },
  DARE: { label: 'DARE · THỬ THÁCH', style: 'bg-fuchsia-500/25 text-fuchsia-200 border-fuchsia-400/40' },
  DRINK: { label: 'UỐNG HAY THÁCH', style: 'bg-amber-500/25 text-amber-200 border-amber-400/40' },
  VOTE: { label: 'BÌNH CHỌN 1-2-3', style: 'bg-emerald-500/25 text-emerald-200 border-emerald-400/40' },
  RULE: { label: 'LUẬT BÀI VUA', style: 'bg-yellow-500/25 text-yellow-200 border-yellow-400/40' },
  SPECIAL: { label: 'QUYỀN NĂNG BÍ ẨN', style: 'bg-rose-500/30 text-rose-200 border-rose-400/50' },
  FLIRT: { label: '💘 SKINSHIP · THẢ THÍNH', style: 'bg-pink-500/30 text-pink-200 border-pink-400/50' },
  TROLL: { label: '🤡 TROLL · CÀ KHỊA', style: 'bg-lime-500/25 text-lime-200 border-lime-400/45' },
};

export const Card3D: React.FC<Card3DProps> = ({
  card,
  isFlipped,
  onFlip,
  currentPlayerName,
  currentPlayerAvatar,
  currentPlayerPhoto,
  revealedPlayerName,
  revealedPlayerAvatar,
  revealedPlayerPhoto,
  remainingCount,
  totalPoolCount,
}) => {
  const deck = card ? DECK_MAP[card.deckId] : null;
  const diff = card ? DIFFICULTY_INFO[card.difficulty] : null;
  const subBadge = card?.subType ? SUBTYPE_BADGE[card.subType] : null;
  const isRedSuit = card?.pokerSuit === '♥' || card?.pokerSuit === '♦';

  const frontName = revealedPlayerName ?? currentPlayerName;
  const frontAvatar = revealedPlayerAvatar ?? currentPlayerAvatar;
  const frontPhoto = revealedPlayerPhoto ?? currentPlayerPhoto;

  return (
    <div className="relative mx-auto w-full max-w-[370px] sm:max-w-[400px] select-none">
      {/* Stacked Deck Depth Cards underneath when face-down */}
      {!isFlipped && (
        <>
          <div className="pointer-events-none absolute inset-x-5 top-3 h-[465px] sm:h-[490px] rounded-[2rem] border border-fuchsia-500/20 bg-[#170e2e]/80 translate-y-3 scale-[0.95] transition-all" />
          <div className="pointer-events-none absolute inset-x-2.5 top-1.5 h-[465px] sm:h-[490px] rounded-[2rem] border border-fuchsia-500/30 bg-[#1c1138]/90 translate-y-1.5 scale-[0.975] transition-all" />
        </>
      )}

      {/* 3D Perspective Container */}
      <div className="perspective-1200 w-full h-[470px] sm:h-[495px]">
        <div
          onClick={() => {
            if (!isFlipped) onFlip();
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (!isFlipped && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              onFlip();
            }
          }}
          className={`preserve-3d relative w-full h-full transition-transform duration-600 ease-[cubic-bezier(0.23,1,0.32,1)] ${
            isFlipped ? 'rotate-y-180' : 'cursor-pointer active:scale-[0.98]'
          }`}
        >
          {/* ================= CARD BACK (FACE DOWN) ================= */}
          <div className="backface-hidden absolute inset-0 rounded-[2rem] p-[2px] bg-gradient-to-br from-fuchsia-500 via-purple-600 to-amber-500 shadow-[0_0_45px_rgba(217,70,239,0.32)]">
            <div className="shimmer-overlay relative flex h-full w-full flex-col items-center justify-between overflow-hidden rounded-[calc(2rem-2px)] bg-[#120a24] px-6 py-7">
              {/* Decorative Neon Grid & Orbs */}
              <div className="pointer-events-none absolute -top-20 -right-20 h-48 w-48 rounded-full bg-fuchsia-600/25 blur-3xl animate-pulse-glow" />
              <div className="pointer-events-none absolute -bottom-20 -left-20 h-48 w-48 rounded-full bg-amber-500/20 blur-3xl animate-pulse-glow" />

              {/* Inner Decorative Frame */}
              <div className="pointer-events-none absolute inset-3.5 rounded-[1.5rem] border border-dashed border-white/15" />

              {/* Top Tag */}
              <div className="z-10 flex items-center gap-2 rounded-full border border-fuchsia-400/30 bg-fuchsia-500/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-fuchsia-200 uppercase">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                SIP & DARE · PARTY DECK
              </div>

              {/* Center Emblem / Player Portrait on Card Back */}
              <div className="z-10 flex flex-col items-center text-center animate-float-slow">
                {currentPlayerPhoto ? (
                  <div className="relative">
                    <div className="h-32 w-32 rounded-[1.85rem] bg-gradient-to-br from-fuchsia-400 via-pink-500 to-amber-400 p-[3px] shadow-[0_0_40px_rgba(236,72,153,0.55)]">
                      <img
                        src={currentPlayerPhoto}
                        alt={currentPlayerName || 'Player'}
                        className="h-full w-full rounded-[calc(1.85rem-3px)] object-cover"
                      />
                    </div>
                    <span className="absolute -bottom-2 -right-2 flex h-9 w-9 items-center justify-center rounded-2xl border border-white/25 bg-[#1a1033] text-xl shadow-lg">
                      🃏
                    </span>
                  </div>
                ) : (
                  <div className="relative flex h-28 w-28 items-center justify-center rounded-3xl bg-gradient-to-br from-fuchsia-500/30 via-purple-600/25 to-amber-500/30 border border-white/20 shadow-[0_0_35px_rgba(217,70,239,0.4)]">
                    <span className="text-6xl drop-shadow">🃏</span>
                  </div>
                )}

                {currentPlayerName ? (
                  <div className="mt-4">
                    <p className="text-xs font-medium uppercase tracking-widest text-white/55">
                      Đến lượt bốc của
                    </p>
                    <p className="mt-1 text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-300 via-white to-amber-300">
                      {!currentPlayerPhoto && `${currentPlayerAvatar} `}
                      {currentPlayerName}
                    </p>
                  </div>
                ) : (
                  <div className="mt-5">
                    <p className="text-lg font-bold text-white">Sẵn sàng bốc lá tiếp theo?</p>
                    <p className="mt-0.5 text-xs text-white/55">Đặt điện thoại giữa bàn & chạm để mở</p>
                  </div>
                )}
              </div>

              {/* Tap Prompt */}
              <div className="z-10 flex flex-col items-center gap-2 w-full">
                <div className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-fuchsia-600 to-orange-500 px-6 py-3 text-sm font-extrabold tracking-wide text-white shadow-[0_0_24px_rgba(236,72,153,0.5)]">
                  👆 CHẠM ĐỂ LẬT BÀI
                </div>
                <span className="text-[11px] text-white/45">
                  Còn {remainingCount} / {totalPoolCount} lá chưa mở trong vòng này
                </span>
              </div>
            </div>
          </div>

          {/* ================= CARD FRONT (REVEALED) ================= */}
          <div
            className={`backface-hidden rotate-y-180 absolute inset-0 rounded-[2rem] p-[2px] bg-gradient-to-br ${
              deck ? deck.gradient : 'from-fuchsia-500 to-purple-700'
            } shadow-[0_12px_50px_rgba(0,0,0,0.65)]`}
          >
            {card && deck && diff && (
              <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[calc(2rem-2px)] bg-[#130b26]/95 px-6 py-6">
                {/* Ambient top glow matching deck */}
                <div
                  className={`pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-48 w-72 rounded-full bg-gradient-to-r ${deck.gradient} opacity-25 blur-3xl`}
                />

                {/* Top Metadata Header */}
                <div className="z-10 flex items-start justify-between gap-2">
                  {/* Poker rank corner if King's Cup */}
                  {card.pokerRank ? (
                    <div className="flex items-center gap-1.5 rounded-2xl border border-white/15 bg-white/10 px-3 py-1.5">
                      <span
                        className={`font-display text-xl font-black leading-none ${
                          isRedSuit ? 'text-rose-400' : 'text-amber-200'
                        }`}
                      >
                        {card.pokerRank}
                        {card.pokerSuit}
                      </span>
                    </div>
                  ) : (
                    <div
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${deck.badgeBg}`}
                    >
                      <span>{deck.emoji}</span>
                      <span>{deck.viName}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-1.5">
                    {card.isCustom && (
                      <span className="rounded-full border border-cyan-400/40 bg-cyan-500/20 px-2.5 py-0.5 text-[10px] font-bold text-cyan-200">
                        TỰ TẠO
                      </span>
                    )}
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${diff.color}`}
                    >
                      {diff.short}
                    </span>
                  </div>
                </div>

                {/* Player Spotlight Strip on Revealed Card */}
                {frontName && (
                  <div className="z-10 mt-3 flex items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.07] px-3 py-2">
                    {frontPhoto ? (
                      <img
                        src={frontPhoto}
                        alt={frontName}
                        className="h-11 w-11 shrink-0 rounded-xl object-cover ring-2 ring-fuchsia-400/80 shadow-[0_0_15px_rgba(236,72,153,0.4)]"
                      />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-fuchsia-500/20 text-xl">
                        {frontAvatar}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-fuchsia-300">
                        Người nhận lá bài này
                      </p>
                      <p className="truncate text-sm font-black text-white">
                        {frontName}
                      </p>
                    </div>
                  </div>
                )}

                {/* Main Mission Body */}
                <div className="z-10 my-auto flex flex-col justify-center py-2">
                  <div className="flex flex-wrap items-center gap-2 mb-2.5">
                    {subBadge && (
                      <span
                        className={`rounded-lg border px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider uppercase ${subBadge.style}`}
                      >
                        {subBadge.label}
                      </span>
                    )}
                    <span className="text-xs font-semibold text-white/55">
                      #{card.category}
                    </span>
                  </div>

                  <h2 className="text-xl sm:text-2xl font-black leading-snug text-white">
                    {card.title}
                  </h2>

                  <p className="mt-3 text-base sm:text-[17px] font-medium leading-relaxed text-white/90">
                    {card.description}
                  </p>

                  {/* Built-in Timer if challenge has duration */}
                  {card.duration && (
                    <CountdownTimer seconds={card.duration} cardId={card.id} />
                  )}
                </div>

                {/* Safe Alternative / Drink Penalty Footer */}
                <div className="z-10 rounded-2xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5">
                  <div className="flex items-center gap-2 text-xs text-amber-200/90">
                    <Beer className="w-4 h-4 shrink-0 text-amber-400" />
                    <span className="leading-snug">
                      {card.altDrinkPenalty ||
                        'Không thực hiện được có thể chọn nhấp 1 ngụm (hoặc đồ uống không cồn).'}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

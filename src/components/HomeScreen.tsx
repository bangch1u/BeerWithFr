import React, { useRef } from 'react';
import { Zap, Users, Sparkles, Volume2, VolumeX, ShieldCheck, Play } from 'lucide-react';
import { DeckId, GameDeckMeta } from '../types/game';

interface HomeScreenProps {
  visibleDecks: GameDeckMeta[];
  isDeck8Hidden: boolean;
  onSecretToggleDeck8: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onQuickPlayAll: () => void;
  onQuickPlaySingleDeck: (deckId: DeckId) => void;
  onOpenLobby: () => void;
  onOpenCustomCards: () => void;
  totalCardsCount: number;
  customCardsCount: number;
  deckCardCounts: Record<DeckId, number>;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  visibleDecks,
  isDeck8Hidden,
  onSecretToggleDeck8,
  soundEnabled,
  onToggleSound,
  onQuickPlayAll,
  onQuickPlaySingleDeck,
  onOpenLobby,
  onOpenCustomCards,
  totalCardsCount,
  customCardsCount,
  deckCardCounts,
}) => {
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);

  // Nút bí mật: chạm 3 lần liên tiếp vào icon 🍻 trong 1.2 giây để Ẩn / Hiện Deck 8
  const handleSecretLogoTap = () => {
    tapCountRef.current += 1;
    if (tapTimerRef.current) {
      window.clearTimeout(tapTimerRef.current);
    }
    if (tapCountRef.current >= 3) {
      tapCountRef.current = 0;
      onSecretToggleDeck8();
      return;
    }
    tapTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 1200);
  };

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-4xl flex-col px-4 pb-12 pt-5 sm:px-6">
      {/* Top Bar */}
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2.5 select-none">
          <div
            onClick={handleSecretLogoTap}
            className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-500 to-orange-500 text-xl shadow-[0_0_20px_rgba(217,70,239,0.45)] cursor-pointer active:scale-95 transition"
          >
            🍻
            {!isDeck8Hidden && (
              <span className="pointer-events-none absolute bottom-1 right-1 h-1.5 w-1.5 rounded-full bg-pink-200/80" />
            )}
          </div>
          <div>
            <span className="font-display text-base font-black tracking-tight text-white">
              SIP & DARE
            </span>
            <span className="ml-2 rounded-full border border-fuchsia-400/30 bg-fuchsia-500/15 px-2 py-0.5 text-[10px] font-bold text-fuchsia-200">
              PARTY DECK
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenCustomCards}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] hover:bg-white/15 px-3.5 py-2 text-xs font-bold text-white transition cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-fuchsia-300" />
            <span>Tạo thẻ</span>
            {customCardsCount > 0 && (
              <span className="rounded-full bg-fuchsia-500 px-1.5 py-0.2 text-[10px] text-white">
                {customCardsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label="Bật/tắt âm thanh"
            className="rounded-full border border-white/15 bg-white/[0.06] hover:bg-white/15 p-2 text-white/80 transition cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-emerald-300" />
            ) : (
              <VolumeX className="w-4 h-4 text-white/40" />
            )}
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mt-8 sm:mt-10 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-fuchsia-500/30 bg-fuchsia-500/10 px-4 py-1.5 text-xs font-bold text-fuchsia-200 shadow-[0_0_20px_rgba(217,70,239,0.2)]">
          <span>🔥 Không cần đăng nhập</span>
          <span className="text-white/30">•</span>
          <span>Chơi ngay trong 10 giây</span>
        </div>

        <h1 className="font-display mt-4 text-4xl sm:text-6xl font-black tracking-tight text-white">
          BỐC MỘT LÁ.{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-400 via-pink-400 to-amber-300">
            QUẨY TỚI BẾN!
          </span>
        </h1>

        <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base text-white/70 leading-relaxed">
          Bộ bài tiệc tùng & bàn nhậu trực tuyến với <strong className="text-white">{totalCardsCount} lá bài</strong> từ{' '}
          <strong className="text-fuchsia-300">{visibleDecks.length} chế độ chơi</strong>:{' '}
          {isDeck8Hidden
            ? 'Thật hay Thách, Uống hay Thách, Tôi Chưa Từng, King\'s Cup & Lá Bài Bí Ẩn.'
            : 'Thật hay Thách, Uống hay Thách, Thả Thính & Skinship, King\'s Cup & Lá Bài Bí Ẩn.'}
        </p>

        {/* Primary Action CTAs */}
        <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3.5">
          <button
            type="button"
            onClick={onQuickPlayAll}
            className="group relative flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-fuchsia-600 via-pink-600 to-orange-500 px-8 py-4 text-base font-black text-white shadow-[0_0_32px_rgba(236,72,153,0.5)] hover:brightness-110 active:scale-[0.98] transition cursor-pointer"
          >
            <Zap className="w-5 h-5 fill-current" />
            <span>CHƠI NGAY (TRỘN {visibleDecks.length} BỘ)</span>
          </button>

          <button
            type="button"
            onClick={onOpenLobby}
            className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/[0.07] hover:bg-white/[0.13] px-7 py-4 text-base font-bold text-white active:scale-[0.98] transition cursor-pointer"
          >
            <Users className="w-5 h-5 text-cyan-300" />
            <span>Tạo Phòng & Nhập Tên</span>
          </button>
        </div>
      </section>

      {/* Featured Decks Grid */}
      <section className="mt-11">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-white">
              {visibleDecks.length} Bộ Bài Tiệc Tùng Đỉnh Nhất
            </h2>
            <p className="text-xs text-white/55">
              Chạm vào bộ bài bất kỳ để vào bàn bốc ngay chế độ đó
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenLobby}
            className="text-xs font-bold text-fuchsia-300 hover:text-fuchsia-200 underline cursor-pointer"
          >
            Tùy chỉnh & lọc độ khó →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {visibleDecks.map((deck, idx) => (
            <button
              key={deck.id}
              type="button"
              onClick={() => onQuickPlaySingleDeck(deck.id)}
              className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-[#140c29]/90 p-5 text-left transition hover:-translate-y-0.5 hover:border-white/25 active:scale-[0.99] cursor-pointer`}
            >
              {/* Subtle top-right gradient glow */}
              <div
                className={`pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br ${deck.gradient} opacity-20 blur-2xl group-hover:opacity-35 transition`}
              />

              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-xs font-bold tracking-widest text-white/40">
                    DECK {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${deck.badgeBg}`}
                  >
                    {deckCardCounts[deck.id] || 0} lá
                  </span>
                </div>

                <div className="mt-2.5 flex items-center gap-3">
                  <span className="text-3xl">{deck.emoji}</span>
                  <div>
                    <h3 className="text-base font-extrabold text-white group-hover:text-fuchsia-200 transition">
                      {deck.viName}
                    </h3>
                    <p className="text-xs font-semibold text-white/50">{deck.name}</p>
                  </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-white/70">
                  {deck.description}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                <span className="text-[11px] font-medium text-white/50">
                  {deck.tagline}
                </span>
                <span className={`inline-flex items-center gap-1 text-xs font-extrabold ${deck.accentText}`}>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Chơi ngay
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Safe Drinking Banner */}
      <footer className="mt-10 rounded-2xl border border-emerald-400/20 bg-emerald-500/[0.06] px-4 py-3.5 text-center">
        <div className="inline-flex items-center justify-center gap-2 text-xs font-semibold text-emerald-200">
          <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>
            Vui có chừng, dừng đúng lúc: Có thể dùng nước ngọt/trà đá thay đồ uống có cồn, và luôn tôn trọng quyền bỏ qua nhiệm vụ!
          </span>
        </div>
      </footer>
    </div>
  );
};

import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  X,
  Check,
  Play,
  Sparkles,
  Users,
  Layers,
  Flame,
  Dices,
  Crown,
  Camera,
} from 'lucide-react';
import { DeckId, Difficulty, GameDeckMeta, Player } from '../types/game';
import { DIFFICULTY_INFO } from '../data/decks';
import { soundFX } from '../utils/sound';
import { CameraCaptureModal } from './CameraCaptureModal';

interface LobbyScreenProps {
  visibleDecks: GameDeckMeta[];
  onSecretToggleDeck8: () => void;
  players: Player[];
  onAddPlayer: (name: string, photoUrl?: string) => void;
  onUpdatePlayerPhoto: (id: string, photoUrl: string) => void;
  onRemovePlayer: (id: string) => void;
  onShufflePlayersOrder: () => Player | null;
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
  visibleDecks,
  onSecretToggleDeck8,
  players,
  onAddPlayer,
  onUpdatePlayerPhoto,
  onRemovePlayer,
  onShufflePlayersOrder,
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
  const [isSpinningOrder, setIsSpinningOrder] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState<number | null>(null);
  const [pickedFirstBanner, setPickedFirstBanner] = useState<string | null>(null);

  // Trạng thái chụp ảnh khi thêm mới hoặc cập nhật ảnh người chơi đã có
  const [cameraModalState, setCameraModalState] = useState<{
    open: boolean;
    mode: 'NEW' | 'EDIT';
    pendingName: string;
    editingPlayerId?: string;
    existingPhoto?: string;
  }>({
    open: false,
    mode: 'NEW',
    pendingName: '',
  });

  const secretTapCount = useRef(0);
  const secretTapTimer = useRef<number | null>(null);

  const handleSecretTitleTap = () => {
    secretTapCount.current += 1;
    if (secretTapTimer.current) {
      window.clearTimeout(secretTapTimer.current);
    }
    if (secretTapCount.current >= 3) {
      secretTapCount.current = 0;
      onSecretToggleDeck8();
      return;
    }
    secretTapTimer.current = window.setTimeout(() => {
      secretTapCount.current = 0;
    }, 1200);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    // Mở camera chụp ảnh chân dung trước khi thêm thành viên vào bàn
    setCameraModalState({
      open: true,
      mode: 'NEW',
      pendingName: nameInput.trim(),
    });
  };

  const handleConfirmCameraPhoto = (photoDataUrl: string) => {
    if (cameraModalState.mode === 'NEW' && cameraModalState.pendingName) {
      onAddPlayer(cameraModalState.pendingName, photoDataUrl);
      setNameInput('');
      setPickedFirstBanner(null);
    } else if (cameraModalState.mode === 'EDIT' && cameraModalState.editingPlayerId) {
      onUpdatePlayerPhoto(cameraModalState.editingPlayerId, photoDataUrl);
    }
    setCameraModalState({ open: false, mode: 'NEW', pendingName: '' });
  };

  const handleSkipCameraPhoto = () => {
    if (cameraModalState.mode === 'NEW' && cameraModalState.pendingName) {
      onAddPlayer(cameraModalState.pendingName);
      setNameInput('');
      setPickedFirstBanner(null);
    }
    setCameraModalState({ open: false, mode: 'NEW', pendingName: '' });
  };

  const handleSpinWhoGoesFirst = () => {
    if (players.length < 2 || isSpinningOrder) return;
    setIsSpinningOrder(true);
    setPickedFirstBanner(null);

    let step = 0;
    const totalSteps = 10;
    const interval = window.setInterval(() => {
      setHighlightIdx(step % players.length);
      soundFX.playTick();
      step += 1;

      if (step >= totalSteps) {
        window.clearInterval(interval);
        const firstPlayer = onShufflePlayersOrder();
        setHighlightIdx(0);
        setIsSpinningOrder(false);
        soundFX.playSpecialReveal();
        if (firstPlayer) {
          setPickedFirstBanner(
            `${firstPlayer.avatar} ${firstPlayer.name} được chọn mở bát bốc trước!`
          );
        }
        window.setTimeout(() => setHighlightIdx(null), 1500);
      }
    }, 95);
  };

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-2xl flex-col px-4 pb-28 pt-5 sm:px-6">
      {/* Header */}
      <header className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/15 bg-white/[0.06] hover:bg-white/15 px-3 sm:px-3.5 py-2 text-xs font-bold text-white transition cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          <span>Trang chủ</span>
        </button>

        <h1
          onClick={handleSecretTitleTap}
          className="min-w-0 truncate text-center text-sm sm:text-base font-extrabold text-white select-none cursor-default"
        >
          Thiết Lập Phòng Chơi
        </h1>

        <button
          type="button"
          onClick={onOpenCustomCards}
          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-fuchsia-400/35 bg-fuchsia-500/15 px-2.5 sm:px-3 py-1.5 text-xs font-bold text-fuchsia-200 hover:bg-fuchsia-500/25 transition cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>+Thẻ ({customCardsCount})</span>
        </button>
      </header>

      {/* Step 1: Players */}
      <section className="mt-5 sm:mt-6 rounded-3xl border border-white/10 bg-[#140c29]/90 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Users className="w-4 h-4 shrink-0 text-cyan-300" />
            <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white">
              1. Danh sách người chơi ({players.length})
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {players.length === 0 ? (
              <button
                type="button"
                onClick={onAddQuickGroup}
                className="text-xs font-bold text-cyan-300 hover:underline cursor-pointer"
              >
                + Mẫu 4 người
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
          Nhập tên & chụp nhanh 1 tấm chân dung lầy lội để hiển thị mặt lên từng lá bài khi đến lượt!
        </p>

        <form onSubmit={handleAdd} className="mt-3.5 flex items-center gap-2">
          <input
            type="text"
            maxLength={24}
            placeholder="Nhập tên chiến hữu..."
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            className="min-w-0 flex-1 rounded-2xl border border-white/15 bg-[#1d1238] px-3.5 sm:px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-fuchsia-400 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl bg-gradient-to-r from-fuchsia-600 to-pink-600 hover:brightness-110 active:scale-95 px-3.5 sm:px-4 py-3 text-xs sm:text-sm font-extrabold text-white shadow-[0_0_18px_rgba(217,70,239,0.35)] transition cursor-pointer"
          >
            <Camera className="w-4 h-4 shrink-0" />
            <span className="sm:hidden">Thêm</span>
            <span className="hidden sm:inline">Chụp &amp; Thêm</span>
          </button>
        </form>

        {players.length > 0 && (
          <div className="mt-3.5 space-y-3">
            <div className="flex flex-wrap gap-2">
              {players.map((p, idx) => {
                const isFirst = idx === 0 && players.length >= 2;
                const isHighlighted = highlightIdx === idx;
                return (
                  <span
                    key={p.id}
                    className={`inline-flex items-center gap-1.5 rounded-full border pl-2 pr-2 py-1.5 text-xs font-bold transition-all ${
                      isHighlighted
                        ? 'border-amber-300 bg-amber-500/35 text-white scale-105 shadow-[0_0_18px_rgba(251,191,36,0.65)]'
                        : isFirst
                        ? 'border-amber-400/50 bg-amber-500/15 text-amber-100'
                        : 'border-white/15 bg-white/[0.07] text-white'
                    }`}
                  >
                    <button
                      type="button"
                      title="Chạm để chụp / đổi ảnh chân dung"
                      onClick={() =>
                        setCameraModalState({
                          open: true,
                          mode: 'EDIT',
                          pendingName: p.name,
                          editingPlayerId: p.id,
                          existingPhoto: p.photoUrl,
                        })
                      }
                      className="relative flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-fuchsia-400/50 bg-white/10 hover:scale-105 transition cursor-pointer"
                    >
                      {p.photoUrl ? (
                        <img
                          src={p.photoUrl}
                          alt={p.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="text-sm">{p.avatar}</span>
                      )}
                    </button>
                    <span className="text-white/45 text-[10px]">{idx + 1}.</span>
                    <span>{p.name}</span>
                    {!p.photoUrl && (
                      <button
                        type="button"
                        title="Chụp ảnh bổ sung"
                        onClick={() =>
                          setCameraModalState({
                            open: true,
                            mode: 'EDIT',
                            pendingName: p.name,
                            editingPlayerId: p.id,
                          })
                        }
                        className="rounded-full bg-fuchsia-500/20 p-1 text-fuchsia-300 hover:bg-fuchsia-500/35 transition cursor-pointer"
                      >
                        <Camera className="w-3 h-3" />
                      </button>
                    )}
                    {isFirst && !isSpinningOrder && (
                      <span className="ml-0.5 inline-flex items-center gap-0.5 rounded-full bg-amber-400/25 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-200">
                        <Crown className="w-2.5 h-2.5" />
                        Bốc trước
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        onRemovePlayer(p.id);
                        setPickedFirstBanner(null);
                      }}
                      className="ml-0.5 rounded-full p-0.5 text-white/50 hover:bg-white/15 hover:text-rose-300 transition cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                );
              })}
            </div>

            {players.length >= 2 && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  disabled={isSpinningOrder}
                  onClick={handleSpinWhoGoesFirst}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-amber-400/40 bg-gradient-to-r from-amber-500/20 via-orange-500/20 to-fuchsia-500/20 hover:from-amber-500/30 hover:to-fuchsia-500/30 active:scale-[0.98] px-4 py-2.5 text-xs font-extrabold text-amber-200 shadow-[0_0_18px_rgba(245,158,11,0.18)] transition cursor-pointer disabled:opacity-60"
                >
                  <Dices className={`w-4 h-4 text-amber-300 ${isSpinningOrder ? 'animate-spin' : ''}`} />
                  <span>
                    {isSpinningOrder
                      ? 'Đang quay chọn người mở bát...'
                      : 'Trộn thứ tự & Quay ai bốc trước'}
                  </span>
                </button>

                {pickedFirstBanner && (
                  <span className="text-xs font-bold text-emerald-300 animate-card-deal">
                    🎯 {pickedFirstBanner}
                  </span>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Step 2: Select Decks */}
      <section className="mt-5 rounded-3xl border border-white/10 bg-[#140c29]/90 p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-fuchsia-300" />
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
              2. Chọn bộ bài ({selectedDecks.filter((id) => visibleDecks.some((d) => d.id === id)).length}/{visibleDecks.length})
            </h2>
          </div>

          <button
            type="button"
            onClick={onSelectAllDecks}
            className="text-xs font-bold text-fuchsia-300 hover:underline cursor-pointer"
          >
            Chọn tất cả {visibleDecks.length} bộ
          </button>
        </div>

        <p className="mt-1 text-xs text-white/55">
          Có thể chọn 1 bộ chuyên biệt hoặc kết hợp nhiều bộ để bốc ngẫu nhiên đầy bất ngờ.
        </p>

        <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {visibleDecks.map((deck) => {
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

      <CameraCaptureModal
        isOpen={cameraModalState.open}
        playerName={cameraModalState.pendingName}
        initialPhoto={cameraModalState.existingPhoto}
        onConfirmPhoto={handleConfirmCameraPhoto}
        onSkipPhoto={cameraModalState.mode === 'NEW' ? handleSkipCameraPhoto : undefined}
        onClose={() =>
          setCameraModalState({ open: false, mode: 'NEW', pendingName: '' })
        }
      />
    </div>
  );
};

import React, { useState } from 'react';
import { X, Plus, Trash2, Sparkles } from 'lucide-react';
import { CardCategory, DeckId, Difficulty, GameCard, GameDeckMeta } from '../types/game';

interface CustomCardModalProps {
  visibleDecks: GameDeckMeta[];
  isOpen: boolean;
  onClose: () => void;
  customCards: GameCard[];
  onAddCard: (card: GameCard) => void;
  onDeleteCard: (id: string) => void;
}

const CATEGORIES: CardCategory[] = [
  'Cà khịa',
  'Hài hước',
  'Skinship',
  'Tình cảm',
  'Cá nhân',
  'Tình bạn',
  'Âm nhạc',
  'Vận động',
  'Tư duy',
  'Tập thể',
  'Bí ẩn',
];

const DIFFICULTIES: Difficulty[] = ['Easy', 'Medium', 'Hard', 'Extreme'];

export const CustomCardModal: React.FC<CustomCardModalProps> = ({
  visibleDecks,
  isOpen,
  onClose,
  customCards,
  onAddCard,
  onDeleteCard,
}) => {
  const [deckId, setDeckId] = useState<DeckId>('CRAZY_CHALLENGE');
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [category, setCategory] = useState<CardCategory>('Hài hước');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState<string>('');
  const [altDrinkPenalty, setAltDrinkPenalty] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    const parsedDuration = duration ? parseInt(duration, 10) : undefined;
    const newCard: GameCard = {
      id: `CUSTOM_${Date.now()}`,
      deckId,
      category,
      difficulty,
      title: title.trim(),
      description: description.trim(),
      duration: parsedDuration && parsedDuration > 0 ? parsedDuration : undefined,
      altDrinkPenalty: altDrinkPenalty.trim() || 'Không làm được thì nhấp 1 ngụm vui vẻ!',
      isCustom: true,
    };

    onAddCard(newCard);
    setTitle('');
    setDescription('');
    setDuration('');
    setAltDrinkPenalty('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md p-0 sm:p-4">
      <div className="relative flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-fuchsia-500/30 bg-[#130b24] shadow-[0_0_50px_rgba(217,70,239,0.25)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-fuchsia-400" />
            <h3 className="text-lg font-extrabold text-white">Tự Tạo Thẻ Bài Riêng</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-white/10 p-2 text-white/70 hover:bg-white/20 hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-5 space-y-5">
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-white/65 mb-1">
                  Thuộc bộ bài
                </label>
                <select
                  value={deckId}
                  onChange={(e) => setDeckId(e.target.value as DeckId)}
                  className="w-full rounded-xl border border-white/15 bg-[#1d1236] px-3 py-2.5 text-sm text-white focus:border-fuchsia-400 focus:outline-none"
                >
                  {visibleDecks.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.emoji} {d.viName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-white/65 mb-1">
                  Độ khó
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                  className="w-full rounded-xl border border-white/15 bg-[#1d1236] px-3 py-2.5 text-sm text-white focus:border-fuchsia-400 focus:outline-none"
                >
                  {DIFFICULTIES.map((df) => (
                    <option key={df} value={df}>
                      {df}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-white/65 mb-1">
                  Nhóm nội dung
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CardCategory)}
                  className="w-full rounded-xl border border-white/15 bg-[#1d1236] px-3 py-2.5 text-sm text-white focus:border-fuchsia-400 focus:outline-none"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-white/65 mb-1">
                  Đếm ngược (giây - tùy chọn)
                </label>
                <input
                  type="number"
                  min={5}
                  max={300}
                  placeholder="VD: 30"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#1d1236] px-3 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-fuchsia-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/65 mb-1">
                Tiêu đề thẻ bài *
              </label>
              <input
                type="text"
                required
                maxLength={70}
                placeholder="VD: Kể tên 3 tật xấu của chủ xị"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#1d1236] px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-fuchsia-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/65 mb-1">
                Nội dung nhiệm vụ / câu hỏi *
              </label>
              <textarea
                required
                rows={3}
                maxLength={280}
                placeholder="Nhập chi tiết thử thách đặc sản riêng của hội bạn..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#1d1236] px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-fuchsia-400 focus:outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/65 mb-1">
                Hình phạt thay thế (tùy chọn)
              </label>
              <input
                type="text"
                maxLength={100}
                placeholder="VD: Ngại trả lời thì nhấp 1 ngụm hoặc bao trà đá!"
                value={altDrinkPenalty}
                onChange={(e) => setAltDrinkPenalty(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#1d1236] px-3.5 py-2 text-sm text-white placeholder:text-white/30 focus:border-fuchsia-400 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-fuchsia-600 to-orange-500 py-3 text-sm font-extrabold text-white shadow-[0_0_20px_rgba(217,70,239,0.4)] hover:brightness-110 active:scale-[0.99] transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Lưu Vào Bộ Bài ({customCards.length} thẻ đã tạo)
            </button>
          </form>

          {/* Existing Custom Cards List */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white/50 mb-2.5">
              Danh sách thẻ tự tạo ({customCards.length})
            </h4>
            {customCards.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-white/10 py-6 text-center text-xs text-white/45">
                Chưa có thẻ tự tạo nào. Hãy thêm thử thách "độc quyền" cho nhóm của bạn!
              </p>
            ) : (
              <div className="space-y-2">
                {customCards.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-start justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-fuchsia-300">
                          {c.title}
                        </span>
                        <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-white/65">
                          {c.difficulty}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-white/70 line-clamp-2">
                        {c.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteCard(c.id)}
                      className="rounded-xl p-2 text-rose-400 hover:bg-rose-500/15 transition shrink-0 cursor-pointer"
                      title="Xóa thẻ"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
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

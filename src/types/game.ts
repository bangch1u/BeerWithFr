export type DeckId =
  | 'TRUTH_OR_DARE'
  | 'DRINK_OR_DARE'
  | 'NEVER_HAVE_I_EVER'
  | 'CRAZY_CHALLENGE'
  | 'MOST_LIKELY'
  | 'KINGS_CUP'
  | 'MYSTERY_CARD'
  | 'SPICY_FLIRTY'
  | 'TROLL_MEME';

export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Extreme';

export type CardCategory =
  | 'Hài hước'
  | 'Cà khịa'
  | 'Cá nhân'
  | 'Tình bạn'
  | 'Tình cảm'
  | 'Skinship'
  | 'Âm nhạc'
  | 'Vận động'
  | 'Tư duy'
  | 'Tập thể'
  | 'May mắn'
  | 'Bí ẩn'
  | 'Luật Vua';

export type CardSubType =
  | 'TRUTH'
  | 'DARE'
  | 'DRINK'
  | 'RULE'
  | 'VOTE'
  | 'SPECIAL'
  | 'FLIRT'
  | 'TROLL';

export interface GameCard {
  id: string;
  deckId: DeckId;
  subType?: CardSubType;
  pokerRank?: string; // Cho bộ King's Cup: A, 2..10, J, Q, K
  pokerSuit?: '♠' | '♥' | '♦' | '♣';
  category: CardCategory;
  difficulty: Difficulty;
  title: string;
  description: string;
  altDrinkPenalty?: string; // Gợi ý uống hoặc phạt vui an toàn (bao gồm lựa chọn không cồn)
  duration?: number; // Thời gian đếm ngược (giây) nếu là thử thách có giới hạn giờ
  isCustom?: boolean;
}

export interface GameDeckMeta {
  id: DeckId;
  number: string;
  name: string;
  viName: string;
  tagline: string;
  description: string;
  emoji: string;
  gradient: string;
  borderGlow: string;
  accentText: string;
  badgeBg: string;
}

export interface Player {
  id: string;
  name: string;
  avatar: string;
  photoUrl?: string;
  completedCount: number;
  drinkCount: number;
  skipCount: number;
}

export interface HistoryEntry {
  id: string;
  playerName: string;
  cardTitle: string;
  deckName: string;
  outcome: 'completed' | 'drank' | 'skipped';
  timestamp: number;
}

export type ScreenView = 'HOME' | 'LOBBY' | 'TABLE' | 'CUSTOM_CARDS';

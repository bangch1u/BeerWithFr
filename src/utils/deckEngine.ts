import { DeckId, Difficulty, GameCard } from '../types/game';

/**
 * Thuật toán xáo bài chuẩn Fisher-Yates không thiên vị
 */
export function shuffleCards<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Lọc danh sách thẻ hợp lệ theo Bộ bài & Độ khó người chơi đã chọn
 */
export function filterPool(
  allCards: GameCard[],
  selectedDecks: DeckId[],
  selectedDifficulties: Difficulty[]
): GameCard[] {
  const deckSet = new Set(selectedDecks);
  const diffSet = new Set(selectedDifficulties);
  return allCards.filter(
    (card) => deckSet.has(card.deckId) && diffSet.has(card.difficulty)
  );
}

/**
 * Rút 1 lá bài mới đảm bảo KHÔNG TRÙNG LẶP cho tới khi hết sạch bộ bài.
 * Trả về lá bài vừa rút, danh sách ID đã sử dụng mới, và cờ báo hiệu vừa xáo lại vòng mới.
 */
export function drawNextUniqueCard(
  pool: GameCard[],
  usedIds: Set<string>,
  currentCardId?: string
): {
  card: GameCard | null;
  nextUsedIds: Set<string>;
  reshuffled: boolean;
} {
  if (pool.length === 0) {
    return { card: null, nextUsedIds: usedIds, reshuffled: false };
  }

  let available = pool.filter((c) => !usedIds.has(c.id));
  let reshuffled = false;
  let updatedUsed = new Set(usedIds);

  // Khi đã rút hết toàn bộ bài trong bộ đang chọn -> tự động xáo lại từ đầu!
  if (available.length === 0) {
    reshuffled = true;
    updatedUsed = new Set<string>();
    // Tránh bốc lại đúng lá vừa mới hiển thị ngay sát trước đó nếu bộ có > 1 lá
    available =
      pool.length > 1 && currentCardId
        ? pool.filter((c) => c.id !== currentCardId)
        : [...pool];
  }

  const shuffled = shuffleCards(available);
  const chosen = shuffled[0];
  updatedUsed.add(chosen.id);

  return {
    card: chosen,
    nextUsedIds: updatedUsed,
    reshuffled,
  };
}

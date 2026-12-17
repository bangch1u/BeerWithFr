import { DeckId, Difficulty, GameCard, Player } from '../types/game';
import { GAME_DECKS } from '../data/decks';

const KEYS = {
  CUSTOM_CARDS: 'sip_dare_custom_cards_v1',
  PLAYERS: 'sip_dare_players_v1',
  SOUND: 'sip_dare_sound_v1',
  PREFS: 'sip_dare_prefs_v2',
  HIDE_DECK_8: 'sip_dare_hide_d8_v1',
};

export interface SavedPrefs {
  selectedDecks: DeckId[];
  selectedDifficulties: Difficulty[];
}

const AVATARS = ['🍻', '🔥', '😎', '🦊', '🐯', '🦄', '⚡', '👑', '🎉', '🥂', '🐙', '🚀'];

export function pickAvatar(index: number): string {
  return AVATARS[index % AVATARS.length];
}

export function loadCustomCards(): GameCard[] {
  try {
    const raw = localStorage.getItem(KEYS.CUSTOM_CARDS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCustomCards(cards: GameCard[]): void {
  try {
    localStorage.setItem(KEYS.CUSTOM_CARDS, JSON.stringify(cards));
  } catch {
    // ignore storage quota errors
  }
}

export function loadPlayers(): Player[] {
  try {
    const raw = localStorage.getItem(KEYS.PLAYERS);
    if (raw) {
      const parsed = JSON.parse(raw) as Player[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // fallback
  }
  return [];
}

export function savePlayers(players: Player[]): void {
  try {
    localStorage.setItem(KEYS.PLAYERS, JSON.stringify(players));
  } catch {
    // ignore
  }
}

export function loadSoundSetting(): boolean {
  try {
    const raw = localStorage.getItem(KEYS.SOUND);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
  }
}

export function saveSoundSetting(enabled: boolean): void {
  try {
    localStorage.setItem(KEYS.SOUND, String(enabled));
  } catch {
    // ignore
  }
}

export function loadPrefs(): SavedPrefs {
  try {
    const raw = localStorage.getItem(KEYS.PREFS);
    if (raw) {
      const parsed = JSON.parse(raw) as SavedPrefs;
      if (
        Array.isArray(parsed.selectedDecks) &&
        parsed.selectedDecks.length > 0 &&
        Array.isArray(parsed.selectedDifficulties) &&
        parsed.selectedDifficulties.length > 0
      ) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return {
    selectedDecks: GAME_DECKS.map((d) => d.id),
    selectedDifficulties: ['Easy', 'Medium', 'Hard', 'Extreme'],
  };
}

export function savePrefs(prefs: SavedPrefs): void {
  try {
    localStorage.setItem(KEYS.PREFS, JSON.stringify(prefs));
  } catch {
    // ignore
  }
}

export function loadHideDeck8(): boolean {
  try {
    return localStorage.getItem(KEYS.HIDE_DECK_8) === 'true';
  } catch {
    return false;
  }
}

export function saveHideDeck8(hidden: boolean): void {
  try {
    localStorage.setItem(KEYS.HIDE_DECK_8, String(hidden));
  } catch {
    // ignore
  }
}

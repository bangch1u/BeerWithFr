import React, { useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  DeckId,
  Difficulty,
  GameCard,
  HistoryEntry,
  Player,
  ScreenView,
} from './types/game';
import { DEFAULT_CARDS } from './data/cards';
import { DECK_MAP, GAME_DECKS } from './data/decks';
import { drawNextUniqueCard, filterPool, shuffleCards } from './utils/deckEngine';
import { soundFX } from './utils/sound';
import {
  loadCustomCards,
  loadHideDeck8,
  loadPlayers,
  loadPrefs,
  loadSoundSetting,
  pickAvatar,
  saveCustomCards,
  saveHideDeck8,
  savePlayers,
  savePrefs,
  saveSoundSetting,
} from './utils/storage';
import { HomeScreen } from './components/HomeScreen';
import { LobbyScreen } from './components/LobbyScreen';
import { GameTableScreen } from './components/GameTableScreen';
import { CustomCardModal } from './components/CustomCardModal';
import { ScoreboardModal } from './components/ScoreboardModal';

export const App: React.FC = () => {
  const initialPrefs = useMemo(() => loadPrefs(), []);

  const [screen, setScreen] = useState<ScreenView>('HOME');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    const val = loadSoundSetting();
    soundFX.enabled = val;
    return val;
  });

  const [customCards, setCustomCards] = useState<GameCard[]>(() => loadCustomCards());
  const [isDeck8Hidden, setIsDeck8Hidden] = useState<boolean>(() => loadHideDeck8());
  const [players, setPlayers] = useState<Player[]>(() => loadPlayers());
  const [selectedDecks, setSelectedDecks] = useState<DeckId[]>(initialPrefs.selectedDecks);
  const [selectedDifficulties, setSelectedDifficulties] = useState<Difficulty[]>(
    initialPrefs.selectedDifficulties
  );

  // Active Game Session State
  const [currentCard, setCurrentCard] = useState<GameCard | null>(null);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [usedCardIds, setUsedCardIds] = useState<Set<string>>(() => new Set());
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState<number>(0);
  const [revealedPlayer, setRevealedPlayer] = useState<Player | null>(null);
  const [turnDirection, setTurnDirection] = useState<1 | -1>(1);
  const [reshuffleBanner, setReshuffleBanner] = useState<boolean>(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  // Modals
  const [isCustomModalOpen, setIsCustomModalOpen] = useState<boolean>(false);
  const [isScoreboardOpen, setIsScoreboardOpen] = useState<boolean>(false);

  // Persist changes
  useEffect(() => {
    saveCustomCards(customCards);
  }, [customCards]);

  useEffect(() => {
    savePlayers(players);
  }, [players]);

  useEffect(() => {
    savePrefs({ selectedDecks, selectedDifficulties });
  }, [selectedDecks, selectedDifficulties]);

  const visibleDecks = useMemo(
    () =>
      isDeck8Hidden
        ? GAME_DECKS.filter((d) => d.id !== 'SPICY_FLIRTY')
        : GAME_DECKS,
    [isDeck8Hidden]
  );

  const allCards = useMemo(() => {
    const merged = [...DEFAULT_CARDS, ...customCards];
    if (isDeck8Hidden) {
      return merged.filter((c) => c.deckId !== 'SPICY_FLIRTY');
    }
    return merged;
  }, [customCards, isDeck8Hidden]);

  const deckCardCounts = useMemo(() => {
    const counts = {} as Record<DeckId, number>;
    for (const d of GAME_DECKS) counts[d.id] = 0;
    for (const c of allCards) {
      counts[c.deckId] = (counts[c.deckId] || 0) + 1;
    }
    return counts;
  }, [allCards]);

  const effectiveSelectedDecks = useMemo(() => {
    const filtered = isDeck8Hidden
      ? selectedDecks.filter((id) => id !== 'SPICY_FLIRTY')
      : selectedDecks;
    return filtered.length > 0 ? filtered : [visibleDecks[0].id];
  }, [selectedDecks, isDeck8Hidden, visibleDecks]);

  const activePool = useMemo(
    () => filterPool(allCards, effectiveSelectedDecks, selectedDifficulties),
    [allCards, effectiveSelectedDecks, selectedDifficulties]
  );

  const handleSecretToggleDeck8 = () => {
    setIsDeck8Hidden((prev) => {
      const nextHidden = !prev;
      saveHideDeck8(nextHidden);
      soundFX.vibrate(20);
      soundFX.playTick();
      if (!nextHidden) {
        // Khi mở khóa lại Deck 8 thì tự động bật Deck 8 vào danh sách đang chọn
        setSelectedDecks((curr) =>
          curr.includes('SPICY_FLIRTY') ? curr : [...curr, 'SPICY_FLIRTY']
        );
      }
      setUsedCardIds(new Set());
      return nextHidden;
    });
  };

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundFX.enabled = next;
      saveSoundSetting(next);
      if (next) soundFX.playFlip();
      return next;
    });
  };

  // Player management
  const handleAddPlayer = (name: string, photoUrl?: string) => {
    setPlayers((prev) => [
      ...prev,
      {
        id: `P_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name,
        avatar: pickAvatar(prev.length),
        photoUrl,
        completedCount: 0,
        drinkCount: 0,
        skipCount: 0,
      },
    ]);
  };

  const handleUpdatePlayerPhoto = (id: string, photoUrl: string) => {
    setPlayers((prev) =>
      prev.map((p) => (p.id === id ? { ...p, photoUrl } : p))
    );
    setRevealedPlayer((prev) =>
      prev && prev.id === id ? { ...prev, photoUrl } : prev
    );
  };

  const handleRemovePlayer = (id: string) => {
    setPlayers((prev) => {
      const next = prev.filter((p) => p.id !== id);
      if (currentPlayerIndex >= next.length) {
        setCurrentPlayerIndex(0);
      }
      return next;
    });
  };

  const handleAddQuickGroup = () => {
    const sampleNames = ['Chiến Hữu 1', 'Chiến Hữu 2', 'Chiến Hữu 3', 'Chiến Hữu 4'];
    setPlayers(
      sampleNames.map((name, idx) => ({
        id: `P_${Date.now()}_${idx}`,
        name,
        avatar: pickAvatar(idx),
        completedCount: 0,
        drinkCount: 0,
        skipCount: 0,
      }))
    );
  };

  const handleClearPlayers = () => {
    setPlayers([]);
    setCurrentPlayerIndex(0);
  };

  const handleShufflePlayersOrder = (): Player | null => {
    if (players.length < 2) return players[0] || null;
    const shuffled = shuffleCards(players);
    setPlayers(shuffled);
    setCurrentPlayerIndex(0);
    confetti({
      particleCount: 35,
      spread: 55,
      origin: { y: 0.45 },
      colors: ['#fbbf24', '#e879f9', '#22d3ee'],
    });
    return shuffled[0];
  };

  // Deck & Difficulty Filters
  const handleToggleDeck = (id: DeckId) => {
    setSelectedDecks((prev) => {
      const visibleSelected = prev.filter((d) =>
        visibleDecks.some((vd) => vd.id === d)
      );
      if (prev.includes(id)) {
        return visibleSelected.length > 1 ? prev.filter((d) => d !== id) : prev;
      }
      return [...prev, id];
    });
    setUsedCardIds(new Set());
  };

  const handleSelectAllDecks = () => {
    setSelectedDecks(visibleDecks.map((d) => d.id));
    setUsedCardIds(new Set());
  };

  const handleToggleDifficulty = (diff: Difficulty) => {
    setSelectedDifficulties((prev) => {
      if (prev.includes(diff)) {
        return prev.length > 1 ? prev.filter((d) => d !== diff) : prev;
      }
      return [...prev, diff];
    });
    setUsedCardIds(new Set());
  };

  // Custom Cards
  const handleAddCustomCard = (card: GameCard) => {
    setCustomCards((prev) => [card, ...prev]);
    soundFX.playComplete();
  };

  const handleDeleteCustomCard = (id: string) => {
    setCustomCards((prev) => prev.filter((c) => c.id !== id));
  };

  // Launch Modes
  const startTableSession = (decksToUse: DeckId[], diffsToUse?: Difficulty[]) => {
    setSelectedDecks(decksToUse);
    if (diffsToUse) {
      setSelectedDifficulties(diffsToUse);
    }
    setUsedCardIds(new Set());
    setIsFlipped(false);
    setReshuffleBanner(false);
    soundFX.playShuffle();
    setScreen('TABLE');
  };

  const handleQuickPlayAll = () => {
    startTableSession(
      visibleDecks.map((d) => d.id),
      ['Easy', 'Medium', 'Hard', 'Extreme']
    );
  };

  const handleQuickPlaySingleDeck = (deckId: DeckId) => {
    startTableSession([deckId], ['Easy', 'Medium', 'Hard', 'Extreme']);
  };

  // Trigger celebratory effects on special cards
  const triggerRevealEffects = (card: GameCard) => {
    const isSpecial =
      card.deckId === 'MYSTERY_CARD' ||
      card.pokerRank === 'K' ||
      card.pokerRank === 'A' ||
      card.difficulty === 'Extreme';

    if (isSpecial) {
      soundFX.playSpecialReveal();
      confetti({
        particleCount: 55,
        spread: 65,
        origin: { y: 0.58 },
        colors: ['#e879f9', '#f43f5e', '#fbbf24', '#22d3ee'],
      });
    } else {
      soundFX.playFlip();
    }

    // Nếu bốc trúng lá MYS_002 (Đảo Chiều Vòng Quay) thì tự động đảo chiều luôn!
    if (card.id === 'MYS_002') {
      setTurnDirection((d) => (d === 1 ? -1 : 1));
    }
  };

  // Flip & Draw Next Unique Card
  const handleFlipCard = () => {
    if (isFlipped || activePool.length === 0) return;

    const { card, nextUsedIds, reshuffled } = drawNextUniqueCard(
      activePool,
      usedCardIds,
      currentCard?.id
    );

    if (!card) return;

    const activePlayer =
      players.length > 0 ? players[currentPlayerIndex % players.length] : null;
    setRevealedPlayer(activePlayer);
    setCurrentCard(card);
    setUsedCardIds(nextUsedIds);
    setReshuffleBanner(reshuffled);
    setIsFlipped(true);
    triggerRevealEffects(card);
  };

  const advancePlayerTurn = () => {
    if (players.length > 0) {
      setCurrentPlayerIndex(
        (prev) => (prev + turnDirection + players.length) % players.length
      );
    }
  };

  const recordOutcome = (outcome: 'completed' | 'drank' | 'skipped') => {
    if (!currentCard) return;

    const activePlayer =
      players.length > 0 ? players[currentPlayerIndex % players.length] : null;

    if (activePlayer) {
      setPlayers((prev) =>
        prev.map((p, idx) => {
          if (idx !== currentPlayerIndex % prev.length) return p;
          return {
            ...p,
            completedCount:
              outcome === 'completed' ? p.completedCount + 1 : p.completedCount,
            drinkCount: outcome === 'drank' ? p.drinkCount + 1 : p.drinkCount,
            skipCount: outcome === 'skipped' ? p.skipCount + 1 : p.skipCount,
          };
        })
      );
    }

    const deckMeta = DECK_MAP[currentCard.deckId];
    setHistory((prev) => [
      {
        id: `H_${Date.now()}`,
        playerName: activePlayer ? `${activePlayer.avatar} ${activePlayer.name}` : 'Bàn tiệc',
        cardTitle: currentCard.title,
        deckName: deckMeta ? deckMeta.viName : currentCard.deckId,
        outcome,
        timestamp: Date.now(),
      },
      ...prev,
    ]);
  };

  const handleCompleteMission = () => {
    soundFX.playComplete();
    recordOutcome('completed');
    setIsFlipped(false);
    setReshuffleBanner(false);
    advancePlayerTurn();
  };

  const handleDrinkPenalty = () => {
    soundFX.playDrinkClink();
    recordOutcome('drank');
    setIsFlipped(false);
    setReshuffleBanner(false);
    advancePlayerTurn();
  };

  const handleSkipTurn = () => {
    soundFX.playFlip();
    recordOutcome('skipped');
    setIsFlipped(false);
    setReshuffleBanner(false);
    advancePlayerTurn();
  };

  const handleRedrawSameTurn = () => {
    if (activePool.length === 0) return;
    setIsFlipped(false);
    setTimeout(() => {
      const { card, nextUsedIds, reshuffled } = drawNextUniqueCard(
        activePool,
        usedCardIds,
        currentCard?.id
      );
      if (!card) return;
      const activePlayer =
        players.length > 0 ? players[currentPlayerIndex % players.length] : null;
      setRevealedPlayer(activePlayer);
      setCurrentCard(card);
      setUsedCardIds(nextUsedIds);
      setReshuffleBanner(reshuffled);
      setIsFlipped(true);
      triggerRevealEffects(card);
    }, 260);
  };

  const handleForceReshuffle = () => {
    soundFX.playShuffle();
    setIsFlipped(false);
    setUsedCardIds(new Set());
    setReshuffleBanner(true);
  };

  const handleResetStats = () => {
    setPlayers((prev) =>
      prev.map((p) => ({ ...p, completedCount: 0, drinkCount: 0, skipCount: 0 }))
    );
    setHistory([]);
  };

  return (
    <div className="min-h-[100dvh] w-full text-white">
      {screen === 'HOME' && (
        <HomeScreen
          visibleDecks={visibleDecks}
          isDeck8Hidden={isDeck8Hidden}
          onSecretToggleDeck8={handleSecretToggleDeck8}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          onQuickPlayAll={handleQuickPlayAll}
          onQuickPlaySingleDeck={handleQuickPlaySingleDeck}
          onOpenLobby={() => setScreen('LOBBY')}
          onOpenCustomCards={() => setIsCustomModalOpen(true)}
          totalCardsCount={allCards.length}
          customCardsCount={customCards.length}
          deckCardCounts={deckCardCounts}
        />
      )}

      {screen === 'LOBBY' && (
        <LobbyScreen
          visibleDecks={visibleDecks}
          onSecretToggleDeck8={handleSecretToggleDeck8}
          players={players}
          onAddPlayer={handleAddPlayer}
          onUpdatePlayerPhoto={handleUpdatePlayerPhoto}
          onRemovePlayer={handleRemovePlayer}
          onShufflePlayersOrder={handleShufflePlayersOrder}
          onAddQuickGroup={handleAddQuickGroup}
          onClearPlayers={handleClearPlayers}
          selectedDecks={effectiveSelectedDecks}
          onToggleDeck={handleToggleDeck}
          onSelectAllDecks={handleSelectAllDecks}
          selectedDifficulties={selectedDifficulties}
          onToggleDifficulty={handleToggleDifficulty}
          matchingCardsCount={activePool.length}
          onStartGame={() => startTableSession(effectiveSelectedDecks)}
          onBackHome={() => setScreen('HOME')}
          onOpenCustomCards={() => setIsCustomModalOpen(true)}
          customCardsCount={customCards.length}
        />
      )}

      {screen === 'TABLE' && (
        <GameTableScreen
          currentCard={currentCard}
          isFlipped={isFlipped}
          onFlipCard={handleFlipCard}
          onCompleteMission={handleCompleteMission}
          onDrinkPenalty={handleDrinkPenalty}
          onRedrawSameTurn={handleRedrawSameTurn}
          onSkipTurn={handleSkipTurn}
          onForceReshuffle={handleForceReshuffle}
          players={players}
          currentPlayerIndex={currentPlayerIndex}
          revealedPlayer={revealedPlayer}
          turnDirection={turnDirection}
          onToggleDirection={() => setTurnDirection((d) => (d === 1 ? -1 : 1))}
          onSelectPlayerTurn={(idx) => setCurrentPlayerIndex(idx)}
          usedCount={usedCardIds.size}
          totalPoolCount={activePool.length}
          reshuffleBanner={reshuffleBanner}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          onOpenLobby={() => {
            setIsFlipped(false);
            setScreen('LOBBY');
          }}
          onOpenScoreboard={() => setIsScoreboardOpen(true)}
          onBackHome={() => {
            setIsFlipped(false);
            setScreen('HOME');
          }}
        />
      )}

      <CustomCardModal
        visibleDecks={visibleDecks}
        isOpen={isCustomModalOpen}
        onClose={() => setIsCustomModalOpen(false)}
        customCards={customCards}
        onAddCard={handleAddCustomCard}
        onDeleteCard={handleDeleteCustomCard}
      />

      <ScoreboardModal
        isOpen={isScoreboardOpen}
        onClose={() => setIsScoreboardOpen(false)}
        players={players}
        history={history}
        onResetStats={handleResetStats}
      />
    </div>
  );
};

export default App;

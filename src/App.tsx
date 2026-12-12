import React, { useState, useEffect } from 'react';
import { TitleInput } from './components/TitleInput';
import { GameBoard } from './components/GameBoard';
import { ResultModal } from './components/ResultModal';
import { Level, GameState } from './types/game';
import {
  createAnagramCards,
  toggleCardSelection,
  toggleCardUsed,
  groupSelectedCards,
  ungroupCard,
  moveCardContainer,
  getUserAnswersFromCards,
  checkAnswers,
} from './utils/gameLogic';
import { decodeProblem } from './utils/share';
import { PresetTitle } from './types/preset';
import { getRandomPresetTitle } from './utils/presetTitles';

export default function App() {
  const [stage, setStage] = useState<'input' | 'playing'>('input');
  const [isRandomMode, setIsRandomMode] = useState<boolean>(false);
  const [currentPresetId, setCurrentPresetId] = useState<string | undefined>(undefined);
  const [currentAffiliateUrl, setCurrentAffiliateUrl] = useState<string | null | undefined>(
    undefined
  );

  const [gameState, setGameState] = useState<GameState>({
    level: 1,
    titles: [],
    cards: [],
    userAnswers: [],
    isSubmitted: false,
    isCorrect: null,
  });

  // Handle shared URL auto-loading on mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const sharedParam = urlParams.get('p');
    if (sharedParam) {
      const decoded = decodeProblem(sharedParam);
      if (decoded) {
        handleStartCustomGame(decoded.level, decoded.titles);
      }
    }
  }, []);

  const handleStartCustomGame = (level: Level, titles: string[]) => {
    setIsRandomMode(false);
    setCurrentPresetId(undefined);
    setCurrentAffiliateUrl(undefined);

    const cards = createAnagramCards(titles);
    setGameState({
      level,
      titles,
      cards,
      userAnswers: Array(level).fill(''),
      isSubmitted: false,
      isCorrect: null,
    });
    setStage('playing');
  };

  const handleStartRandomGame = (preset: PresetTitle) => {
    setIsRandomMode(true);
    setCurrentPresetId(preset.id);
    setCurrentAffiliateUrl(preset.affiliateUrl);

    const cards = createAnagramCards([preset.title]);
    setGameState({
      level: 1,
      titles: [preset.title],
      cards,
      userAnswers: [''],
      isSubmitted: false,
      isCorrect: null,
    });
    setStage('playing');
  };

  const handleNextRandomProblem = () => {
    const nextPreset = getRandomPresetTitle(currentPresetId);
    if (nextPreset) {
      handleStartRandomGame(nextPreset);
    } else {
      handleReset();
    }
  };

  const handleToggleSelect = (cardId: string) => {
    setGameState((prev) => ({
      ...prev,
      cards: toggleCardSelection(prev.cards, cardId),
    }));
  };

  const handleToggleUsed = (cardId: string) => {
    setGameState((prev) => ({
      ...prev,
      cards: toggleCardUsed(prev.cards, cardId),
    }));
  };

  const handleGroupSelected = () => {
    setGameState((prev) => {
      const newCards = groupSelectedCards(prev.cards);
      return {
        ...prev,
        cards: newCards,
        userAnswers: getUserAnswersFromCards(newCards, prev.level),
      };
    });
  };

  const handleUngroup = (cardId: string) => {
    setGameState((prev) => {
      const newCards = ungroupCard(prev.cards, cardId);
      return {
        ...prev,
        cards: newCards,
        userAnswers: getUserAnswersFromCards(newCards, prev.level),
      };
    });
  };

  const handleMoveCardContainer = (
    sourceDroppableId: string,
    sourceIndex: number,
    destDroppableId: string,
    destIndex: number
  ) => {
    setGameState((prev) => {
      const newCards = moveCardContainer(
        prev.cards,
        sourceDroppableId,
        sourceIndex,
        destDroppableId,
        destIndex
      );
      return {
        ...prev,
        cards: newCards,
        userAnswers: getUserAnswersFromCards(newCards, prev.level),
      };
    });
  };

  const handleSubmitAnswer = () => {
    const answers = getUserAnswersFromCards(gameState.cards, gameState.level);
    const isCorrect = checkAnswers(answers, gameState.titles);
    setGameState((prev) => ({
      ...prev,
      userAnswers: answers,
      isSubmitted: true,
      isCorrect,
    }));
  };

  const handleReset = () => {
    if (window.location.search) {
      window.history.pushState({}, '', window.location.pathname);
    }

    setStage('input');
    setIsRandomMode(false);
    setCurrentPresetId(undefined);
    setCurrentAffiliateUrl(undefined);
    setGameState({
      level: 1,
      titles: [],
      cards: [],
      userAnswers: [],
      isSubmitted: false,
      isCorrect: null,
    });
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 py-5 sm:py-8 px-3 sm:px-4 font-sans antialiased">
      <header className="max-w-3xl mx-auto mb-5 sm:mb-8 text-center">
        <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-rose-400 to-purple-400 inline-block">
          AVアナグラム
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          シャッフルされた文字から元のAVタイトルを推測する無料アナグラムゲーム
        </p>
      </header>

      <main className="container mx-auto">
        {stage === 'input' ? (
          <TitleInput
            onStartGame={handleStartCustomGame}
            onStartRandomGame={handleStartRandomGame}
          />
        ) : (
          <GameBoard
            level={gameState.level}
            titles={gameState.titles}
            cards={gameState.cards}
            userAnswers={gameState.userAnswers}
            onToggleSelect={handleToggleSelect}
            onToggleUsed={handleToggleUsed}
            onGroupSelected={handleGroupSelected}
            onUngroup={handleUngroup}
            onMoveCardContainer={handleMoveCardContainer}
            onSubmitAnswer={handleSubmitAnswer}
            onReset={handleReset}
          />
        )}

        {gameState.isSubmitted && gameState.isCorrect !== null && (
          <ResultModal
            isCorrect={gameState.isCorrect}
            correctTitles={gameState.titles}
            userAnswers={gameState.userAnswers}
            isRandomMode={isRandomMode}
            presetAffiliateUrl={currentAffiliateUrl}
            onReset={handleReset}
            onNextRandomProblem={handleNextRandomProblem}
          />
        )}
      </main>

      <footer className="mt-12 text-center text-xs text-slate-500">
        &copy; {new Date().getFullYear()} AVアナグラム. Client-side only. No AI API required.
      </footer>
    </div>
  );
}

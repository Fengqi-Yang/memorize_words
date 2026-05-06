import { useCallback, useEffect, useState } from 'react';
import { getVocabulary, type VocabularyType, type WordItem } from '@/data/vocabulary';

export interface QuestionOption {
  meaning: string;
  isCorrect: boolean;
}

export interface Question {
  word: string;
  options: QuestionOption[];
}

function shuffleArray<T>(arr: T[]): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function generateQuestion(allWords: WordItem[], usedWords: Set<string>): Question | null {
  const available = allWords.filter((w) => !usedWords.has(w.word));
  if (available.length === 0) return null;

  const correctWord = available[Math.floor(Math.random() * available.length)];
  const correctOption: QuestionOption = {
    meaning: correctWord.meaning,
    isCorrect: true,
  };

  const otherWords = allWords.filter((w) => w.word !== correctWord.word);
  const distractors: QuestionOption[] = [];
  const shuffledOthers = shuffleArray(otherWords);
  for (let i = 0; i < Math.min(3, shuffledOthers.length); i++) {
    distractors.push({
      meaning: shuffledOthers[i].meaning,
      isCorrect: false,
    });
  }

  // 如果干扰项不足3个，用当前词库的其他释义补充
  while (distractors.length < 3 && distractors.length < shuffledOthers.length) {
    const next = shuffledOthers[distractors.length];
    if (!distractors.find((d) => d.meaning === next.meaning)) {
      distractors.push({
        meaning: next.meaning,
        isCorrect: false,
      });
    }
  }

  const options = shuffleArray([correctOption, ...distractors]);

  return {
    word: correctWord.word,
    options,
  };
}

export function useQuestion(type: VocabularyType) {
  const [allWords] = useState(() => getVocabulary(type));
  const [usedWords, setUsedWords] = useState<Set<string>>(new Set());
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [isFinished, setIsFinished] = useState(false);

  const generateNext = useCallback(() => {
    const q = generateQuestion(allWords, usedWords);
    if (q) {
      setCurrentQuestion(q);
    } else {
      setIsFinished(true);
    }
  }, [allWords, usedWords]);

  const markUsed = useCallback(
    (word: string) => {
      setUsedWords((prev) => {
        const next = new Set(prev);
        next.add(word);
        return next;
      });
    },
    []
  );

  const nextQuestion = useCallback(
    (word: string) => {
      setUsedWords((prev) => {
        const next = new Set(prev);
        next.add(word);
        // 在 state 更新后生成下一题
        const q = generateQuestion(allWords, next);
        if (q) {
          setCurrentQuestion(q);
        } else {
          setIsFinished(true);
        }
        return next;
      });
    },
    [allWords]
  );

  const reset = useCallback(() => {
    setUsedWords(new Set());
    setIsFinished(false);
    const q = generateQuestion(allWords, new Set());
    if (q) {
      setCurrentQuestion(q);
    }
  }, [allWords]);

  // 初始化第一题
  useEffect(() => {
    if (!currentQuestion && !isFinished) {
      const q = generateQuestion(allWords, new Set());
      if (q) {
        setCurrentQuestion(q);
      }
    }
  }, [allWords, currentQuestion, isFinished]);

  const remaining = allWords.length - usedWords.size;

  return {
    currentQuestion,
    generateNext,
    markUsed,
    nextQuestion,
    reset,
    isFinished,
    totalWords: allWords.length,
    remaining,
    progress: allWords.length > 0 ? ((allWords.length - remaining) / allWords.length) * 100 : 0,
  };
}

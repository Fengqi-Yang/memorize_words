import { useCallback, useState } from 'react';
import type { VocabularyType } from '@/data/vocabulary';

export interface StudyRecord {
  totalAnswered: number;
  totalCorrect: number;
  studiedWords: string[]; // 存储已学过的单词
  correctWords: string[]; // 存储答对的单词
}

function getStorageKey(type: VocabularyType): string {
  return `study_record_${type}`;
}

function loadRecord(type: VocabularyType): StudyRecord {
  try {
    const raw = localStorage.getItem(getStorageKey(type));
    if (raw) {
      return JSON.parse(raw) as StudyRecord;
    }
  } catch {
    // 解析失败返回默认值
  }
  return {
    totalAnswered: 0,
    totalCorrect: 0,
    studiedWords: [],
    correctWords: [],
  };
}

function saveRecord(type: VocabularyType, record: StudyRecord): void {
  localStorage.setItem(getStorageKey(type), JSON.stringify(record));
}

export function useStudyRecord(type: VocabularyType) {
  const [record, setRecord] = useState<StudyRecord>(() => loadRecord(type));

  const addResult = useCallback(
    (word: string, isCorrect: boolean) => {
      setRecord((prev) => {
        const next: StudyRecord = {
          totalAnswered: prev.totalAnswered + 1,
          totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
          studiedWords: prev.studiedWords.includes(word)
            ? prev.studiedWords
            : [...prev.studiedWords, word],
          correctWords: isCorrect
            ? prev.correctWords.includes(word)
              ? prev.correctWords
              : [...prev.correctWords, word]
            : prev.correctWords,
        };
        saveRecord(type, next);
        return next;
      });
    },
    [type]
  );

  const resetRecord = useCallback(() => {
    const empty: StudyRecord = {
      totalAnswered: 0,
      totalCorrect: 0,
      studiedWords: [],
      correctWords: [],
    };
    saveRecord(type, empty);
    setRecord(empty);
  }, [type]);

  const accuracy =
    record.totalAnswered > 0
      ? Math.round((record.totalCorrect / record.totalAnswered) * 100)
      : 0;

  return {
    record,
    addResult,
    resetRecord,
    accuracy,
    studiedCount: record.studiedWords.length,
  };
}

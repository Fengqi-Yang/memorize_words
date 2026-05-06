import { supabase } from '@/db/supabase';
import type { VocabularyType } from '@/data/vocabulary';

export interface StudyProgress {
  id: string;
  user_id: string;
  vocab_type: VocabularyType;
  total_answered: number;
  total_correct: number;
  studied_words: string[];
  correct_words: string[];
  created_at: string;
  updated_at: string;
}

export async function getStudyProgress(
  userId: string,
  vocabType: VocabularyType
): Promise<StudyProgress | null> {
  const { data, error } = await supabase
    .from('study_progress')
    .select('*')
    .eq('user_id', userId)
    .eq('vocab_type', vocabType)
    .maybeSingle();

  if (error) {
    console.error('获取学习进度失败:', error);
    return null;
  }
  return data as StudyProgress | null;
}

export async function upsertStudyProgress(
  userId: string,
  vocabType: VocabularyType,
  updates: {
    total_answered?: number;
    total_correct?: number;
    studied_words?: string[];
    correct_words?: string[];
  }
): Promise<StudyProgress | null> {
  // 先尝试更新
  const { data: existing } = await supabase
    .from('study_progress')
    .select('id')
    .eq('user_id', userId)
    .eq('vocab_type', vocabType)
    .maybeSingle();

  if (existing) {
    const { data, error } = await supabase
      .from('study_progress')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', existing.id)
      .select()
      .single();

    if (error) {
      console.error('更新学习进度失败:', error);
      return null;
    }
    return data as StudyProgress;
  }

  // 不存在则插入
  const { data, error } = await supabase
    .from('study_progress')
    .insert({
      user_id: userId,
      vocab_type: vocabType,
      total_answered: updates.total_answered ?? 0,
      total_correct: updates.total_correct ?? 0,
      studied_words: updates.studied_words ?? [],
      correct_words: updates.correct_words ?? [],
    })
    .select()
    .single();

  if (error) {
    console.error('插入学习进度失败:', error);
    return null;
  }
  return data as StudyProgress;
}

export async function recordAnswer(
  userId: string,
  vocabType: VocabularyType,
  word: string,
  isCorrect: boolean
): Promise<StudyProgress | null> {
  const progress = await getStudyProgress(userId, vocabType);

  const totalAnswered = (progress?.total_answered ?? 0) + 1;
  const totalCorrect = (progress?.total_correct ?? 0) + (isCorrect ? 1 : 0);

  const studiedWords = new Set(progress?.studied_words ?? []);
  studiedWords.add(word);

  const correctWords = new Set(progress?.correct_words ?? []);
  if (isCorrect) {
    correctWords.add(word);
  }

  return upsertStudyProgress(userId, vocabType, {
    total_answered: totalAnswered,
    total_correct: totalCorrect,
    studied_words: Array.from(studiedWords),
    correct_words: Array.from(correctWords),
  });
}

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Home, RotateCcw, Volume2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useQuestion } from '@/hooks/useQuestion';
import { useSpeech } from '@/hooks/useSpeech';
import { useAuth } from '@/contexts/AuthContext';
import { getStudyProgress, recordAnswer } from '@/services/studyService';
import type { VocabularyType } from '@/data/vocabulary';
import type { StudyProgress } from '@/services/studyService';

const SlideWrapper: React.FC<{
  children: React.ReactNode;
  keyProp: string | number;
}> = ({ children, keyProp }) => {
  const [animate, setAnimate] = useState(false);
  const prevKey = useRef(keyProp);

  useEffect(() => {
    if (prevKey.current !== keyProp) {
      setAnimate(true);
      const timer = setTimeout(() => setAnimate(false), 300);
      prevKey.current = keyProp;
      return () => clearTimeout(timer);
    }
  }, [keyProp]);

  return (
    <div
      className={`transition-all duration-300 ease-out ${
        animate ? 'opacity-0 translate-x-4' : 'opacity-100 translate-x-0'
      }`}
    >
      {children}
    </div>
  );
};

const StudyPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const typeParam = searchParams.get('type') as VocabularyType;
  const type: VocabularyType = typeParam === 'cet6' ? 'cet6' : 'cet4';

  const {
    currentQuestion,
    nextQuestion,
    reset,
    isFinished,
    totalWords,
    remaining,
    progress,
  } = useQuestion(type);

  const { user } = useAuth();
  const { speak, isPlaying, isSupported } = useSpeech();
  const [studyProgress, setStudyProgress] = useState<StudyProgress | null>(null);

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [questionKey, setQuestionKey] = useState(0);
  const hasProcessed = useRef(false);
  const isProcessing = useRef(false);

  // 加载云端学习记录
  useEffect(() => {
    if (!user) return;
    getStudyProgress(user.id, type).then(setStudyProgress);
  }, [user, type]);

  const handleSelect = useCallback(
    (index: number) => {
      if (answered || isProcessing.current || !currentQuestion) return;
      isProcessing.current = true;

      const option = currentQuestion.options[index];
      const correct = option.isCorrect;

      setSelectedOption(index);
      setAnswered(true);
      setIsCorrect(correct);

      // 记录结果到云端
      if (user) {
        recordAnswer(user.id, type, currentQuestion.word, correct).then((progress) => {
          if (progress) setStudyProgress(progress);
        });
      }

      setTimeout(() => {
        isProcessing.current = false;
      }, 300);
    },
    [answered, currentQuestion, user, type]
  );

  const handleNext = useCallback(() => {
    if (!currentQuestion) return;
    if (!hasProcessed.current) {
      nextQuestion(currentQuestion.word);
      hasProcessed.current = true;
    }
    setSelectedOption(null);
    setAnswered(false);
    setIsCorrect(false);
    hasProcessed.current = false;
    setQuestionKey((k) => k + 1);
  }, [currentQuestion, nextQuestion]);

  const handleRestart = useCallback(() => {
    reset();
    setSelectedOption(null);
    setAnswered(false);
    setIsCorrect(false);
    hasProcessed.current = false;
    setQuestionKey((k) => k + 1);
  }, [reset]);

  // 未选择词库
  if (!typeParam) {
    return (
      <div className="flex flex-col min-h-screen bg-background items-center justify-center p-4">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">请先选择词库</p>
          <Button onClick={() => navigate('/')}>返回首页</Button>
        </div>
      </div>
    );
  }

  // 已完成
  if (isFinished) {
    return (
      <div className="flex flex-col min-h-screen bg-background items-center justify-center p-4">
        <SlideWrapper keyProp="finished">
          <div className="text-center max-w-sm mx-auto">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-6">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold mb-2 text-balance">太棒了！</h2>
            <p className="text-sm text-muted-foreground mb-6 text-pretty">
              你已经完成了{totalWords}个单词的学习
            </p>
            <div className="flex flex-col gap-3">
              <Button size="lg" className="w-full h-11 rounded-xl" onClick={handleRestart}>
                <RotateCcw className="w-4 h-4 mr-2" />
                再来一遍
              </Button>
              <Button variant="outline" size="lg" className="w-full h-11 rounded-xl" onClick={() => navigate('/')}>
                <Home className="w-4 h-4 mr-2" />
                返回首页
              </Button>
            </div>
          </div>
        </SlideWrapper>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="flex flex-col min-h-screen bg-background items-center justify-center p-4">
        <p className="text-muted-foreground">加载中...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border/60">
        <button
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
          onClick={() => navigate('/')}
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden md:inline">返回</span>
        </button>
        <div className="flex-1 mx-4">
          <Progress value={progress} className="h-2" />
        </div>
        <span className="text-xs text-muted-foreground whitespace-nowrap">
          {totalWords - remaining}/{totalWords}
        </span>
      </div>

      {/* Question area */}
      <main className="flex-1 flex flex-col px-4 py-6">
        <SlideWrapper keyProp={questionKey}>
          {/* Word display */}
          <div className="flex-1 flex items-center justify-center mb-8">
            <div className="text-center">
              <div className="flex items-center justify-center gap-3 mb-3">
                <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">
                  {currentQuestion.word}
                </h2>
                {isSupported && (
                  <button
                    className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center border-2 transition-colors ${
                      isPlaying
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground'
                    }`}
                    onClick={() => speak(currentQuestion.word)}
                    title="播放发音"
                  >
                    <Volume2 className="w-5 h-5" />
                  </button>
                )}
              </div>
              <p className="text-sm text-muted-foreground">选择正确的中文释义</p>
            </div>
          </div>

          {/* Options */}
          <div className="space-y-3 max-w-md mx-auto w-full">
            {currentQuestion.options.map((option, index) => {
              let optionClass =
                'bg-card border-border text-foreground hover:bg-accent hover:border-primary/30';

              if (answered) {
                if (option.isCorrect) {
                  optionClass = 'bg-emerald-500 border-emerald-500 text-white';
                } else if (selectedOption === index) {
                  optionClass = 'bg-red-500 border-red-500 text-white';
                } else {
                  optionClass = 'bg-muted/50 border-border/30 text-muted-foreground';
                }
              }

              return (
                <button
                  key={index}
                  className={`w-full p-4 rounded-xl border-2 text-left transition-all duration-0 cursor-pointer ${optionClass}`}
                  onClick={() => handleSelect(index)}
                  disabled={answered}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-base font-medium">{option.meaning}</span>
                    {answered && option.isCorrect && (
                      <CheckCircle2 className="w-5 h-5 text-white/90 shrink-0 ml-2" />
                    )}
                    {answered && selectedOption === index && !option.isCorrect && (
                      <XCircle className="w-5 h-5 text-white/90 shrink-0 ml-2" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Feedback */}
          {answered && (
            <div className="mt-6 max-w-md mx-auto w-full">
              {isCorrect ? (
                <div className="flex items-center justify-center gap-2 text-emerald-600 text-sm font-medium">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>回答正确</span>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2 text-red-500 text-sm font-medium">
                  <XCircle className="w-5 h-5" />
                  <span>回答错误，正确答案已标出</span>
                </div>
              )}
            </div>
          )}

          {/* Next button */}
          {answered && (
            <div className="mt-6 max-w-md mx-auto w-full">
              <Button size="lg" className="w-full h-12 text-base font-semibold rounded-xl" onClick={handleNext}>
                下一题
              </Button>
            </div>
          )}
        </SlideWrapper>
      </main>
    </div>
  );
};

export default StudyPage;

import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Brain, ChevronRight, Download, LogOut, RotateCcw, Smartphone, Trophy, User, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { usePWAInstall } from '@/hooks/usePWAInstall';
import { getStudyProgress } from '@/services/studyService';
import type { VocabularyType } from '@/data/vocabulary';
import type { StudyProgress } from '@/services/studyService';

function AnimatedNumber({ value, suffix = '' }: { value: number; suffix?: string }) {
  const [display, setDisplay] = useState(0);
  const prevRef = useRef(0);

  useEffect(() => {
    const from = prevRef.current;
    const to = value;
    const duration = 500;
    const start = performance.now();

    function tick(now: number) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(from + (to - from) * eased);
      setDisplay(current);
      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    }

    requestAnimationFrame(tick);
    prevRef.current = to;
  }, [value]);

  return (
    <span>
      {display}
      {suffix}
    </span>
  );
}

const VocabularyCard: React.FC<{
  type: VocabularyType;
  label: string;
  desc: string;
  icon: React.ReactNode;
  isSelected: boolean;
  onSelect: () => void;
  progress: StudyProgress | null;
  onReset: () => void;
}> = ({ type, label, desc, icon, isSelected, onSelect, progress, onReset }) => {
  const studiedCount = progress?.studied_words?.length ?? 0;
  const accuracy =
    progress && progress.total_answered > 0
      ? Math.round((progress.total_correct / progress.total_answered) * 100)
      : 0;
  const hasRecord = (progress?.total_answered ?? 0) > 0;

  return (
    <Card
      className={`cursor-pointer transition-all duration-200 border-2 h-full flex flex-col ${
        isSelected
          ? 'border-primary bg-primary/5 shadow-md'
          : 'border-border hover:border-primary/40 hover:shadow-sm'
      }`}
      onClick={onSelect}
    >
      <CardContent className="p-5 flex flex-col h-full">
        <div className="flex items-center gap-3 mb-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
            }`}
          >
            {icon}
          </div>
          <div>
            <h3 className="font-semibold text-base">{label}</h3>
            <p className="text-xs text-muted-foreground">{desc}</p>
          </div>
        </div>

        <div className="mt-auto pt-3 border-t border-border/60">
          <div className="flex items-center justify-between text-sm mb-1">
            <span className="text-muted-foreground flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5" />
              已学单词
            </span>
            <span className="font-semibold">
              <AnimatedNumber value={studiedCount} />
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5" />
              正确率
            </span>
            <span className="font-semibold">
              <AnimatedNumber value={accuracy} suffix="%" />
            </span>
          </div>
          {hasRecord && (
            <button
              className="mt-3 text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                onReset();
              }}
            >
              <RotateCcw className="w-3 h-3" />
              重置记录
            </button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, profile, signOut } = useAuth();
  const [selectedType, setSelectedType] = useState<VocabularyType>('cet4');
  const { canInstall, isInstalled, install, dismiss } = usePWAInstall();

  const [cet4Progress, setCet4Progress] = useState<StudyProgress | null>(null);
  const [cet6Progress, setCet6Progress] = useState<StudyProgress | null>(null);

  // 加载云端学习记录
  useEffect(() => {
    if (!user) return;
    getStudyProgress(user.id, 'cet4').then(setCet4Progress);
    getStudyProgress(user.id, 'cet6').then(setCet6Progress);
  }, [user]);

  const handleReset = async (type: VocabularyType) => {
    if (!user) return;
    const { upsertStudyProgress } = await import('@/services/studyService');
    await upsertStudyProgress(user.id, type, {
      total_answered: 0,
      total_correct: 0,
      studied_words: [],
      correct_words: [],
    });
    if (type === 'cet4') {
      setCet4Progress({
        ...cet4Progress,
        total_answered: 0,
        total_correct: 0,
        studied_words: [],
        correct_words: [],
      } as StudyProgress);
    } else {
      setCet6Progress({
        ...cet6Progress,
        total_answered: 0,
        total_correct: 0,
        studied_words: [],
        correct_words: [],
      } as StudyProgress);
    }
  };

  const handleStart = () => {
    if (selectedType) {
      navigate(`/study?type=${selectedType}`);
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      <header className="w-full py-6 px-4">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-primary text-primary-foreground shadow-sm">
                <Brain className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold">英语单词学习</h1>
                <p className="text-xs text-muted-foreground">四六级备考助手</p>
              </div>
            </div>
            {user && (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground bg-muted px-3 py-1.5 rounded-lg">
                  <User className="w-3.5 h-3.5" />
                  <span>{profile?.phone?.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') || '已登录'}</span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-lg"
                  onClick={handleLogout}
                  title="退出登录"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 px-4 pb-24">
        <div className="max-w-md mx-auto">
          {/* 词库选择 */}
          <div className="mb-6">
            <h2 className="text-sm font-medium text-muted-foreground mb-3">选择词库</h2>
            <div className="grid grid-cols-2 gap-4">
              <VocabularyCard
                type="cet4"
                label="四级词汇"
                desc="大学英语四级核心词汇"
                icon={<BookOpen className="w-5 h-5" />}
                isSelected={selectedType === 'cet4'}
                onSelect={() => setSelectedType('cet4')}
                progress={cet4Progress}
                onReset={() => handleReset('cet4')}
              />
              <VocabularyCard
                type="cet6"
                label="六级词汇"
                desc="大学英语六级核心词汇"
                icon={<BookOpen className="w-5 h-5" />}
                isSelected={selectedType === 'cet6'}
                onSelect={() => setSelectedType('cet6')}
                progress={cet6Progress}
                onReset={() => handleReset('cet6')}
              />
            </div>
          </div>

          {/* PWA 安装提示 */}
          {canInstall && (
            <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 mb-6">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                  <Download className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium mb-1">安装到手机桌面</h3>
                  <p className="text-xs text-muted-foreground text-pretty leading-relaxed mb-3">
                    点击安装即可像原生应用一样使用，支持离线学习，更加便捷高效。
                  </p>
                  <div className="flex gap-2">
                    <Button size="sm" className="h-8 text-xs rounded-lg" onClick={install}>
                      <Smartphone className="w-3.5 h-3.5 mr-1" />
                      立即安装
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8 text-xs rounded-lg" onClick={dismiss}>
                      <X className="w-3.5 h-3.5 mr-1" />
                      暂不安装
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {isInstalled && (
            <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 rounded-xl p-4 mb-6">
              <div className="flex items-center gap-2 text-sm text-emerald-700 dark:text-emerald-400">
                <Smartphone className="w-4 h-4" />
                <span>已安装为桌面应用，支持离线学习</span>
              </div>
            </div>
          )}

          {/* 功能说明 */}
          <div className="bg-muted/50 rounded-xl p-4 mb-6">
            <h3 className="text-sm font-medium mb-2 flex items-center gap-2">
              <Brain className="w-4 h-4 text-primary" />
              学习方式
            </h3>
            <p className="text-sm text-muted-foreground text-pretty leading-relaxed">
              看英文单词，从四个中文释义中选择正确答案。系统将自动记录你的学习进度和正确率。
            </p>
          </div>
        </div>
      </main>

      {/* 开始学习按钮 */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-background via-background to-transparent">
        <div className="max-w-md mx-auto">
          <Button
            size="lg"
            className="w-full h-12 text-base font-semibold rounded-xl shadow-sm"
            onClick={handleStart}
          >
            开始学习
            <ChevronRight className="w-5 h-5 ml-1" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default HomePage;

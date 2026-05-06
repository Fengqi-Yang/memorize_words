import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Brain, ChevronRight, Download, RotateCcw, Smartphone, Trophy, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useStudyRecord } from '@/hooks/useStudyRecord';
import { usePWAInstall } from '@/hooks/usePWAInstall';
import type { VocabularyType } from '@/data/vocabulary';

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
}> = ({ type, label, desc, icon, isSelected, onSelect }) => {
  const { studiedCount, accuracy, resetRecord, record } = useStudyRecord(type);
  const hasRecord = record.totalAnswered > 0;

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
                resetRecord();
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
  const [selectedType, setSelectedType] = useState<VocabularyType>('cet4');
  const { canInstall, isInstalled, install, dismiss } = usePWAInstall();

  const handleStart = () => {
    if (selectedType) {
      navigate(`/study?type=${selectedType}`);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      <header className="w-full py-8 px-4">
        <div className="max-w-md mx-auto text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary text-primary-foreground mb-4 shadow-sm">
            <Brain className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-balance mb-2">英语单词学习</h1>
          <p className="text-sm text-muted-foreground text-pretty">
            选择词库，开始你的背单词之旅
          </p>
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
              />
              <VocabularyCard
                type="cet6"
                label="六级词汇"
                desc="大学英语六级核心词汇"
                icon={<BookOpen className="w-5 h-5" />}
                isSelected={selectedType === 'cet6'}
                onSelect={() => setSelectedType('cet6')}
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

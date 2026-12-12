import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  ExternalLink,
  Share2,
  Check,
  Image as ImageIcon,
  Dices,
} from 'lucide-react';
import { getAffiliateUrl } from '../utils/affiliate';
import { generateShareUrl } from '../utils/share';
import { shareResultImage } from '../utils/imageGenerator';
import { trackAffiliateClick } from '../utils/analytics';
import { Level } from '../types/game';

interface ResultModalProps {
  isCorrect: boolean;
  correctTitles: string[];
  userAnswers: string[];
  level?: Level;
  isRandomMode?: boolean;
  presetAffiliateUrl?: string | null;
  onReset: () => void;
  onNextRandomProblem?: () => void;
}

export const ResultModal: React.FC<ResultModalProps> = ({
  isCorrect,
  correctTitles,
  userAnswers,
  level = correctTitles.length as Level,
  isRandomMode = false,
  presetAffiliateUrl,
  onReset,
  onNextRandomProblem,
}) => {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [imageShareStatus, setImageShareStatus] = useState<string | null>(null);

  useEffect(() => {
    if (isCorrect) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  }, [isCorrect]);

  const handleShareResultImage = async () => {
    try {
      const result = await shareResultImage({
        level,
        isCorrect,
        userAnswers,
        correctTitles,
      });
      if (result === 'shared') {
        setImageShareStatus('結果をシェアしました！');
      } else {
        setImageShareStatus('結果画像を保存しました！');
      }
      setTimeout(() => setImageShareStatus(null), 3000);
    } catch (err) {
      console.error('Failed to share result image:', err);
    }
  };

  const handleCopyProblemUrl = async () => {
    const url = generateShareUrl(level, correctTitles);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const input = document.createElement('input');
        input.value = url;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2500);
    } catch (err) {
      console.error('Failed to copy share URL:', err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div
        className={`w-full max-w-md bg-slate-800 border rounded-2xl p-4 sm:p-6 shadow-2xl text-center space-y-4 sm:space-y-5 ${
          isCorrect
            ? 'border-emerald-500/50 shadow-emerald-500/10 animate-bounce-gentle'
            : 'border-rose-500/50 shadow-rose-500/10 animate-shake'
        }`}
      >
        {/* Status Icon & Header */}
        <div className="space-y-1.5">
          {isCorrect ? (
            <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full mb-1 border border-emerald-500/30">
              <CheckCircle2 className="w-10 h-10" />
            </div>
          ) : (
            <div className="inline-flex items-center justify-center w-16 h-16 bg-rose-500/20 text-rose-400 rounded-full mb-1 border border-rose-500/30">
              <XCircle className="w-10 h-10" />
            </div>
          )}

          <h2
            className={`text-3xl font-extrabold tracking-tight ${
              isCorrect ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {isCorrect ? '正解！' : '不正解！'}
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm">
            {isCorrect
              ? '素晴らしい！すべてのタイトルを正確に見破りました！'
              : '残念！もう一度挑戦してみてください。'}
          </p>
        </div>

        {/* Answers & Correct Titles + Prominent Affiliate Link Section */}
        <div className="bg-slate-900/80 rounded-xl p-4 border border-slate-700/80 text-left space-y-3">
          <div>
            <span className="text-xs font-semibold text-pink-400 uppercase tracking-wider block mb-1">
              あなたの回答
            </span>
            <div className="space-y-1.5">
              {Array.from({ length: level }).map((_, idx) => (
                <div
                  key={`user-${idx}`}
                  className="px-3 py-1.5 bg-slate-800 rounded text-slate-200 text-sm border border-slate-700 font-medium"
                >
                  <span className="text-xs text-slate-400 mr-2">回答 {idx + 1}:</span>
                  <span className="break-all">
                    {userAnswers[idx] ? userAnswers[idx] : '(未入力)'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
              正解タイトル
            </span>
            <div className="space-y-3">
              {correctTitles.map((title, idx) => {
                const affiliateUrl = isRandomMode
                  ? presetAffiliateUrl
                  : getAffiliateUrl(title);

                return (
                  <div
                    key={idx}
                    className="p-3 bg-slate-800 rounded-xl text-white font-medium text-sm border border-slate-700/80 space-y-2.5"
                  >
                    <div className="flex items-start gap-2">
                      <span className="text-xs px-2 py-0.5 rounded bg-pink-500/20 text-pink-300 font-bold shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="break-all font-semibold leading-snug">{title}</span>
                    </div>

                    {affiliateUrl && (
                      <div className="pt-2 border-t border-slate-700/60 space-y-1">
                        <a
                          href={affiliateUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => trackAffiliateClick(title, affiliateUrl)}
                          className="w-full py-3 px-4 bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 hover:from-pink-600 hover:via-rose-600 hover:to-purple-700 text-white rounded-xl text-sm font-extrabold transition-all flex items-center justify-center gap-2 shadow-lg shadow-pink-500/25 active:scale-[0.98] border border-pink-400/30"
                        >
                          <ExternalLink className="w-4 h-4 shrink-0" />
                          <span>作品の詳細・配信ページを見る</span>
                        </a>
                        <p className="text-[11px] text-slate-400 text-center">
                          ※ 広告・アフィリエイトリンクを含みます
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Share Section (Secondary Subtle Styling) */}
        <div className="pt-1 border-t border-slate-700/50 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleShareResultImage}
              className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700/90 border border-slate-700 rounded-xl text-slate-200 text-xs font-bold transition-all flex items-center justify-center gap-1.5"
            >
              {imageShareStatus ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="truncate">{imageShareStatus}</span>
                </>
              ) : (
                <>
                  <ImageIcon className="w-3.5 h-3.5 shrink-0 text-purple-400" />
                  <span>結果を画像シェア</span>
                </>
              )}
            </button>

            <button
              onClick={handleCopyProblemUrl}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                copiedUrl
                  ? 'bg-emerald-600 border-emerald-500 text-white'
                  : 'bg-slate-800 hover:bg-slate-700/90 border-slate-700 text-slate-200'
              }`}
            >
              {copiedUrl ? (
                <>
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>URLコピー完了</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 shrink-0 text-pink-400" />
                  <span>問題をシェア</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          {isRandomMode && onNextRandomProblem ? (
            <>
              <button
                onClick={onNextRandomProblem}
                className="w-full py-3.5 px-6 bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 hover:from-pink-600 hover:via-rose-600 hover:to-purple-700 text-white font-bold rounded-xl shadow-lg shadow-pink-500/25 transition-all flex items-center justify-center gap-2 text-sm"
              >
                <Dices className="w-5 h-5" />
                <span>次のランダム問題に挑戦（もう1問）</span>
              </button>

              <button
                onClick={onReset}
                className="w-full py-2.5 px-4 bg-slate-700/80 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-medium transition-all flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>モード選択に戻る</span>
              </button>
            </>
          ) : (
            <button
              onClick={onReset}
              className="w-full py-3.5 px-6 bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 hover:from-pink-600 hover:via-rose-600 hover:to-purple-700 text-white font-bold rounded-xl shadow-lg shadow-pink-500/25 transition-all flex items-center justify-center gap-2 text-sm"
            >
              <RotateCcw className="w-5 h-5" />
              <span>もう一度遊ぶ / 新しい問題を作成</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

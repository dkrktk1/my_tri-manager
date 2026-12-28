import React, { useEffect, useState } from 'react';
import {
  Download,
  X,
  Smartphone,
  Share,
  PlusSquare,
  Monitor,
  ExternalLink,
  Copy,
  Check,
  MoreVertical,
} from 'lucide-react';
import type { PWAInstallState } from '../hooks/usePWAInstall';

interface PWAInstallBannerProps {
  pwaInstall: PWAInstallState;
  onOpenGuide: () => void;
}

export const PWAInstallBanner: React.FC<PWAInstallBannerProps> = ({
  pwaInstall,
  onOpenGuide,
}) => {
  if (pwaInstall.isInstalled || pwaInstall.isBannerDismissed) return null;

  const shouldShow =
    pwaInstall.isInstallable || pwaInstall.isIOS || pwaInstall.isInAppBrowser;
  if (!shouldShow) return null;

  return (
    <div
      role="region"
      aria-label="앱 설치 안내"
      className="fixed bottom-[68px] md:bottom-5 left-3 right-3 md:left-auto md:right-5 md:max-w-sm z-40"
    >
      <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-indigo-200/90 shadow-lg shadow-indigo-950/10 p-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Smartphone size={18} />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-extrabold text-slate-900 truncate">
              {pwaInstall.isInAppBrowser
                ? '외부 브라우저에서 앱 설치'
                : '철인3종 매니저 앱 설치'}
            </div>
            <p className="text-[11px] text-slate-500 leading-snug break-keep">
              {pwaInstall.isInstallable
                ? '홈 화면에 설치해 오프라인에서도 빠르게 실행하세요.'
                : pwaInstall.isInAppBrowser
                ? 'Chrome 또는 Safari로 열면 홈 화면에 설치할 수 있습니다.'
                : 'Safari 공유 버튼 → 홈 화면에 추가로 설치하세요.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {pwaInstall.isInstallable ? (
            <button
              type="button"
              onClick={() => {
                void pwaInstall.install();
              }}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1 shadow-xs transition-colors whitespace-nowrap"
            >
              <Download size={13} />
              설치
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenGuide}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-colors whitespace-nowrap"
            >
              방법 보기
            </button>
          )}
          <button
            type="button"
            onClick={pwaInstall.dismissBanner}
            aria-label="설치 안내 닫기"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};

interface PWAInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  pwaInstall: PWAInstallState;
}

export const PWAInstallModal: React.FC<PWAInstallModalProps> = ({
  isOpen,
  onClose,
  pwaInstall,
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard unavailable
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-install-modal-title"
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl border border-slate-100 shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center shrink-0">
              <Smartphone size={18} />
            </div>
            <div>
              <h2
                id="pwa-install-modal-title"
                className="text-sm font-extrabold text-slate-900"
              >
                철인3종 매니저 앱 설치하기
              </h2>
              <p className="text-[11px] text-slate-500">
                홈 화면에 추가해 오프라인에서도 앱처럼 실행
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="설치 안내 창 닫기"
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs text-slate-700">
          {pwaInstall.isInstallable && (
            <button
              type="button"
              onClick={async () => {
                const accepted = await pwaInstall.install();
                if (accepted) onClose();
              }}
              className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition-colors shadow-xs"
            >
              <div className="flex items-center gap-2.5 text-left">
                <Download size={18} className="shrink-0" />
                <div>
                  <div className="text-xs font-extrabold">지금 바로 설치하기</div>
                  <div className="text-[10px] text-indigo-100">
                    원클릭으로 기기에 독립 앱 설치
                  </div>
                </div>
              </div>
              <span className="text-xs font-bold bg-white/15 px-2.5 py-1 rounded-lg">
                설치
              </span>
            </button>
          )}

          {pwaInstall.isInAppBrowser && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 space-y-2.5">
              <div className="font-extrabold text-amber-900 flex items-center gap-1.5">
                <ExternalLink size={14} className="text-amber-600 shrink-0" />
                인앱 브라우저(카카오톡·네이버 등)에서 접속 중입니다
              </div>
              <p className="text-[11px] text-amber-800 leading-relaxed break-keep">
                인앱 브라우저에서는 앱 설치가 제한됩니다. 우측 상단 또는 하단의{' '}
                <strong>외부 브라우저로 열기</strong>(Chrome / Safari)를 선택하거나
                아래 버튼으로 주소를 복사해 열어주세요.
              </p>
              <button
                type="button"
                onClick={handleCopyUrl}
                className="w-full py-2 px-3 rounded-xl bg-white border border-amber-300 hover:bg-amber-100/60 text-amber-900 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                {copied ? (
                  <>
                    <Check size={14} className="text-emerald-600" />
                    주소가 복사되었습니다
                  </>
                ) : (
                  <>
                    <Copy size={14} />
                    현재 주소 복사하기
                  </>
                )}
              </button>
            </div>
          )}

          {/* iOS Safari Guide */}
          <div
            className={`rounded-xl p-3.5 border space-y-2 ${
              pwaInstall.isIOS
                ? 'bg-indigo-50/70 border-indigo-200'
                : 'bg-slate-50 border-slate-100'
            }`}
          >
            <div className="font-extrabold text-slate-900 flex items-center gap-1.5">
              <Share size={14} className="text-indigo-600 shrink-0" />
              iPhone / iPad (Safari)
            </div>
            <ol className="space-y-1.5 text-[11px] text-slate-600 list-decimal list-inside leading-relaxed">
              <li>
                Safari 하단의 <strong>공유 (□↑)</strong> 버튼을 누릅니다.
              </li>
              <li>
                메뉴에서{' '}
                <strong className="inline-flex items-center gap-0.5 text-slate-800">
                  <PlusSquare size={11} /> 홈 화면에 추가
                </strong>
                를 선택합니다.
              </li>
              <li>
                우측 상단 <strong>추가</strong>를 누르면 홈 화면에 앱이 설치됩니다.
              </li>
            </ol>
          </div>

          {/* Android Chrome / Samsung Internet Guide */}
          <div
            className={`rounded-xl p-3.5 border space-y-2 ${
              pwaInstall.isAndroid && !pwaInstall.isInAppBrowser
                ? 'bg-indigo-50/70 border-indigo-200'
                : 'bg-slate-50 border-slate-100'
            }`}
          >
            <div className="font-extrabold text-slate-900 flex items-center gap-1.5">
              <MoreVertical size={14} className="text-indigo-600 shrink-0" />
              Android (Chrome · 삼성 인터넷)
            </div>
            <ol className="space-y-1.5 text-[11px] text-slate-600 list-decimal list-inside leading-relaxed">
              <li>
                브라우저 우측 상단 <strong>메뉴 (⋮)</strong> 또는 주소창 우측의{' '}
                <strong>설치 아이콘</strong>을 누릅니다.
              </li>
              <li>
                <strong>앱 설치</strong> 또는 <strong>홈 화면에 추가</strong>를 선택합니다.
              </li>
            </ol>
          </div>

          {/* Desktop Chrome / Edge Guide */}
          <div
            className={`rounded-xl p-3.5 border space-y-2 ${
              !pwaInstall.isIOS && !pwaInstall.isAndroid
                ? 'bg-indigo-50/70 border-indigo-200'
                : 'bg-slate-50 border-slate-100'
            }`}
          >
            <div className="font-extrabold text-slate-900 flex items-center gap-1.5">
              <Monitor size={14} className="text-indigo-600 shrink-0" />
              PC (Chrome · Edge)
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed break-keep">
              주소창 우측 끝의 <strong>앱 설치 아이콘</strong>을 클릭하거나,
              브라우저 메뉴 → <strong>전송, 저장 및 공유 → 앱으로 설치</strong>를
              선택하면 데스크톱 앱으로 바로 실행할 수 있습니다.
            </p>
          </div>
        </div>

        <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Flag, Edit2, Check, Flame, Sparkles, X } from 'lucide-react';

export interface RaceGoal {
  name: string;
  date: string; // YYYY-MM-DD
}

export function getDaysUntilRace(dateStr: string): number | null {
  if (!dateStr) return null;
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return null;
  const target = new Date(parts[0], parts[1] - 1, parts[2]);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function formatDDayBadge(daysLeft: number | null): string | null {
  if (daysLeft === null) return null;
  if (daysLeft === 0) return 'D-Day';
  if (daysLeft > 0) return `D-${daysLeft}`;
  return `D+${Math.abs(daysLeft)}`;
}

interface RaceDDayCardProps {
  raceGoal: RaceGoal;
  onChangeRaceGoal: (next: RaceGoal) => void;
}

export const RaceDDayCard: React.FC<RaceDDayCardProps> = ({
  raceGoal,
  onChangeRaceGoal,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draftName, setDraftName] = useState(raceGoal.name);
  const [draftDate, setDraftDate] = useState(raceGoal.date);

  const daysLeft = getDaysUntilRace(raceGoal.date);
  const ddayLabel = formatDDayBadge(daysLeft);
  const isTapering = daysLeft !== null && daysLeft >= 0 && daysLeft <= 14;

  const handleSave = () => {
    onChangeRaceGoal({
      name: draftName.trim() || '목표 철인3종 대회',
      date: draftDate,
    });
    setIsEditing(false);
  };

  const handleClear = () => {
    setDraftName('');
    setDraftDate('');
    onChangeRaceGoal({ name: '', date: '' });
    setIsEditing(false);
  };

  const taperingGuide =
    daysLeft === null || !isTapering
      ? null
      : daysLeft === 0
      ? {
          phase: 'RACE DAY',
          title: '오늘은 대회 당일입니다! 평소 테스트한 보급 루틴을 유지하세요.',
          tips: [
            '출발 2~3시간 전 소화 잘되는 탄수화물 섭취',
            '초반 오버페이스 금지 · 사이클 15분마다 수분·보급 시작',
          ],
        }
      : daysLeft <= 3
      ? {
          phase: '카보로딩 집중 (D-3 ~ D-1)',
          title: '글리코겐 풀충전 구간 — 체중당 8~10g 탄수화물 섭취',
          tips: [
            '저섬유질·저지방 위주(흰밥·떡·바나나·이온음료)로 위장 부담 최소화',
            '수분과 나트륨(전해질)을 평소보다 넉넉히 섭취하고 충분한 수면 확보',
          ],
        }
      : daysLeft <= 7
      ? {
          phase: '최종 테이퍼링 (D-7 ~ D-4)',
          title: '훈련 볼륨 50% 감량 · 짧은 레이스 페이스 자극만 유지',
          tips: [
            '장비(자전거·슈트·젤·물통) 및 트랜지션 체크리스트 최종 점검',
            '새로운 음식·보충제 테스트 금지, 수면 7.5시간 이상 유지',
          ],
        }
      : {
          phase: '테이퍼링 시작 (D-14 ~ D-8)',
          title: '훈련 볼륨 30~40% 감량 · 피로 해소 및 컨디션 피킹',
          tips: [
            '강도(레이스 페이스)는 짧게 유지하되 총 운동 시간을 줄여 근육 회복',
            '단백질 섭취를 유지하며 2주간 부상·감기 예방에 최우선 집중',
          ],
        };

  return (
    <div
      className={`rounded-2xl p-4 sm:p-5 border shadow-xs space-y-3 ${
        isTapering
          ? 'bg-gradient-to-br from-amber-50 via-orange-50/50 to-white border-orange-200'
          : 'bg-white border-slate-200/80'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Flag
            size={15}
            className={isTapering ? 'text-orange-500 shrink-0' : 'text-indigo-500 shrink-0'}
          />
          <h2 className="text-sm font-bold text-slate-800 truncate">
            {raceGoal.name || '대회 D-Day 설정'}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {ddayLabel && (
            <span
              className={`text-xs font-black font-mono px-2.5 py-0.5 rounded-full whitespace-nowrap ${
                isTapering
                  ? 'bg-orange-500 text-white shadow-2xs'
                  : 'bg-indigo-100 text-indigo-700'
              }`}
            >
              {ddayLabel}
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              if (!isEditing) {
                setDraftName(raceGoal.name);
                setDraftDate(raceGoal.date);
              }
              setIsEditing((prev) => !prev);
            }}
            aria-label="대회 날짜 편집"
            className="text-slate-400 hover:text-indigo-600 transition-colors p-1 rounded-lg hover:bg-slate-100"
          >
            {isEditing ? <X size={16} /> : <Edit2 size={15} />}
          </button>
        </div>
      </div>

      {isEditing ? (
        <div className="space-y-2.5 pt-1 text-xs">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-600 block">
              목표 대회명
            </label>
            <input
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder="예: 고성 철인3종 하프 70.3"
              className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl px-3 py-2 text-xs font-semibold outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-600 block">
              대회 날짜
            </label>
            <input
              type="date"
              value={draftDate}
              onChange={(e) => setDraftDate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl px-3 py-2 text-xs font-mono font-semibold outline-none"
            />
          </div>
          <div className="flex items-center justify-between gap-2 pt-1">
            {raceGoal.date ? (
              <button
                type="button"
                onClick={handleClear}
                className="text-[11px] font-bold text-slate-400 hover:text-rose-600 transition-colors"
              >
                일정 삭제
              </button>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={handleSave}
              className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1 shadow-2xs transition-colors"
            >
              <Check size={14} />
              저장
            </button>
          </div>
        </div>
      ) : raceGoal.date ? (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span>대회 예정일</span>
            <span className="font-mono font-bold text-slate-700">
              {raceGoal.date}
            </span>
          </div>

          {taperingGuide ? (
            <div className="bg-white/90 rounded-xl p-3 border border-orange-200/80 space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-orange-700">
                <Flame size={13} className="text-orange-500 shrink-0" />
                <span>테이퍼링 모드 활성 · {taperingGuide.phase}</span>
              </div>
              <p className="text-xs font-bold text-slate-800 break-keep">
                {taperingGuide.title}
              </p>
              <ul className="space-y-1 text-[11px] text-slate-600">
                {taperingGuide.tips.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="mt-1.5 w-1 h-1 rounded-full bg-orange-400 shrink-0" />
                    <span className="break-keep">{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
              <Sparkles size={12} className="text-indigo-500 shrink-0" />
              대회 14일 전부터 테이퍼링·카보로딩 가이드가 자동 활성화됩니다.
            </p>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          className="w-full py-2 px-3 rounded-xl border border-dashed border-slate-300 hover:border-indigo-400 hover:bg-indigo-50/40 text-xs font-bold text-slate-500 hover:text-indigo-600 transition-colors"
        >
          + 목표 대회 날짜 등록하고 D-Day 추적하기
        </button>
      )}
    </div>
  );
};

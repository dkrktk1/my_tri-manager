import React from 'react';
import {
  Target,
  Calendar,
  ListChecks,
  Waves,
  Bike,
  Footprints,
  RotateCcw,
} from 'lucide-react';

export interface DailyWorkoutLog {
  completed: boolean;
  swimKm: number;
  cycleKm: number;
  runKm: number;
}

export type WeeklyWorkoutLogs = Record<string, DailyWorkoutLog>;

interface MileageTrackerSectionProps {
  logs: WeeklyWorkoutLogs;
  onResetWeekLogs: () => void;
}

const WEEKLY_TARGETS = {
  swim: { min: 4, max: 6, label: '4~6km' },
  cycle: { min: 80, max: 120, label: '80~120km' },
  run: { min: 30, max: 45, label: '30~45km' },
};

const round1 = (n: number) => Math.round(n * 10) / 10;

export const MileageTrackerSection: React.FC<MileageTrackerSectionProps> = ({
  logs,
  onResetWeekLogs,
}) => {
  const entries = Object.values(logs) as DailyWorkoutLog[];
  const completedDays = entries.filter((l) => l.completed).length;
  const swimTotal = round1(entries.reduce((sum, l) => sum + (l.swimKm || 0), 0));
  const cycleTotal = round1(
    entries.reduce((sum, l) => sum + (l.cycleKm || 0), 0)
  );
  const runTotal = round1(entries.reduce((sum, l) => sum + (l.runKm || 0), 0));
  const hasAnyLog =
    completedDays > 0 || swimTotal > 0 || cycleTotal > 0 || runTotal > 0;

  const pct = (val: number, goal: number) =>
    Math.min(100, Math.round((val / goal) * 100));

  const rows = [
    {
      key: 'swim',
      label: '수영',
      Icon: Waves,
      color: 'text-blue-600',
      barColor: 'bg-blue-500',
      current: swimTotal,
      goalMid: WEEKLY_TARGETS.swim.min,
      targetLabel: WEEKLY_TARGETS.swim.label,
    },
    {
      key: 'cycle',
      label: '사이클',
      Icon: Bike,
      color: 'text-green-600',
      barColor: 'bg-green-500',
      current: cycleTotal,
      goalMid: WEEKLY_TARGETS.cycle.min,
      targetLabel: WEEKLY_TARGETS.cycle.label,
    },
    {
      key: 'run',
      label: '달리기',
      Icon: Footprints,
      color: 'text-red-600',
      barColor: 'bg-red-500',
      current: runTotal,
      goalMid: WEEKLY_TARGETS.run.min,
      targetLabel: WEEKLY_TARGETS.run.label,
    },
  ];

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between px-1 gap-2">
        <h2 className="text-sm font-bold flex items-center gap-2 text-slate-800">
          <Target size={16} className="text-indigo-500" />
          훈련 마일리지 타겟
        </h2>
        {hasAnyLog && (
          <button
            type="button"
            onClick={onResetWeekLogs}
            className="text-[10px] font-bold text-slate-400 hover:text-orange-600 flex items-center gap-1 transition-colors"
          >
            <RotateCcw size={11} />
            주간 기록 초기화
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
        {/* Weekly Target with Live Progress */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-2xl border border-blue-100 shadow-2xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest flex items-center gap-1">
              <Calendar size={12} /> 주간 목표 (7~9h)
            </h3>
            <span className="text-[10px] font-mono font-bold text-indigo-700 bg-white/80 px-2 py-0.5 rounded-md border border-indigo-100">
              완료 {completedDays}/7일
            </span>
          </div>

          <ul className="space-y-2.5">
            {rows.map(({ key, label, Icon, color, barColor, current, goalMid, targetLabel }) => {
              const progress = pct(current, goalMid);
              return (
                <li key={key} className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className={`flex items-center gap-2 ${color} font-medium`}>
                      <Icon size={14} /> {label}
                    </span>
                    <span className="font-mono text-[11px]">
                      <strong className="text-slate-900">{current}km</strong>
                      <span className="text-slate-400 ml-1">/ {targetLabel}</span>
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-white/80 overflow-hidden border border-slate-200/50">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Monthly Target */}
        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 p-4 rounded-2xl border border-emerald-100 shadow-2xs">
          <h3 className="text-[10px] font-bold text-teal-600 uppercase tracking-widest mb-3 flex items-center gap-1">
            <ListChecks size={12} /> 월간 목표
          </h3>
          <ul className="space-y-2">
            <li className="flex justify-between items-center text-xs">
              <span className="flex items-center gap-2 text-blue-600 font-medium">
                <Waves size={14} /> 수영
              </span>
              <span className="font-bold text-slate-800">16~24km</span>
            </li>
            <li className="flex justify-between items-center text-xs">
              <span className="flex items-center gap-2 text-green-600 font-medium">
                <Bike size={14} /> 사이클
              </span>
              <span className="font-bold text-slate-800">320~480km</span>
            </li>
            <li className="flex justify-between items-center text-xs">
              <span className="flex items-center gap-2 text-red-600 font-medium">
                <Footprints size={14} /> 달리기
              </span>
              <span className="font-bold text-slate-800">120~180km</span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
};

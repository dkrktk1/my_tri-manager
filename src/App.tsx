/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { 
  Waves, 
  Bike, 
  Footprints, 
  Coffee, 
  Dumbbell, 
  ChevronDown, 
  ChevronUp, 
  Activity, 
  Zap, 
  Heart, 
  Target, 
  Utensils,
  Info,
  Save,
  Edit2,
  Battery,
  Droplet,
  Pill,
  Wind,
  Medal,
  Calendar,
  ListChecks,
  Timer,
  Flame,
  Sun,
  Moon,
  Settings,
  ArrowRight,
  Download,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { BodyMetrics, SportType } from './types';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallBanner, PWAInstallModal } from './components/PWAInstallBanner';
import {
  RaceDDayCard,
  RaceGoal,
  getDaysUntilRace,
  formatDDayBadge,
} from './components/RaceDDayBanner';
import {
  MileageTrackerSection,
  DailyWorkoutLog,
  WeeklyWorkoutLogs,
} from './components/MileageTrackerSection';
import { usePWAInstall } from './hooks/usePWAInstall';
import { useTheme } from './hooks/useTheme';
import { SchedulePresetId, getPresetById } from './utils/nutritionCalculator';

const PaceCalculator = lazy(() =>
  import('./components/PaceCalculator').then((m) => ({ default: m.PaceCalculator }))
);
const PaceConversionCards = lazy(() =>
  import('./components/PaceConversionCards').then((m) => ({
    default: m.PaceConversionCards,
  }))
);
const RocketFuelCalculator = lazy(() =>
  import('./components/RocketFuelCalculator').then((m) => ({
    default: m.RocketFuelCalculator,
  }))
);
const NutritionPlannerSection = lazy(() =>
  import('./components/NutritionPlannerSection').then((m) => ({
    default: m.NutritionPlannerSection,
  }))
);
const SupplementsGuideSection = lazy(() =>
  import('./components/SupplementsGuideSection').then((m) => ({
    default: m.SupplementsGuideSection,
  }))
);
const BackupRestoreModal = lazy(() =>
  import('./components/BackupRestoreModal').then((m) => ({
    default: m.BackupRestoreModal,
  }))
);

const TabFallback = () => (
  <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center text-xs font-semibold text-slate-400">
    화면을 불러오는 중...
  </div>
);

type TimeRecord = { h: number; m: number; s: number };

interface WorkoutBlock {
  id: string;
  title: string;
  type: SportType;
  sessions: {
    period: string;
    activity: string;
    details?: string;
    fullDetails?: string[];
  }[];
}

const PACE_DATA = [
  { pace: '4분 00초', speed: '15.0 km/h' },
  { pace: '3분 55초', speed: '15.3 km/h' },
  { pace: '3분 50초', speed: '15.7 km/h' },
  { pace: '3분 45초', speed: '16.0 km/h' },
  { pace: '3분 40초', speed: '16.4 km/h' },
  { pace: '3분 35초', speed: '16.7 km/h' },
  { pace: '3분 30초', speed: '17.1 km/h' },
  { pace: '3분 25초', speed: '17.6 km/h' },
  { pace: '3분 20초', speed: '18.0 km/h' },
  { pace: '3분 15초', speed: '18.5 km/h' },
  { pace: '3분 10초', speed: '18.9 km/h' },
  { pace: '3분 05초', speed: '19.5 km/h' },
  { pace: '3분 00초', speed: '20.0 km/h' }
];

const TreadmillPaceTable = () => (
  <div className="mt-3 bg-[#111] rounded-xl overflow-hidden border border-slate-800 shadow-sm">
    <div className="grid grid-cols-2 bg-black/40 text-slate-400 text-[10px] font-bold items-center">
      <div className="px-4 py-2">1km 페이스</div>
      <div className="px-4 py-2">트레드밀 속도 (km/h)</div>
    </div>
    <div className="divide-y divide-white/10 max-h-[160px] overflow-y-auto no-scrollbar">
      {PACE_DATA.map((row, idx) => (
        <div key={idx} className="grid grid-cols-2 text-slate-100 text-[11px] items-center hover:bg-white/5 transition-colors">
          <div className="px-4 py-2 font-bold">{row.pace}</div>
          <div className="px-4 py-2 font-bold text-white">{row.speed}</div>
        </div>
      ))}
    </div>
  </div>
);

const TreadmillDetailContent = () => {
  const [isIntervalOpen, setIsIntervalOpen] = useState(false);

  return (
    <div className="space-y-3.5">
      {/* 1. 1km 인터벌 달리기_약 50분 소요 (기본 접힌 상태) */}
      <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50/70 shadow-2xs">
        <button
          type="button"
          onClick={() => setIsIntervalOpen(!isIntervalOpen)}
          className="w-full p-3 flex items-center justify-between text-left hover:bg-slate-100/80 transition-colors"
        >
          <div className="flex items-center gap-2">
            <span className="bg-red-100 text-red-700 text-[9px] font-bold px-1.5 py-0.5 rounded">자유</span>
            <span className="text-xs font-bold text-slate-800">1km 인터벌 달리기_약 50분 소요</span>
          </div>
          <div className="flex items-center gap-1 text-[11px] text-slate-500 font-medium">
            <span>{isIntervalOpen ? '접기' : '펼치기'}</span>
            {isIntervalOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </div>
        </button>

        <AnimatePresence>
          {isIntervalOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="px-3.5 pb-3.5 pt-1 border-t border-slate-100 bg-white"
            >
              <ul className="space-y-1.5 pl-2 border-l-2 border-red-200 my-2.5">
                {[
                  '경사도 : 1도',
                  '웜업 : 2km 조깅',
                  '본운동 : 목표 페이스 1km',
                  '회복 : 250m 조깅',
                  '횟수 : 5회 반복'
                ].map((detail, dIdx) => (
                  <li key={dIdx} className="text-xs text-slate-600 flex items-start gap-2">
                    <span className="mt-1.5 w-1 h-1 rounded-full bg-red-400 shrink-0"></span>
                    {detail}
                  </li>
                ))}
              </ul>
              <TreadmillPaceTable />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 2. 10km 기록향상 워크아웃 (대제목 및 하위 프로그램 3종) */}
      <div className="rounded-xl border border-rose-200/90 bg-gradient-to-br from-rose-50/60 via-white to-red-50/30 p-3.5 space-y-3 shadow-2xs">
        <div className="flex items-center justify-between border-b border-rose-100 pb-2">
          <div className="flex items-center gap-1.5">
            <Flame size={16} className="text-red-600" />
            <h4 className="text-xs font-black text-slate-900">10km 기록향상 워크아웃</h4>
          </div>
          <span className="text-[9px] bg-red-50 text-red-700 border border-red-200 font-bold px-2 py-0.5 rounded-full">
            빌드업 3단계
          </span>
        </div>

        {/* 3가지 프로그램 */}
        <div className="space-y-2 text-xs">
          <div className="bg-white p-2.5 rounded-xl border border-rose-100/90 shadow-2xs flex items-start gap-2.5">
            <span className="w-5 h-5 rounded-full bg-red-100 text-red-700 font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">
              1
            </span>
            <div className="min-w-0 flex-1">
              <div className="font-bold text-slate-900 break-keep">1km 달리기 8회, 60초 휴식_총 8km</div>
            </div>
          </div>

          <div className="bg-white p-2.5 rounded-xl border border-rose-100/90 shadow-2xs flex items-start gap-2.5">
            <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-800 font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">
              2
            </span>
            <div className="min-w-0 flex-1">
              <div className="font-bold text-slate-900 break-keep">
                <span className="text-amber-700 font-extrabold mr-1">(1번 성공 시) :</span>
                1.6km 달리기 5회, 60초 휴식_총 8km
              </div>
            </div>
          </div>

          <div className="bg-white p-2.5 rounded-xl border border-rose-100/90 shadow-2xs flex items-start gap-2.5">
            <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">
              3
            </span>
            <div className="min-w-0 flex-1">
              <div className="font-bold text-slate-900 break-keep">
                <span className="text-emerald-700 font-extrabold mr-1">(2번 성공 시) :</span>
                2km 달리기 4회, 60초 휴식_총 8km
              </div>
            </div>
          </div>
        </div>

        {/* 기준 페이스 및 예상 페이스 */}
        <div className="bg-rose-50/80 p-3 rounded-xl border border-rose-100/90 text-[11px] text-slate-700 space-y-1.5">
          <div className="flex items-start gap-1.5">
            <span className="text-red-500 font-bold shrink-0 leading-tight">*</span>
            <span className="leading-relaxed text-slate-800 break-keep">
              <span className="font-bold text-red-900">2km 달리기 3회, 60초 휴식</span> 세션을 성공하고 1개 더 할 수 있는 페이스가 <span className="font-bold text-indigo-700">기준 페이스</span>
            </span>
          </div>
          <div className="flex items-start gap-1.5">
            <span className="text-red-500 font-bold shrink-0 leading-tight">*</span>
            <span className="leading-relaxed font-bold text-red-800 break-keep">
              3번 성공 시 해당 페이스가 10km 예상 페이스
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

const CycleIndoorWorkout = ({
  ftp,
  onChangeFtp,
}: {
  ftp: number;
  onChangeFtp: (nextFtp: number) => void;
}) => {
  const safeFtp = ftp > 0 ? ftp : 200;
  const [ftpInput, setFtpInput] = useState(String(safeFtp));

  useEffect(() => {
    setFtpInput(String(safeFtp));
  }, [safeFtp]);

  const handleSave = () => {
    const val = Number(ftpInput);
    if (!isNaN(val) && val > 0) {
      onChangeFtp(Math.round(val));
    }
  };

  const getTargetW = (percent: number) => Math.round((safeFtp * percent) / 100);

  return (
    <div className="mt-4 space-y-4">
      <div className="bg-amber-50 p-3 rounded-xl border border-amber-100 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <Zap size={14} className="text-amber-600 shrink-0" />
          <span className="text-xs font-bold text-amber-900 whitespace-nowrap">현재 FTP (전체 연동):</span>
        </div>
        <div className="flex items-center gap-2">
          <input 
            type="number" 
            value={ftpInput}
            onChange={(e) => setFtpInput(e.target.value)}
            className="w-16 text-sm font-bold bg-white border border-amber-200 rounded px-2 py-1 focus:outline-none focus:border-amber-500 text-center font-mono"
          />
          <span className="text-xs text-amber-700 font-bold whitespace-nowrap">W</span>
          <button 
            type="button"
            onClick={handleSave}
            className="text-[10px] bg-amber-600 text-white px-2.5 py-1.5 rounded font-bold hover:bg-amber-700 transition-colors whitespace-nowrap"
          >
            적용
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <div className="text-xs font-bold text-slate-800 border-b border-slate-100 pb-1 mb-2">
             웜업 (Warm-up) : 15분
          </div>
          <ul className="text-xs text-slate-600 space-y-1.5">
             <li className="flex justify-between gap-2"><span>- 5분:</span> <span className="font-bold text-slate-700 whitespace-nowrap">{getTargetW(50)}W (50% FTP)</span></li>
             <li className="flex justify-between gap-2"><span>- 5분:</span> <span className="font-bold text-slate-700 whitespace-nowrap">{getTargetW(70)}W (70% FTP)</span></li>
             <li className="flex justify-between gap-2"><span>- 3분:</span> <span className="font-bold text-slate-700 whitespace-nowrap">{getTargetW(100)}W (100% FTP)</span></li>
             <li className="flex justify-between gap-2"><span>- 2분:</span> <span className="font-bold text-slate-700 whitespace-nowrap">{getTargetW(55)}W (55% FTP)</span></li>
          </ul>
        </div>
        
        <div>
          <div className="text-xs font-bold text-slate-800 border-b border-slate-100 pb-1 mb-2">
             본운동 : 35분 (15분 x 2회, 5분 휴식)
          </div>
          <ul className="text-xs text-slate-600 space-y-1.5">
             <li className="flex justify-between items-center gap-2 text-amber-700 bg-amber-50/50 p-1.5 rounded">
               <span>인터벌:</span> 
               <span className="font-bold whitespace-nowrap">{getTargetW(90)}W (90% FTP) - 15분</span>
             </li>
             <li className="flex justify-between gap-2 text-slate-500 pl-1.5"><span>케이던스(RPM):</span> <span className="whitespace-nowrap">85~95 유지</span></li>
             <li className="flex justify-between items-center gap-2 text-amber-700 bg-amber-50/50 p-1.5 rounded">
               <span>휴식 (55% FTP):</span> 
               <span className="font-bold whitespace-nowrap">{getTargetW(55)}W - 5분</span>
             </li>
             <li className="font-bold text-indigo-600 text-[10px] mt-2 pt-1 border-t border-slate-50">*총 2회 반복</li>
          </ul>
        </div>

        <div>
           <div className="text-xs font-bold text-slate-800 border-b border-slate-100 pb-1 mb-2">
             쿨다운 (Cool-down) : 10분
          </div>
           <p className="text-xs text-slate-500">가벼운 페달링으로 회복</p>
        </div>
      </div>
    </div>
  );
};

const WORKOUT_BLOCKS: WorkoutBlock[] = [
  {
    id: 'swim-50m',
    title: 'SWIM (50분)',
    type: 'swim',
    sessions: [
      {
        period: '새벽',
        activity: '새벽 수영 (50분)',
        fullDetails: [
          '웜업 400m + 드릴(영법 교정) 400m',
          '메인 세트 1,000~1,400m (지속주 또는 100m 인터벌)',
          '쿨다운 200m (총 2,000~2,400m)'
        ]
      }
    ]
  },
  {
    id: 'swim-2h',
    title: 'SWIM (2시간)',
    type: 'swim',
    sessions: [
      {
        period: '토요 새벽',
        activity: '장거리 지구력 수영 (2시간)',
        fullDetails: [
          '오픈워터·하프 코스 대비 장거리 지속주 및 페이스 유지',
          '총 3,500~4,500m 볼륨 소화 · 중간 수분/전해질 보충 필수'
        ]
      }
    ]
  },
  {
    id: 'swim-pool',
    title: 'SWIM',
    type: 'swim',
    sessions: [
      { period: '자유', activity: '수영', details: '수영장 훈련 (영법 교정, 인터벌 등)' }
    ]
  },
  {
    id: 'swim-ow',
    title: 'OPEN WATER',
    type: 'swim',
    sessions: [
      { period: '주말', activity: '오픈워터 훈련', details: '슈트 적응 및 방향 찾기(Sight-ing) 연습' }
    ]
  },
  {
    id: 'run-zone2',
    title: 'RUN-Zone 2',
    type: 'run',
    sessions: [
      {
        period: '퇴근 후',
        activity: 'Zone 2 러닝 (60~90분)',
        fullDetails: [
          '{{ZONE2_HR}} 유지',
          '대화 가능한 편안한 호흡으로 유산소 베이스 및 지방 대사 효율 구축',
          '70분 초과 시 중간 탄수화물·수분 보급 권장'
        ]
      }
    ]
  },
  {
    id: 'run-lsd-20k',
    title: 'RUN-LSD (20km)',
    type: 'run',
    sessions: [
      {
        period: '일요 오전',
        activity: '일요 러닝 LSD (20km)',
        fullDetails: [
          '{{ZONE2_HR}} 유지',
          '20km 장거리 지속주 · 일정한 케이던스(175~185spm) 유지',
          '실전 대비 40~45분 간격 에너지 젤 및 수분 보급 테스트'
        ]
      }
    ]
  },
  {
    id: 'run-treadmill',
    title: 'RUN-트레드밀',
    type: 'run',
    sessions: [
      { 
        period: '자유', 
        activity: '1km 인터벌 달리기_약 50분 소요', 
        fullDetails: [
          '경사도 : 1도',
          '웜업 : 2km 조깅',
          '본운동 : 목표 페이스 1km',
          '회복 : 250m 조깅',
          '횟수 : 5회 반복'
        ]
      }
    ]
  },
  {
    id: 'run-hill',
    title: 'RUN-언덕 훈련',
    type: 'run',
    sessions: [
      { 
        period: '자유', 
        activity: '언덕 반복 달리기 (Hill Repeats)', 
        fullDetails: [
          '웜업 : 평지 조깅 15분',
          '본운동 : 짧고 경사도 높은 언덕 질주 30~60초 x 6~10회',
          '회복 : 내려올 때는 가볍게 조깅 혹은 걷기',
          '쿨다운 : 평지 조깅 10분'
        ]
      }
    ]
  },
  {
    id: 'run-lsd',
    title: 'RUN-LSD',
    type: 'run',
    sessions: [
      { 
        period: '주말/자유', 
        activity: '지구력 러닝 (LSD)', 
        fullDetails: [
          '{{ZONE2_HR}} 유지',
          '일정한 페이스 유지에 집중하며 90분 이상 달리기'
        ]
      }
    ]
  },
  {
    id: 'cycle-indoor',
    title: 'CYCLE-실내',
    type: 'cycle',
    sessions: [
      { 
        period: '', 
        activity: '실내 사이클 로라 (스윗스팟)_총 60분'
      }
    ]
  },
  {
    id: 'cycle-lsd',
    title: 'CYCLE-LSD',
    type: 'cycle',
    sessions: [
      { 
        period: '주말/자유', 
        activity: '지구력 장거리 라이딩 (LSD)', 
        fullDetails: [
          '{{ZONE2_HR}} 유지',
          '일정한 페이스 유지에 집중하며 장거리, 장시간 주행'
        ]
      }
    ]
  },
  {
    id: 'cycle-outdoor',
    title: 'CYCLE-야외',
    type: 'cycle',
    sessions: [
      { period: '주말', activity: '야외 코스 라이딩', details: '실전 에어로 자세 적응 및 뉴트리션 테스트' }
    ]
  },
  {
    id: 'strength-lower',
    title: '하체 웨이트 & 코어',
    type: 'strength',
    sessions: [
      {
        period: '퇴근 후',
        activity: '하체 고중량 저반복 (러닝 이코노미·파워 향상)',
        fullDetails: [
          '바벨 스쿼트, 불가리안 스플릿 스쿼트 (주 2회, 3~5회 × 3~4세트, 충분한 세트 간 휴식)',
          '마무리 저항성 복근: 행잉 레그레이즈, 케이블 크런치 (3~4세트)',
          '복합 훈련 팁: 유산소와 최소 3~6시간 분리하여 폭발적 근력 간섭 최소화'
        ]
      }
    ]
  },
  {
    id: 'functional',
    title: 'FUNCTIONAL TRAINING',
    type: 'strength',
    sessions: [
      { period: '오전/저녁', activity: '코어 및 보강 운동', details: '맨몸 근력 운동 (플랭크, 스쿼트, 런지 등)' }
    ]
  },
  {
    id: 'brick',
    title: 'BRICK',
    type: 'brick',
    sessions: [
      { 
        period: '오전', 
        activity: '자전거 + 달리기 전환 훈련', 
        fullDetails: [
          '실전 페이스 야외/실내 사이클',
          '종료 직후 3분 이내 달리기 전환',
          '초반 근육 뭉침 적응하며 달리기'
        ]
      }
    ]
  },
  {
    id: 'rest-day',
    title: 'REST',
    type: 'rest',
    sessions: [
      { period: '종일', activity: '완전 휴식', details: '근육 회복 및 리프레시' }
    ]
  }
];

const DEFAULT_SCHEDULE: Record<string, {am: string[], pm: string[]}> = {
  '월요일': { am: [], pm: ['run-zone2'] },
  '화요일': { am: ['swim-50m'], pm: ['strength-lower'] },
  '수요일': { am: [], pm: ['run-zone2'] },
  '목요일': { am: ['swim-50m'], pm: ['strength-lower'] },
  '금요일': { am: [], pm: ['run-zone2'] },
  '토요일': { am: ['swim-2h'], pm: [] },
  '일요일': { am: ['run-lsd-20k'], pm: [] }
};

const DAYS_OF_WEEK = ['월요일', '화요일', '수요일', '목요일', '금요일', '토요일', '일요일'];

function getMatchedPresetId(
  day: string,
  amIds: string[],
  pmIds: string[]
): SchedulePresetId {
  const allIds = [...amIds, ...pmIds].filter((id) => id !== 'rest-day');
  if (allIds.length === 0) return 'full-rest';

  if (allIds.includes('run-lsd-20k')) return 'sun-lsd-20k';
  if (allIds.includes('swim-2h')) return 'sat-swim-2h';

  const blocks = allIds
    .map((id) => WORKOUT_BLOCKS.find((b) => b.id === id))
    .filter(Boolean) as WorkoutBlock[];

  const hasSwim = blocks.some((b) => b.type === 'swim');
  const hasRunOrCardio = blocks.some(
    (b) => b.type === 'run' || b.type === 'cycle' || b.type === 'brick'
  );
  const hasStrength = blocks.some((b) => b.type === 'strength');

  if (day === '일요일' && hasRunOrCardio && !hasSwim) return 'sun-lsd-20k';
  if (day === '토요일' && hasSwim && !hasRunOrCardio && !hasStrength)
    return 'sat-swim-2h';

  if (hasSwim && hasRunOrCardio) return 'weekday-swim-run';
  if (hasSwim && hasStrength) return 'weekday-swim-weight';
  if (hasRunOrCardio && hasStrength) return 'weekday-run-weight';
  if (hasSwim) return 'weekday-swim-only';
  if (hasRunOrCardio) return 'weekday-run-only';
  if (hasStrength) return 'weekday-weight-only';
  return 'full-rest';
}

function getCurrentWeekKey(): string {
  const now = new Date();
  const date = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${date.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function estimateDefaultDistances(blockIds: string[]): {
  swimKm: number;
  cycleKm: number;
  runKm: number;
} {
  let swimKm = 0;
  let cycleKm = 0;
  let runKm = 0;
  for (const id of blockIds) {
    if (id === 'swim-50m') swimKm += 2;
    else if (id === 'swim-2h') swimKm += 4;
    else if (id === 'swim-pool' || id === 'swim-ow') swimKm += 2;
    else if (id === 'run-zone2') runKm += 10;
    else if (id === 'run-lsd-20k') runKm += 20;
    else if (id === 'run-lsd') runKm += 15;
    else if (id === 'run-treadmill' || id === 'run-hill') runKm += 8;
    else if (id === 'cycle-indoor') cycleKm += 30;
    else if (id === 'cycle-lsd' || id === 'cycle-outdoor') cycleKm += 60;
    else if (id === 'brick') {
      cycleKm += 40;
      runKm += 5;
    }
  }
  return { swimKm, cycleKm, runKm };
}

const NUTRITION_GUIDE = {
  olympic: {
    title: "올림픽 코스 (약 2시간 35분)",
    goal: "시간당 40~50g 탄수화물 공급",
    steps: [
      { time: "경기 2~3시간 전", desc: "소화 잘되는 탄수화물 (바나나, 식빵)" },
      { time: "수영 출발 15분 전", desc: "에너지 젤 1개 + 물 한 모금" },
      { time: "T1 (수영 → 사이클)", desc: "물 한 모금으로 입안 헹구기" },
      { time: "사이클 (약 1시간 15분)", desc: "15분/45분 후 에너지 젤 각 1개, 500ml 스포츠 음료 수시 섭취" },
      { time: "T2 (사이클 → 달리기)", desc: "남은 음료 마저 마시고 출발" },
      { time: "달리기 (45분)", desc: "20분 경과 시 에너지 젤 1개(카페인 포함 추천), 급수대 물 한 모금" }
    ],
    prep: [
      { title: "에너지 젤 (탄수화물 20~25g)", desc: "• 총 5개 (사용 4개, 예비 1개)\n• 타이밍: 수영 출발 전 1개, 사이클 2개, 달리기 1개\n• Tip: 달리기용 1개는 카페인 포함 제품 추천." },
      { title: "스포츠 음료 분말", desc: "• 1회분: 500ml 자전거 물통 1개 분량\n• Tip: 탄수화물 30g+, 나트륨 200mg+, 칼륨, 마그네슘, BCAA, 구연산 포함 제품 추천." },
      { title: "전해질 캡슐", desc: "• 필수 아님\n• Tip: 스포츠 음료로 나트륨 보충 충분." }
    ]
  },
  half: {
    title: "하프 코스 70.3 (약 5시간 55분)",
    goal: "시간당 60~80g 탄수화물 + 충분한 나트륨",
    steps: [
      { time: "경기 3시간 전", desc: "탄수화물 중심 든든한 아침 (80~100g 탄수화물)" },
      { time: "수영 출발 15분 전", desc: "에너지 젤 1개 + 물" },
      { time: "T1", desc: "에너지 젤 1개 + 전해질 캡슐 1알" },
      { time: "사이클 (약 2시간 45분)", desc: "40분 간격 에너지 젤(총 3~4개), 1시간 간격 전해질 캡슐 1알" },
      { time: "T2", desc: "에너지 젤 1개 + 전해질 캡슐 1알" },
      { time: "달리기 (1시간 50분)", desc: "30~40분 간격 에너지 젤(총 2~3개), 1시간 지점 전해질 1알, 후반 콜라 활용" }
    ],
    prep: [
      { title: "에너지 젤 (탄수화물 20~25g)", desc: "• 총 12개 (사용 10개, 예비 2개)\n• 타이밍: 수영 전 1개, T1 1개, 사이클 4개, T2 1개, 달리기 3개\n• Tip: 후반 달리기용 1~2개는 카페인 포함 추천." },
      { title: "전해질 캡슐 (나트륨 200~250mg)", desc: "• 총 7개 (사용 5개, 예비 2개)\n• 타이밍: T1 1개, 사이클 2개, T2 1개, 달리기 1개\n• Tip: 근육 경련 예방 필수." },
      { title: "스포츠 음료 분말", desc: "• 1회분: 750ml 자전거 물통 1개 분량(진하게)\n• Tip: 탄수화물 30g+, 나트륨 200mg+, 칼륨, 마그네슘, BCAA, 구연산 포함 제품 추천." }
    ]
  }
};

const SportIcon = ({ type, className, size }: { type: SportType; className?: string; size?: number }) => {
  switch (type) {
    case 'swim': return <Waves className={className} size={size} />;
    case 'cycle': return <Bike className={className} size={size} />;
    case 'run': return <Footprints className={className} size={size} />;
    case 'rest': return <Coffee className={className} size={size} />;
    case 'strength': return <Dumbbell className={className} size={size} />;
    case 'brick': return <Zap className={className} size={size} />;
    default: return <Activity className={className} size={size} />;
  }
};

const SPORT_THEME_CLASSES: Record<
  SportType,
  {
    bar: string;
    iconBox: string;
    dot: string;
    headerBg: string;
    headerIcon: string;
    selectedBtn: string;
    selectedIcon: string;
  }
> = {
  swim: {
    bar: 'bg-blue-500',
    iconBox: 'bg-blue-50 text-blue-600',
    dot: 'bg-blue-400',
    headerBg: 'bg-blue-50/40',
    headerIcon: 'text-blue-500',
    selectedBtn: 'border-blue-500 bg-blue-50 scale-[1.02] shadow-sm',
    selectedIcon: 'text-blue-600',
  },
  cycle: {
    bar: 'bg-green-500',
    iconBox: 'bg-green-50 text-green-600',
    dot: 'bg-green-400',
    headerBg: 'bg-green-50/40',
    headerIcon: 'text-green-500',
    selectedBtn: 'border-green-500 bg-green-50 scale-[1.02] shadow-sm',
    selectedIcon: 'text-green-600',
  },
  run: {
    bar: 'bg-red-500',
    iconBox: 'bg-red-50 text-red-600',
    dot: 'bg-red-400',
    headerBg: 'bg-red-50/40',
    headerIcon: 'text-red-500',
    selectedBtn: 'border-red-500 bg-red-50 scale-[1.02] shadow-sm',
    selectedIcon: 'text-red-600',
  },
  brick: {
    bar: 'bg-orange-500',
    iconBox: 'bg-orange-50 text-orange-600',
    dot: 'bg-orange-400',
    headerBg: 'bg-orange-50/40',
    headerIcon: 'text-orange-500',
    selectedBtn: 'border-orange-500 bg-orange-50 scale-[1.02] shadow-sm',
    selectedIcon: 'text-orange-600',
  },
  strength: {
    bar: 'bg-purple-500',
    iconBox: 'bg-purple-50 text-purple-600',
    dot: 'bg-purple-400',
    headerBg: 'bg-purple-50/40',
    headerIcon: 'text-purple-500',
    selectedBtn: 'border-purple-500 bg-purple-50 scale-[1.02] shadow-sm',
    selectedIcon: 'text-purple-600',
  },
  rest: {
    bar: 'bg-slate-400',
    iconBox: 'bg-slate-100 text-slate-600',
    dot: 'bg-slate-400',
    headerBg: 'bg-slate-50',
    headerIcon: 'text-slate-500',
    selectedBtn: 'border-slate-500 bg-slate-50 scale-[1.02] shadow-sm',
    selectedIcon: 'text-slate-600',
  },
};

export default function App() {
  const [metrics, setMetrics] = useState<BodyMetrics>(() => {
    try {
      const saved = localStorage.getItem('tri-metrics');
      return saved ? JSON.parse(saved) : { vo2Max: 52, ftp: 210, maxHr: 194 };
    } catch {
      return { vo2Max: 52, ftp: 210, maxHr: 194 };
    }
  });
  const [isEditingMetrics, setIsEditingMetrics] = useState(false);
  const [isMobileSummaryOpen, setIsMobileSummaryOpen] = useState(false);
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [isInstallGuideOpen, setIsInstallGuideOpen] = useState(false);
  const pwaInstall = usePWAInstall();
  const { isDark, toggleTheme } = useTheme();
  const [pendingPresetId, setPendingPresetId] = useState<SchedulePresetId | null>(null);
  const [pendingDiyWaterVolume, setPendingDiyWaterVolume] = useState<number | null>(null);
  const todayName = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'][new Date().getDay()];
  const [expandedDays, setExpandedDays] = useState<string[]>([todayName]);
  const [nutritionSubCategory, setNutritionSubCategory] = useState<'diy' | 'guide'>('diy');
  const [expandedTrainingCategories, setExpandedTrainingCategories] = useState<SportType[]>([]);
  const [activeMainTab, setActiveMainTab] = useState<'schedule' | 'training' | 'nutrition' | 'supplements' | 'pace'>('schedule');
  const [nutritionTab, setNutritionTab] = useState<'olympic' | 'half'>('olympic');
  const [expandedNutritionSections, setExpandedNutritionSections] = useState<string[]>(['planner']);

  // Target Race D-Day state
  const [raceGoal, setRaceGoal] = useState<RaceGoal>(() => {
    try {
      const saved = localStorage.getItem('tri-race-dday-v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return {
            name: typeof parsed.name === 'string' ? parsed.name : '',
            date: typeof parsed.date === 'string' ? parsed.date : '',
          };
        }
      }
    } catch {
      // Ignore storage errors
    }
    return { name: '', date: '' };
  });

  useEffect(() => {
    try {
      localStorage.setItem('tri-race-dday-v1', JSON.stringify(raceGoal));
    } catch {
      // Ignore storage errors
    }
  }, [raceGoal]);

  const raceDaysLeft = getDaysUntilRace(raceGoal.date);
  const raceDDayLabel = formatDDayBadge(raceDaysLeft);
  const isTaperingMode =
    raceDaysLeft !== null && raceDaysLeft >= 0 && raceDaysLeft <= 14;

  // Weekly workout completion & distance logs (auto-resets each ISO week)
  const [weeklyLogs, setWeeklyLogs] = useState<WeeklyWorkoutLogs>(() => {
    const currentWeek = getCurrentWeekKey();
    try {
      const saved = localStorage.getItem('tri-weekly-logs-v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.weekKey === currentWeek && parsed.logs) {
          return parsed.logs as WeeklyWorkoutLogs;
        }
      }
    } catch {
      // Ignore storage errors
    }
    return {};
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        'tri-weekly-logs-v1',
        JSON.stringify({ weekKey: getCurrentWeekKey(), logs: weeklyLogs })
      );
    } catch {
      // Ignore storage errors
    }
  }, [weeklyLogs]);

  const toggleDayCompleted = (day: string, blockIds: string[]) => {
    setWeeklyLogs((prev) => {
      const existing: DailyWorkoutLog = prev[day] || {
        completed: false,
        swimKm: 0,
        cycleKm: 0,
        runKm: 0,
      };
      const nextCompleted = !existing.completed;
      const hasDistances =
        existing.swimKm > 0 || existing.cycleKm > 0 || existing.runKm > 0;
      const defaults =
        nextCompleted && !hasDistances
          ? estimateDefaultDistances(blockIds)
          : {
              swimKm: existing.swimKm,
              cycleKm: existing.cycleKm,
              runKm: existing.runKm,
            };
      return {
        ...prev,
        [day]: {
          completed: nextCompleted,
          ...defaults,
        },
      };
    });
  };

  const updateDayDistance = (
    day: string,
    field: 'swimKm' | 'cycleKm' | 'runKm',
    rawValue: string
  ) => {
    const parsed = parseFloat(rawValue);
    const val = Number.isFinite(parsed) ? Math.max(0, Math.round(parsed * 10) / 10) : 0;
    setWeeklyLogs((prev) => {
      const existing: DailyWorkoutLog = prev[day] || {
        completed: false,
        swimKm: 0,
        cycleKm: 0,
        runKm: 0,
      };
      return {
        ...prev,
        [day]: {
          ...existing,
          [field]: val,
        },
      };
    });
  };

  const handleResetWeekLogs = () => {
    setWeeklyLogs({});
  };

  const toggleNutritionSection = (sectionId: 'bodyGoal' | 'planner' | 'guide') => {
    setExpandedNutritionSections((prev) =>
      prev.includes(sectionId)
        ? prev.filter((id) => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const handleConsumePendingPreset = useCallback(() => {
    setPendingPresetId(null);
  }, []);

  const handleConsumePendingDiyWaterVolume = useCallback(() => {
    setPendingDiyWaterVolume(null);
  }, []);

  const handleJumpToNutritionPreset = (presetId: SchedulePresetId) => {
    setPendingPresetId(presetId);
    setExpandedNutritionSections((prev) =>
      prev.includes('planner') ? prev : [...prev, 'planner']
    );
    setActiveMainTab('nutrition');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToDiyCalculator = (waterVolumeMl: number) => {
    setPendingDiyWaterVolume(waterVolumeMl);
    setNutritionSubCategory('diy');
    setActiveMainTab('supplements');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Dynamic Zone 2 HR range (70~79% of Max HR)
  const zone2Min = Math.round(metrics.maxHr * 0.7);
  const zone2Max = Math.round(metrics.maxHr * 0.79);
  const formatDynamicDetail = (text: string) =>
    text.replace(
      '{{ZONE2_HR}}',
      `심박 ${zone2Min}~${zone2Max}bpm (존2 · 최대심박 ${metrics.maxHr}bpm의 70~79%)`
    );

  const [courseType, setCourseType] = useState<'olympic' | 'half'>(() => {
    try {
      return (localStorage.getItem('tri-course-type') as 'olympic' | 'half') || 'olympic';
    } catch {
      return 'olympic';
    }
  });

  const [targetTimes, setTargetTimes] = useState<Record<'olympic'|'half', Record<'swim'|'t1'|'cycle'|'t2'|'run', TimeRecord>>>(() => {
    const defaultTimes = {
      olympic: {
        swim: { h: 0, m: 33, s: 0 },
        t1: { h: 0, m: 2, s: 30 },
        cycle: { h: 1, m: 10, s: 0 },
        t2: { h: 0, m: 1, s: 30 },
        run: { h: 0, m: 43, s: 0 }
      },
      half: {
        swim: { h: 0, m: 45, s: 0 },
        t1: { h: 0, m: 4, s: 0 },
        cycle: { h: 2, m: 45, s: 0 },
        t2: { h: 0, m: 3, s: 0 },
        run: { h: 1, m: 50, s: 0 }
      }
    };
    try {
      const saved = localStorage.getItem('tri-target-times-v2');
      if (saved) return JSON.parse(saved);

      const oldSaved = localStorage.getItem('tri-target-times');
      const oldParsed = oldSaved ? JSON.parse(oldSaved) : null;

      return {
        olympic: oldParsed || defaultTimes.olympic,
        half: defaultTimes.half
      };
    } catch {
      return defaultTimes;
    }
  });
  const [isEditingTargets, setIsEditingTargets] = useState(false);

  const [weeklySchedule, setWeeklySchedule] = useState<Record<string, {am: string[], pm: string[]}>>(() => {
    try {
      const saved = localStorage.getItem('tri-weekly-schedule-v5');
      if (saved) return JSON.parse(saved);
    } catch {
      return DEFAULT_SCHEDULE;
    }
    return DEFAULT_SCHEDULE;
  });
  const [isEditingSchedule, setIsEditingSchedule] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('tri-weekly-schedule-v5', JSON.stringify(weeklySchedule));
    } catch {
      // Ignore storage quota / privacy errors
    }
  }, [weeklySchedule]);

  useEffect(() => {
    try {
      localStorage.setItem('tri-metrics', JSON.stringify(metrics));
    } catch {
      // Ignore storage quota / privacy errors
    }
  }, [metrics]);

  useEffect(() => {
    try {
      localStorage.setItem('tri-course-type', courseType);
    } catch {
      // Ignore storage quota / privacy errors
    }
  }, [courseType]);

  useEffect(() => {
    try {
      localStorage.setItem('tri-target-times-v2', JSON.stringify(targetTimes));
    } catch {
      // Ignore storage quota / privacy errors
    }
  }, [targetTimes]);

  const handleTimeChange = (segment: 'swim'|'t1'|'cycle'|'t2'|'run', field: 'h'|'m'|'s', value: string) => {
    const raw = parseInt(value, 10);
    const num = Number.isFinite(raw)
      ? field === 'h'
        ? Math.max(0, Math.min(24, raw))
        : Math.max(0, Math.min(59, raw))
      : 0;
    setTargetTimes(prev => ({
      ...prev,
      [courseType]: {
        ...prev[courseType],
        [segment]: { ...prev[courseType][segment], [field]: num }
      }
    }));
  };

  const getTotalSeconds = () => {
    return (Object.values(targetTimes[courseType]) as TimeRecord[]).reduce((acc: number, curr: TimeRecord) => acc + (curr.h * 3600) + (curr.m * 60) + curr.s, 0);
  };

  const calculatePace = (segment: 'swim' | 'cycle' | 'run', time: TimeRecord, course: 'olympic' | 'half') => {
    const totalSeconds = (time.h * 3600) + (time.m * 60) + time.s;
    if (totalSeconds === 0) return '-';

    const distances = {
      olympic: { swim: 1.5, cycle: 40, run: 10 },
      half: { swim: 1.9, cycle: 90, run: 21.1 }
    };

    const distance = distances[course][segment];

    if (segment === 'swim') {
      const secondsPer100m = Math.round(totalSeconds / (distance * 10));
      const m = Math.floor(secondsPer100m / 60);
      const s = secondsPer100m % 60;
      return `${m}:${s.toString().padStart(2, '0')}/100m`;
    } else if (segment === 'cycle') {
      const hours = totalSeconds / 3600;
      const kmh = distance / hours;
      return `${kmh.toFixed(1)}km/h`;
    } else if (segment === 'run') {
      const secondsPerKm = Math.round(totalSeconds / distance);
      const m = Math.floor(secondsPerKm / 60);
      const s = secondsPerKm % 60;
      return `${m}:${s.toString().padStart(2, '0')}/km`;
    }
    return '-';
  };

  const formatTime = (totalSeconds: number) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleMetricChange = (key: keyof BodyMetrics, value: string) => {
    const parsed = parseFloat(value);
    const num = Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
    setMetrics(prev => ({ ...prev, [key]: num }));
  };

  const toggleDay = (day: string) => {
    setExpandedDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]);
  };

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 font-sans pb-24 md:pb-12">
      {/* Header */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex justify-between items-center gap-2">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="p-2 sm:p-2.5 bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white rounded-xl shadow-md shadow-indigo-100 shrink-0">
                <Medal size={22} />
              </div>
              <div className="min-w-0">
                <h1 className="text-base sm:text-xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
                  <span className="whitespace-nowrap">철인3종 매니저</span>
                  {raceDDayLabel ? (
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-black whitespace-nowrap ${
                        isTaperingMode
                          ? 'bg-orange-500 text-white shadow-2xs'
                          : 'bg-indigo-100 text-indigo-700'
                      }`}
                    >
                      {raceDDayLabel}
                    </span>
                  ) : (
                    <span className="hidden sm:inline-block text-[10px] bg-indigo-50 text-indigo-600 border border-indigo-200 px-2.5 py-0.5 rounded-full font-bold whitespace-nowrap">
                      Triathlon Performance Dashboard
                    </span>
                  )}
                </h1>
                <p className="text-xs text-slate-500 hidden sm:block">체계적인 훈련 스케줄 · 맞춤 뉴트리션 · 페이스 및 음료 계산기</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              {/* Quick Summary Bar on Desktop */}
              <div className="hidden md:flex items-center gap-3 text-xs">
                <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl whitespace-nowrap">
                  <Target size={15} className="text-indigo-600 shrink-0" />
                  <span className="text-slate-500 font-medium">목표:</span>
                  <span className="font-extrabold text-indigo-700 font-mono text-sm">{formatTime(getTotalSeconds())}</span>
                  <span className="text-[10px] bg-indigo-100 text-indigo-800 px-1.5 py-0.5 rounded font-bold">{courseType === 'olympic' ? '올림픽 코스' : '하프 코스'}</span>
                </div>
                <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl font-mono text-xs whitespace-nowrap">
                  <div className="flex items-center gap-1"><Wind size={13} className="text-cyan-600"/> <span className="font-bold">{metrics.vo2Max}</span><span className="text-[10px] text-slate-400">ml/kg</span></div>
                  <div className="w-px h-3 bg-slate-200"></div>
                  <div className="flex items-center gap-1"><Zap size={13} className="text-amber-600"/> <span className="font-bold">{metrics.ftp}</span><span className="text-[10px] text-slate-400">W</span></div>
                  <div className="w-px h-3 bg-slate-200"></div>
                  <div className="flex items-center gap-1"><Heart size={13} className="text-rose-600"/> <span className="font-bold">{metrics.maxHr}</span><span className="text-[10px] text-slate-400">bpm</span></div>
                </div>
              </div>

              {/* PWA Install Button (visible whenever not yet running as installed standalone app) */}
              {!pwaInstall.isInstalled && (
                <button
                  type="button"
                  onClick={() => {
                    if (pwaInstall.isInstallable) {
                      void pwaInstall.install();
                    } else {
                      setIsInstallGuideOpen(true);
                    }
                  }}
                  aria-label="앱 설치하기"
                  title="앱으로 설치하기"
                  className="px-2.5 py-2 sm:px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors flex items-center gap-1.5 text-xs font-bold whitespace-nowrap"
                >
                  <Download size={15} className="shrink-0" />
                  <span>앱 설치</span>
                </button>
              )}

              {/* Dark / Light Mode Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
                title={isDark ? '라이트 모드' : '다크 모드'}
                className="p-2 rounded-xl bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 border border-slate-200 hover:border-indigo-200 transition-colors flex items-center justify-center"
              >
                {isDark ? <Sun size={16} className="text-amber-400" /> : <Moon size={16} />}
              </button>

              {/* JSON Backup & Restore Settings Button */}
              <button
                type="button"
                onClick={() => setIsBackupModalOpen(true)}
                aria-label="데이터 백업 및 복원 설정"
                title="데이터 백업 / 복원"
                className="p-2 sm:px-3 sm:py-2 rounded-xl bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 border border-slate-200 hover:border-indigo-200 transition-colors flex items-center gap-1.5 text-xs font-bold whitespace-nowrap"
              >
                <Settings size={16} className="shrink-0" />
                <span className="hidden xl:inline">백업/복원</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start">
          
          {/* Left Column / Sidebar on Desktop (4 cols) + Compact Collapsible Bar on Mobile */}
          <aside className="lg:col-span-4 space-y-4 lg:space-y-6 lg:sticky lg:top-20">
            {/* Mobile Compact 1-Line Summary Bar (visible below lg) */}
            <div className="lg:hidden bg-white rounded-2xl border border-slate-200/80 shadow-xs px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold text-slate-700 overflow-x-auto no-scrollbar whitespace-nowrap min-w-0">
                {raceDDayLabel && (
                  <>
                    <span className={`px-1.5 py-0.5 rounded font-black text-[10px] ${isTaperingMode ? 'bg-orange-500 text-white' : 'bg-indigo-100 text-indigo-700'}`}>
                      {raceDDayLabel}
                    </span>
                    <span className="text-slate-300">·</span>
                  </>
                )}
                <span className="text-indigo-700 font-extrabold">목표 {formatTime(getTotalSeconds())}</span>
                <span className="text-slate-300">·</span>
                <span>VO2 {metrics.vo2Max}</span>
                <span className="text-slate-300">·</span>
                <span className="text-amber-700">FTP {metrics.ftp}W</span>
                <span className="text-slate-300">·</span>
                <span className="text-rose-600">HR {metrics.maxHr}</span>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileSummaryOpen((prev) => !prev)}
                aria-expanded={isMobileSummaryOpen}
                className="shrink-0 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-bold flex items-center gap-1 whitespace-nowrap transition-colors"
              >
                {isMobileSummaryOpen ? '접기' : '상세 펼치기'}
                {isMobileSummaryOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
              </button>
            </div>

            <div className={`${isMobileSummaryOpen ? 'block' : 'hidden'} lg:block space-y-6`}>
            {/* Race D-Day & Tapering Mode Card */}
            <RaceDDayCard raceGoal={raceGoal} onChangeRaceGoal={setRaceGoal} />
            {/* Target Record Section */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs">
              <div className="flex justify-between items-center mb-3">
                <h2 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <Target size={16} className="text-indigo-500" />
                  목표 기록 (Target Finish)
                </h2>
                <div className="flex items-center gap-3">
                  <span className="text-xl font-black text-indigo-600 tracking-tight font-mono">
                    {formatTime(getTotalSeconds())}
                  </span>
                  <button onClick={() => setIsEditingTargets(!isEditingTargets)} className="text-slate-400 hover:text-indigo-600 transition-colors p-1 rounded-lg hover:bg-slate-100">
                    {isEditingTargets ? <Save size={18} /> : <Edit2 size={16} />}
                  </button>
                </div>
              </div>

              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => setCourseType('olympic')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-colors ${courseType === 'olympic' ? 'bg-indigo-600 text-white shadow-2xs' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                >
                  올림픽 코스
                </button>
                <button
                  onClick={() => setCourseType('half')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-colors ${courseType === 'half' ? 'bg-indigo-600 text-white shadow-2xs' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                >
                  하프 코스 (70.3)
                </button>
              </div>

              <div className="space-y-1 text-xs">
                {[
                  { id: 'swim', label: '수영', Icon: Waves, color: 'text-blue-600' },
                  { id: 't1', label: 'T1', Icon: Zap, color: 'text-slate-500' },
                  { id: 'cycle', label: '사이클', Icon: Bike, color: 'text-green-600' },
                  { id: 't2', label: 'T2', Icon: Zap, color: 'text-slate-500' },
                  { id: 'run', label: '달리기', Icon: Footprints, color: 'text-red-600' }
                ].map(({ id, label, Icon, color }) => {
                  const time = targetTimes[courseType][id as keyof typeof targetTimes['olympic']];
                  return (
                    <div key={id} className="flex items-center justify-between text-sm py-2 border-b border-slate-100 last:border-0">
                      <div className={`flex items-center gap-2 font-medium w-24 text-xs ${color}`}>
                        <Icon size={14} /> {label}
                      </div>
                      {isEditingTargets ? (
                        <div className="flex items-center gap-1 text-xs">
                          <input type="number" min="0" value={time.h} onChange={e => handleTimeChange(id as any, 'h', e.target.value)} className="w-10 text-center bg-white border border-slate-200 rounded p-1 focus:outline-none focus:border-indigo-500 font-mono" />h
                          <input type="number" min="0" max="59" value={time.m} onChange={e => handleTimeChange(id as any, 'm', e.target.value)} className="w-10 text-center bg-white border border-slate-200 rounded p-1 focus:outline-none focus:border-indigo-500 font-mono" />m
                          <input type="number" min="0" max="59" value={time.s} onChange={e => handleTimeChange(id as any, 's', e.target.value)} className="w-10 text-center bg-white border border-slate-200 rounded p-1 focus:outline-none focus:border-indigo-500 font-mono" />s
                        </div>
                      ) : (
                        <div className="flex flex-col items-end">
                          <span className="font-bold text-slate-700 font-mono text-xs">
                            {time.h > 0 ? `${time.h}h ` : ''}{time.m}m {time.s > 0 ? `${time.s}s` : ''}
                          </span>
                          {(id === 'swim' || id === 'cycle' || id === 'run') && (
                            <span className="text-[10px] text-slate-500 font-medium">
                              {calculatePace(id as any, time, courseType)}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Metrics Widget */}
            <section className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-sm font-bold flex items-center gap-2 text-slate-800">
                  <Activity size={16} className="text-indigo-500" />
                  핵심 신체 지표
                </h2>
                <button 
                  onClick={() => setIsEditingMetrics(!isEditingMetrics)}
                  className="text-slate-400 hover:text-indigo-600 transition-colors p-1 rounded-lg hover:bg-slate-100"
                >
                  {isEditingMetrics ? <Save size={18} /> : <Edit2 size={16} />}
                </button>
              </div>
              
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1 bg-cyan-50/50 p-3 rounded-xl border border-cyan-100">
                  <span className="text-[10px] text-cyan-700 font-bold uppercase tracking-wider flex items-center gap-1"><Wind size={12}/> V̇O₂ Max</span>
                  {isEditingMetrics ? (
                    <input 
                      type="number" 
                      value={metrics.vo2Max}
                      onChange={(e) => handleMetricChange('vo2Max', e.target.value)}
                      className="w-full text-base font-bold border-b border-cyan-200 bg-transparent focus:outline-none focus:border-cyan-600 text-cyan-900"
                    />
                  ) : (
                    <div className="flex items-baseline gap-1 text-cyan-900">
                      <span className="text-lg font-extrabold">{metrics.vo2Max}</span>
                      <span className="text-[9px] text-cyan-600 font-medium">ml/kg</span>
                    </div>
                  )}
                </div>
                <div className="space-y-1 bg-amber-50/50 p-3 rounded-xl border border-amber-100">
                  <span className="text-[10px] text-amber-700 font-bold uppercase tracking-wider flex items-center gap-1"><Zap size={12}/> FTP</span>
                  {isEditingMetrics ? (
                    <input 
                      type="number" 
                      value={metrics.ftp}
                      onChange={(e) => handleMetricChange('ftp', e.target.value)}
                      className="w-full text-base font-bold border-b border-amber-200 bg-transparent focus:outline-none focus:border-amber-600 text-amber-900"
                    />
                  ) : (
                    <div className="flex items-baseline gap-1 text-amber-900">
                      <span className="text-lg font-extrabold">{metrics.ftp}</span>
                      <span className="text-[9px] text-amber-600 font-medium">W</span>
                    </div>
                  )}
                </div>
                <div className="space-y-1 bg-rose-50/50 p-3 rounded-xl border border-rose-100">
                  <span className="text-[10px] text-rose-700 font-bold uppercase tracking-wider flex items-center gap-1"><Heart size={12}/> Max HR</span>
                  {isEditingMetrics ? (
                    <input 
                      type="number" 
                      value={metrics.maxHr}
                      onChange={(e) => handleMetricChange('maxHr', e.target.value)}
                      className="w-full text-base font-bold border-b border-rose-200 bg-transparent focus:outline-none focus:border-rose-600 text-rose-900"
                    />
                  ) : (
                    <div className="flex items-baseline gap-1 text-rose-900">
                      <span className="text-lg font-extrabold">{metrics.maxHr}</span>
                      <span className="text-[9px] text-rose-600 font-medium">bpm</span>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Mileage Summary (Live Weekly Progress + Monthly Target) */}
            <MileageTrackerSection
              logs={weeklyLogs}
              onResetWeekLogs={handleResetWeekLogs}
            />
            </div>
          </aside>

          {/* Right Column / Main Workspace Area on Desktop (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Desktop Main Navigation Tabs (Hidden on Mobile, replaced by Fixed Bottom Nav) */}
            <div className="hidden md:flex w-full bg-white rounded-2xl p-1.5 shadow-xs border border-slate-200/80 gap-1 overflow-x-auto no-scrollbar">
              <button 
                onClick={() => setActiveMainTab('schedule')}
                className={`flex-1 min-w-[70px] py-2.5 px-2 text-xs font-bold rounded-xl transition-all duration-200 whitespace-nowrap ${
                  activeMainTab === 'schedule' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-center gap-1.5">
                  <Calendar size={16} className="shrink-0" />
                  <span>스케줄</span>
                </div>
              </button>
              <button 
                onClick={() => setActiveMainTab('training')}
                className={`flex-1 min-w-[70px] py-2.5 px-2 text-xs font-bold rounded-xl transition-all duration-200 whitespace-nowrap ${
                  activeMainTab === 'training' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-center gap-1.5">
                  <Activity size={16} className="shrink-0" />
                  <span>훈련 가이드</span>
                </div>
              </button>
              <button 
                onClick={() => setActiveMainTab('nutrition')}
                className={`flex-1 min-w-[70px] py-2.5 px-2 text-xs font-bold rounded-xl transition-all duration-200 whitespace-nowrap ${
                  activeMainTab === 'nutrition' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-center gap-1.5">
                  <Utensils size={16} className="shrink-0" />
                  <span>영양 정보</span>
                </div>
              </button>
              <button 
                onClick={() => setActiveMainTab('supplements')}
                className={`flex-1 min-w-[70px] py-2.5 px-2 text-xs font-bold rounded-xl transition-all duration-200 whitespace-nowrap ${
                  activeMainTab === 'supplements' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-center gap-1.5">
                  <Pill size={16} className="shrink-0" />
                  <span>DIY 음료/영양</span>
                </div>
              </button>
              <button 
                onClick={() => setActiveMainTab('pace')}
                className={`flex-1 min-w-[70px] py-2.5 px-2 text-xs font-bold rounded-xl transition-all duration-200 whitespace-nowrap ${
                  activeMainTab === 'pace' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-center gap-1.5">
                  <Timer size={16} className="shrink-0" />
                  <span>페이스 계산기</span>
                </div>
              </button>
            </div>

            {activeMainTab === 'schedule' ? (
              /* Training Schedule */
              <section className="space-y-3">
                <div className="flex justify-between items-center px-1">
                  <h2 className="text-sm font-bold flex items-center gap-2 text-slate-800">
                    <Calendar size={16} className="text-indigo-500" />
                    요일별 훈련 스케줄
                  </h2>
                  <button 
                    onClick={() => setIsEditingSchedule(!isEditingSchedule)} 
                    className="text-xs bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-lg font-bold hover:bg-indigo-100 flex items-center gap-1 transition-colors"
                  >
                    {isEditingSchedule ? <Save size={14} /> : <Edit2 size={14} />} {isEditingSchedule ? '저장' : '스케줄 편집'}
                  </button>
            </div>
            <div className="space-y-2">
              {isEditingSchedule ? (
                DAYS_OF_WEEK.map((day) => {
                  const daySchedule = weeklySchedule[day] || { am: [], pm: [] };
                  return (
                    <div key={day} className="bg-white rounded-2xl border border-indigo-100 shadow-sm p-4 space-y-3">
                      <div className="font-bold text-sm text-slate-800 border-b border-slate-100 pb-2">{day}</div>
                      {(['am', 'pm'] as const).map(period => (
                        <div key={period} className="space-y-2">
                          <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5 pt-1">
                            {period === 'am' ? <Sun size={12} className="text-amber-500" /> : <Moon size={12} className="text-indigo-500" />}
                            {period === 'am' ? '오전' : '오후'}
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {WORKOUT_BLOCKS.filter(b => b.id !== 'rest-day').map(block => {
                              const isSelected = daySchedule[period].includes(block.id);
                              const theme = SPORT_THEME_CLASSES[block.type];
                              
                              const toggleBlock = () => {
                                setWeeklySchedule(prev => {
                                  const ds = prev[day] || { am: [], pm: [] };
                                  const blocks = ds[period];
                                  const newDs = { ...ds, [period]: [...blocks] };
                                  if (blocks.includes(block.id)) {
                                    newDs[period] = blocks.filter(id => id !== block.id);
                                  } else {
                                    newDs[period].push(block.id);
                                  }
                                  return { ...prev, [day]: newDs };
                                });
                              };

                              return (
                                <button
                                  key={block.id}
                                  type="button"
                                  onClick={toggleBlock}
                                  className={`p-2 rounded-xl text-left border text-[10px] transition-all ${
                                    isSelected 
                                      ? theme.selectedBtn
                                      : 'border-slate-100 bg-white hover:bg-slate-50 hover:border-slate-300'
                                  }`}
                                >
                                  <div className={`flex items-center gap-1 mb-1 ${isSelected ? theme.selectedIcon : 'text-slate-500'}`}>
                                    <SportIcon type={block.type} size={12} />
                                    <span className="font-bold truncate">{block.type.toUpperCase()}</span>
                                  </div>
                                  <div className={`font-semibold ${isSelected ? 'text-slate-900' : 'text-slate-600'} truncate`}>
                                    {block.title}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })
              ) : (
                DAYS_OF_WEEK.map((day) => {
                  const daySchedule = weeklySchedule[day] || { am: [], pm: [] };
                  const amItems = daySchedule.am.map(id => WORKOUT_BLOCKS.find(b => b.id === id)).filter(Boolean) as typeof WORKOUT_BLOCKS;
                  const pmItems = daySchedule.pm.map(id => WORKOUT_BLOCKS.find(b => b.id === id)).filter(Boolean) as typeof WORKOUT_BLOCKS;
                  const hasNone = amItems.length === 0 && pmItems.length === 0;
                  const items = hasNone ? [WORKOUT_BLOCKS.find(b => b.id === 'rest-day')!] : [...amItems, ...pmItems];
                  const allBlockIds = [...daySchedule.am, ...daySchedule.pm];
                  
                  const primaryTheme = SPORT_THEME_CLASSES[items[0]?.type || 'rest'];
                  const isExpanded = expandedDays.includes(day);
                  const isToday = day === todayName;
                  const dayLog = weeklyLogs[day] || { completed: false, swimKm: 0, cycleKm: 0, runKm: 0 };
                  const matchedPresetId = getMatchedPresetId(day, daySchedule.am, daySchedule.pm);
                  const matchedPreset = getPresetById(matchedPresetId);
                  
                  return (
                    <div 
                      key={day}
                      className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden relative ${
                        isToday
                          ? 'border-indigo-400 ring-2 ring-indigo-500/20 shadow-md'
                          : isExpanded
                          ? 'border-slate-300 shadow-md'
                          : 'border-slate-100 shadow-sm'
                      }`}
                    >
                      <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${dayLog.completed ? 'bg-emerald-500' : primaryTheme.bar}`}></div>
                      <div className="p-4 pl-5 flex items-center justify-between gap-2.5">
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={dayLog.completed}
                          aria-label={`${day} 훈련 완료 체크`}
                          onClick={() => toggleDayCompleted(day, allBlockIds)}
                          className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 transition-all ${
                            dayLog.completed
                              ? 'bg-emerald-500 border-emerald-500 text-white shadow-2xs'
                              : 'bg-white border-slate-300 hover:border-indigo-400 text-transparent'
                          }`}
                        >
                          <Check size={15} strokeWidth={3} />
                        </button>

                        <button 
                          type="button"
                          onClick={() => toggleDay(day)}
                          className="flex-1 flex items-center justify-between text-left gap-3 min-w-0"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="flex items-center gap-1 shrink-0">
                              {items.map((item, idx) => {
                                const iconTheme = SPORT_THEME_CLASSES[item.type];
                                return (
                                  <div key={idx} className={`w-8 h-8 rounded-lg flex items-center justify-center ${iconTheme.iconBox} shadow-sm`}>
                                    <SportIcon type={item.type} size={16} />
                                  </div>
                                );
                              })}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className={`text-[10px] font-bold uppercase tracking-tighter whitespace-nowrap ${isToday ? 'text-indigo-600' : 'text-slate-400'}`}>
                                  {day}
                                </span>
                                {isToday && (
                                  <span className="text-[10px] font-black bg-indigo-600 text-white px-1.5 py-0.5 rounded whitespace-nowrap">
                                    오늘
                                  </span>
                                )}
                                <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded whitespace-nowrap">
                                  {matchedPreset.shortLabel}
                                </span>
                                {dayLog.completed && (
                                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded whitespace-nowrap">
                                    완료
                                  </span>
                                )}
                              </div>
                              <h3 className={`font-bold text-sm leading-tight mt-0.5 ${dayLog.completed ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                                {hasNone ? 'REST' : items.map(i => i.title).join(' + ')}
                              </h3>
                            </div>
                          </div>
                          {isExpanded ? <ChevronUp size={18} className="text-slate-400 shrink-0" /> : <ChevronDown size={18} className="text-slate-400 shrink-0" />}
                        </button>
                      </div>

                      {/* Matched Nutrition Preset Quick Jump Strip */}
                      <div className="px-4 pl-5 pb-3 -mt-1 flex items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-400 truncate">
                          매칭 영양: <span className="font-semibold text-slate-600">{matchedPreset.shortLabel}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleJumpToNutritionPreset(matchedPresetId)}
                          className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50/70 hover:bg-indigo-100/80 border border-indigo-100 px-2.5 py-1 rounded-lg flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                        >
                          오늘의 영양 프리셋 보기
                          <ArrowRight size={12} />
                        </button>
                      </div>

                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div 
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="px-4 pl-5 pb-4 border-t border-slate-50"
                          >
                           {/* Actual Distance Logging Bar (syncs live with Weekly Mileage Progress) */}
                           <div className="mt-3 p-3 rounded-xl bg-slate-50/90 border border-slate-100 space-y-2">
                             <div className="flex items-center justify-between gap-2">
                               <span className="text-[11px] font-extrabold text-slate-700">
                                 이번 주 실제 운동 기록 (km)
                               </span>
                               <span className="text-[10px] text-slate-400">
                                 입력 시 주간 마일리지 자동 집계
                               </span>
                             </div>
                             <div className="grid grid-cols-3 gap-2">
                               <label className="flex items-center justify-between gap-1 bg-white border border-blue-100 rounded-lg px-2 py-1.5 text-[11px]">
                                 <span className="font-bold text-blue-600 shrink-0">수영</span>
                                 <input
                                   type="number"
                                   min="0"
                                   step="0.1"
                                   inputMode="decimal"
                                   aria-label={`${day} 수영 거리(km)`}
                                   value={dayLog.swimKm || ''}
                                   placeholder="0"
                                   onChange={(e) => updateDayDistance(day, 'swimKm', e.target.value)}
                                   className="w-12 text-right font-mono font-bold text-slate-800 outline-none"
                                 />
                               </label>
                               <label className="flex items-center justify-between gap-1 bg-white border border-green-100 rounded-lg px-2 py-1.5 text-[11px]">
                                 <span className="font-bold text-green-600 shrink-0">사이클</span>
                                 <input
                                   type="number"
                                   min="0"
                                   step="0.5"
                                   inputMode="decimal"
                                   aria-label={`${day} 사이클 거리(km)`}
                                   value={dayLog.cycleKm || ''}
                                   placeholder="0"
                                   onChange={(e) => updateDayDistance(day, 'cycleKm', e.target.value)}
                                   className="w-12 text-right font-mono font-bold text-slate-800 outline-none"
                                 />
                               </label>
                               <label className="flex items-center justify-between gap-1 bg-white border border-red-100 rounded-lg px-2 py-1.5 text-[11px]">
                                 <span className="font-bold text-red-600 shrink-0">러닝</span>
                                 <input
                                   type="number"
                                   min="0"
                                   step="0.5"
                                   inputMode="decimal"
                                   aria-label={`${day} 달리기 거리(km)`}
                                   value={dayLog.runKm || ''}
                                   placeholder="0"
                                   onChange={(e) => updateDayDistance(day, 'runKm', e.target.value)}
                                   className="w-12 text-right font-mono font-bold text-slate-800 outline-none"
                                 />
                               </label>
                             </div>
                           </div>
                           {amItems.length > 0 && (
                            <div className="pt-4">
                              <div className="font-bold text-xs text-slate-700 mb-3 flex items-center gap-1.5 pb-2 border-b border-slate-100">
                                <Sun size={14} className="text-amber-500" /> 오전 훈련
                              </div>
                              {amItems.map((item, itemIdx) => (
                                <div key={item.id} className={`${itemIdx > 0 ? "mt-4 pt-4 border-t border-slate-100 border-dashed" : ""}`}>
                                  <div className="font-bold text-xs text-indigo-900 mb-2 flex items-center gap-1.5">
                                    <span className={`w-1.5 h-1.5 rounded-full ${SPORT_THEME_CLASSES[item.type].dot}`}></span>
                                    {item.title} 훈련
                                  </div>
                                  {item.id === 'run-treadmill' ? (
                                    <TreadmillDetailContent />
                                  ) : (
                                    <div className="space-y-4">
                                      {item.sessions.map((session, idx) => (
                                        <div key={idx} className="space-y-2">
                                          <div className="flex items-center gap-2 flex-wrap">
                                            {session.period && (
                                              <span className="bg-slate-100 text-slate-600 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase whitespace-nowrap">{session.period}</span>
                                            )}
                                            <span className="text-xs font-bold">{session.activity}</span>
                                          </div>
                                          {session.details && <p className="text-xs text-slate-500 pl-2 border-l-2 border-slate-100">{formatDynamicDetail(session.details)}</p>}
                                          {session.fullDetails && (
                                            <ul className="space-y-1.5 pl-2 border-l-2 border-slate-100">
                                              {session.fullDetails.map((detail, dIdx) => (
                                                <li key={dIdx} className="text-xs text-slate-500 flex items-start gap-2">
                                                  <span className="mt-1.5 w-1 h-1 rounded-full bg-slate-300 shrink-0"></span>
                                                  {formatDynamicDetail(detail)}
                                                </li>
                                              ))}
                                            </ul>
                                          )}
                                        </div>
                                      ))}
                                      {item.id === 'cycle-indoor' && (
                                        <CycleIndoorWorkout
                                          ftp={metrics.ftp}
                                          onChangeFtp={(nextFtp) =>
                                            setMetrics((prev) => ({ ...prev, ftp: nextFtp }))
                                          }
                                        />
                                      )}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                           )}

                           {pmItems.length > 0 && (
                            <div className={amItems.length > 0 ? "mt-6 pt-4 border-t border-slate-100" : "pt-4"}>
                              <div className="font-bold text-xs text-slate-700 mb-3 flex items-center gap-1.5 pb-2 border-b border-slate-100">
                                <Moon size={14} className="text-indigo-500" /> 오후 훈련
                              </div>
                              {pmItems.map((item, itemIdx) => (
                                <div key={item.id} className={`${itemIdx > 0 ? "mt-4 pt-4 border-t border-slate-100 border-dashed" : ""}`}>
                                  <div className="font-bold text-xs text-indigo-900 mb-2 flex items-center gap-1.5">
                                    <span className={`w-1.5 h-1.5 rounded-full ${SPORT_THEME_CLASSES[item.type].dot}`}></span>
                                    {item.title} 훈련
                                  </div>
                                  {item.id === 'run-treadmill' ? (
                                    <TreadmillDetailContent />
                                  ) : (
                                    <div className="space-y-4">
                                      {item.sessions.map((session, idx) => (
                                        <div key={idx} className="space-y-2">
                                          <div className="flex items-center gap-2 flex-wrap">
                                            {session.period && (
                                              <span className="bg-slate-100 text-slate-600 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase whitespace-nowrap">{session.period}</span>
                                            )}
                                            <span className="text-xs font-bold">{session.activity}</span>
                                          </div>
                                          {session.details && <p className="text-xs text-slate-500 pl-2 border-l-2 border-slate-100">{formatDynamicDetail(session.details)}</p>}
                                          {session.fullDetails && (
                                            <ul className="space-y-1.5 pl-2 border-l-2 border-slate-100">
                                              {session.fullDetails.map((detail, dIdx) => (
                                                <li key={dIdx} className="text-xs text-slate-500 flex items-start gap-2">
                                                  <span className="mt-1.5 w-1 h-1 rounded-full bg-slate-300 shrink-0"></span>
                                                  {formatDynamicDetail(detail)}
                                                </li>
                                              ))}
                                            </ul>
                                          )}
                                        </div>
                                      ))}
                                      {item.id === 'cycle-indoor' && (
                                        <CycleIndoorWorkout
                                          ftp={metrics.ftp}
                                          onChangeFtp={(nextFtp) =>
                                            setMetrics((prev) => ({ ...prev, ftp: nextFtp }))
                                          }
                                        />
                                      )}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                           )}

                           {hasNone && (
                             <div className="pt-4 px-2">
                               <div className="text-xs text-slate-500 border-l-2 border-slate-200 pl-3">완전 휴식 및 리프레시</div>
                             </div>
                           )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })

              )}
            </div>
          </section>
        ) : activeMainTab === 'training' ? (
          /* Training Guide */
          <section className="space-y-4">
            <h2 className="text-sm font-bold px-1 flex items-center gap-2 text-slate-800">
              <Activity size={16} className="text-indigo-500" />
              종목별 훈련 가이드
            </h2>
            <div className="space-y-4">
              {[
                { type: 'swim' as SportType, title: '수영 (Swim)' },
                { type: 'cycle' as SportType, title: '자전거 (Cycle)' },
                { type: 'run' as SportType, title: '달리기 (Run)' },
                { type: 'strength' as SportType, title: '웨이트 트레이닝 (Strength & Core)' },
              ].map(category => {
                const catTheme = SPORT_THEME_CLASSES[category.type];
                const isCatOpen = expandedTrainingCategories.includes(category.type);
                return (
                <div key={category.type} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                  <button
                    type="button"
                    onClick={() => {
                      setExpandedTrainingCategories(prev => 
                        prev.includes(category.type) ? prev.filter(t => t !== category.type) : [...prev, category.type]
                      )
                    }}
                    className={`w-full p-4 border-b border-slate-100 flex items-center justify-between gap-2 ${catTheme.headerBg} transition-colors`}
                  >
                    <div className="flex items-center gap-2">
                       <SportIcon type={category.type} size={18} className={catTheme.headerIcon} />
                       <h3 className="font-bold text-slate-800 text-left">{category.title}</h3>
                    </div>
                    {isCatOpen ? <ChevronUp size={16} className="text-slate-400 shrink-0" /> : <ChevronDown size={16} className="text-slate-400 shrink-0" />}
                  </button>
                  {isCatOpen && (
                    <div className="p-4 space-y-5">
                      {category.type === 'strength' ? (
                        <div className="space-y-4">
                          {/* 하체 고중량 저반복 */}
                          <div className="bg-purple-50/40 rounded-xl p-4 border border-purple-100 space-y-2">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <h4 className="text-xs sm:text-sm font-extrabold text-purple-950 flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-purple-500 shrink-0"></span>
                                하체 고중량 저반복 (러닝 이코노미·파워 향상)
                              </h4>
                              <span className="text-[10px] font-bold bg-white text-purple-700 border border-purple-200 px-2 py-0.5 rounded-md whitespace-nowrap">
                                주 2회 · 3~5회 × 3~4세트
                              </span>
                            </div>
                            <ul className="space-y-1.5 text-xs text-slate-700 pl-1">
                              <li className="flex items-start gap-2">
                                <span className="mt-1.5 w-1 h-1 rounded-full bg-purple-400 shrink-0"></span>
                                <span><strong className="text-slate-900">핵심 종목:</strong> 바벨 스쿼트, 불가리안 스플릿 스쿼트</span>
                              </li>
                              <li className="flex items-start gap-2">
                                <span className="mt-1.5 w-1 h-1 rounded-full bg-purple-400 shrink-0"></span>
                                <span><strong className="text-slate-900">수행 프로토콜:</strong> 주 2회, 3~5회 × 3~4세트, 세트 간 충분한 휴식(2~3분)으로 신경계 피로를 최소화하며 최대 출력 유지</span>
                              </li>
                            </ul>
                          </div>

                          {/* 저항성 복근 */}
                          <div className="bg-indigo-50/40 rounded-xl p-4 border border-indigo-100 space-y-2">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <h4 className="text-xs sm:text-sm font-extrabold text-indigo-950 flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0"></span>
                                저항성 복근 (코어 안정성·선명도)
                              </h4>
                              <span className="text-[10px] font-bold bg-white text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded-md whitespace-nowrap">
                                주 2회 · 3~4세트
                              </span>
                            </div>
                            <ul className="space-y-1.5 text-xs text-slate-700 pl-1">
                              <li className="flex items-start gap-2">
                                <span className="mt-1.5 w-1 h-1 rounded-full bg-indigo-400 shrink-0"></span>
                                <span><strong className="text-slate-900">핵심 종목:</strong> 행잉 레그레이즈, 케이블 크런치</span>
                              </li>
                              <li className="flex items-start gap-2">
                                <span className="mt-1.5 w-1 h-1 rounded-full bg-indigo-400 shrink-0"></span>
                                <span><strong className="text-slate-900">수행 프로토콜:</strong> 주 2회, 하체 운동 마무리 단계에서 3~4세트 집중 수행</span>
                              </li>
                            </ul>
                          </div>

                          {/* 복합 훈련 팁 */}
                          <div className="bg-orange-50/60 rounded-xl p-3.5 border border-orange-100 flex items-start gap-2.5 text-xs text-orange-950">
                            <Info size={16} className="text-orange-600 shrink-0 mt-0.5" />
                            <div>
                              <div className="font-extrabold text-orange-900 mb-0.5">복합 훈련 팁 (Concurrent Training)</div>
                              <p className="text-slate-700 leading-relaxed">
                                수영·러닝·사이클 등 유산소 훈련과 <strong className="text-orange-800">최소 3~6시간 분리</strong>하여 수행하면 근신경 피로와 간섭 효과를 줄여 폭발적 근력 향상을 극대화할 수 있습니다. (예: 화·목 새벽 수영 + 퇴근 후 하체 웨이트)
                              </p>
                            </div>
                          </div>
                        </div>
                      ) : (
                      WORKOUT_BLOCKS.filter(b => b.type === category.type).map((item, idx) => (
                      <div key={item.id} className={`${idx > 0 ? "pt-5 border-t border-slate-100 border-dashed" : ""}`}>
                        <div className="font-bold text-sm text-slate-800 mb-3 flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${SPORT_THEME_CLASSES[item.type].dot}`}></span>
                          {item.title}
                        </div>
                        {item.id === 'run-treadmill' ? (
                          <TreadmillDetailContent />
                        ) : (
                          <div className="space-y-4">
                            {item.sessions.map((session, sIdx) => (
                              <div key={sIdx} className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-bold text-slate-700">{session.activity}</span>
                                </div>
                                {session.details && <p className="text-xs text-slate-600 pl-3 border-l-2 border-slate-100">{formatDynamicDetail(session.details)}</p>}
                                {session.fullDetails && (
                                  <ul className="space-y-1.5 pl-3 border-l-2 border-slate-100">
                                    {session.fullDetails.map((detail, dIdx) => (
                                      <li key={dIdx} className="text-xs text-slate-600 flex items-start gap-2">
                                        <span className="mt-1.5 w-1 h-1 rounded-full bg-slate-300 shrink-0"></span>
                                        {formatDynamicDetail(detail)}
                                      </li>
                                    ))}
                                  </ul>
                                )}
                                {item.id === 'cycle-indoor' && (
                                  <CycleIndoorWorkout
                                    ftp={metrics.ftp}
                                    onChangeFtp={(nextFtp) =>
                                      setMetrics((prev) => ({ ...prev, ftp: nextFtp }))
                                    }
                                  />
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))
                    )}
                    </div>
                  )}
                </div>
                );
              })}
            </div>
          </section>
        ) : activeMainTab === 'nutrition' ? (
          <div className="space-y-4">
            {/* Unified Body Goal Calculator & Daily Timing Macro Planner */}
            <Suspense fallback={<TabFallback />}>
              <NutritionPlannerSection
                isBodyGoalOpen={expandedNutritionSections.includes('bodyGoal')}
                onToggleBodyGoal={() => toggleNutritionSection('bodyGoal')}
                isMealPlannerOpen={expandedNutritionSections.includes('planner')}
                onToggleMealPlanner={() => toggleNutritionSection('planner')}
                pendingPresetId={pendingPresetId}
                onConsumePendingPreset={handleConsumePendingPreset}
              />
            </Suspense>

            {/* Nutrition Guide Accordion */}
            <section className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <button
                type="button"
                onClick={() => toggleNutritionSection('guide')}
                aria-expanded={expandedNutritionSections.includes('guide')}
                className="w-full p-4 sm:p-5 flex items-center justify-between text-left focus:outline-none hover:bg-slate-50 transition-colors gap-3"
              >
                <div className="flex items-center gap-2 min-w-0 flex-wrap">
                  <Utensils size={16} className="text-orange-500 shrink-0" />
                  <h2 className="text-sm font-bold text-slate-800">
                    대회 영양 섭취 가이드
                  </h2>
                  <span className="text-[11px] font-bold text-orange-600 bg-orange-50 border border-orange-100 px-2 py-0.5 rounded-lg whitespace-nowrap">
                    {nutritionTab === 'olympic' ? '올림픽 코스' : '하프 코스 (70.3)'}
                  </span>
                </div>
                {expandedNutritionSections.includes('guide') ? (
                  <ChevronUp size={18} className="text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown size={18} className="text-slate-400 shrink-0" />
                )}
              </button>

              <AnimatePresence initial={false}>
                {expandedNutritionSections.includes('guide') && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                    className="overflow-hidden border-t border-slate-100"
                  >
                    <div className="flex border-b border-slate-100">
                <button 
                  onClick={() => setNutritionTab('olympic')}
                  className={`flex-1 py-3 text-xs font-bold transition-colors ${
                    nutritionTab === 'olympic' ? 'text-orange-600 border-b-2 border-orange-500 bg-orange-50/30' : 'text-slate-400 bg-slate-50/50 hover:text-slate-600'
                  }`}
                >
                  올림픽 코스
                </button>
                <button 
                  onClick={() => setNutritionTab('half')}
                  className={`flex-1 py-3 text-xs font-bold transition-colors ${
                    nutritionTab === 'half' ? 'text-orange-600 border-b-2 border-orange-500 bg-orange-50/30' : 'text-slate-400 bg-slate-50/50 hover:text-slate-600'
                  }`}
                >
                  하프 코스 (70.3)
                </button>
              </div>
              
              <div className="p-5 space-y-4">
                <div className="bg-orange-50/50 rounded-xl p-3 border border-orange-100">
                  <div className="flex items-center gap-2 mb-1">
                    <Target size={14} className="text-orange-600" />
                    <span className="text-[10px] font-bold text-orange-700 uppercase tracking-wider">핵심 목표</span>
                  </div>
                  <p className="text-xs font-bold text-orange-900">{NUTRITION_GUIDE[nutritionTab].goal}</p>
                </div>

                <div className="space-y-3 pt-2">
                  <h3 className="text-sm font-bold flex items-center gap-2 text-slate-800">
                    <ListChecks size={16} className="text-indigo-500" />
                    뉴트리션 준비물 리스트
                  </h3>
                  <div className="space-y-3">
                    {NUTRITION_GUIDE[nutritionTab].prep.map((item, idx) => {
                      let Icon = Info;
                      let iconColor = "text-slate-400";
                      let bgColor = "bg-slate-50";
                      let borderColor = "border-slate-100";
                      
                      if (item.title.includes('에너지 젤')) {
                        Icon = Battery;
                        iconColor = "text-amber-500";
                        bgColor = "bg-amber-50/50";
                        borderColor = "border-amber-100";
                      } else if (item.title.includes('스포츠 음료')) {
                        Icon = Droplet;
                        iconColor = "text-blue-500";
                        bgColor = "bg-blue-50/50";
                        borderColor = "border-blue-100";
                      } else if (item.title.includes('전해질')) {
                        Icon = Pill;
                        iconColor = "text-purple-500";
                        bgColor = "bg-purple-50/50";
                        borderColor = "border-purple-100";
                      }

                      const isSportsDrink = item.title.includes('스포츠 음료');
                      const targetBottleMl = nutritionTab === 'olympic' ? 500 : 750;

                      return (
                        <div key={idx} className={`${bgColor} rounded-xl p-3 border ${borderColor} flex gap-3`}>
                          <div className={`mt-0.5 shrink-0 ${iconColor}`}>
                            <Icon size={18} />
                          </div>
                          <div className="min-w-0 flex-1 space-y-2">
                            <div>
                              <h4 className="text-xs font-bold text-slate-900 mb-1">{item.title}</h4>
                              <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">{item.desc}</p>
                            </div>
                            {isSportsDrink && (
                              <button
                                type="button"
                                onClick={() => handleJumpToDiyCalculator(targetBottleMl)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold shadow-2xs transition-colors whitespace-nowrap"
                              >
                                <Zap size={12} className="shrink-0" />
                                DIY 계산기로 비율 맞추기 ({targetBottleMl}ml)
                                <ArrowRight size={12} className="shrink-0" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-4 pt-2">
                  <h3 className="text-sm font-bold flex items-center gap-2 text-slate-800">
                    <Timer size={16} className="text-rose-500" />
                    섭취 스케줄
                  </h3>
                  {NUTRITION_GUIDE[nutritionTab].steps.map((step, idx) => (
                    <div key={idx} className="relative pl-6">
                      {idx !== NUTRITION_GUIDE[nutritionTab].steps.length - 1 && (
                        <div className="absolute left-[7px] top-4 bottom-[-16px] w-0.5 bg-orange-100"></div>
                      )}
                      <div className="absolute left-0 top-1.5 w-3.5 h-3.5 rounded-full border-2 border-orange-500 bg-white z-10"></div>
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-orange-600 uppercase">{step.time}</span>
                        <p className="text-xs text-slate-700 leading-relaxed">{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </section>
          </div>
        ) : activeMainTab === 'supplements' ? (
          /* Supplements & Nutrition Guide */
          <section className="space-y-4">
            <div className="flex bg-white rounded-2xl p-1 shadow-sm border border-slate-100 gap-1 text-xs font-bold">
              <button 
                onClick={() => setNutritionSubCategory('diy')}
                className={`flex-1 py-2.5 px-2 rounded-xl transition-all duration-200 flex items-center justify-center gap-1.5 ${
                  nutritionSubCategory === 'diy' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Zap size={15} className="shrink-0" />
                <span className="truncate">DIY 음료 제조법</span>
              </button>
              <button 
                onClick={() => setNutritionSubCategory('guide')}
                className={`flex-1 py-2.5 px-2 rounded-xl transition-all duration-200 flex items-center justify-center gap-1.5 ${
                  nutritionSubCategory === 'guide' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Pill size={15} className="shrink-0" />
                <span className="truncate">영양 & 보충제 가이드</span>
              </button>
            </div>

            {/* Category 1: DIY 에너지 및 전해질 음료 제조법 */}
            {nutritionSubCategory === 'diy' && (
              <div className="space-y-2">
                <h3 className="text-sm font-extrabold text-slate-800 px-1 flex items-center gap-2">
                  <Zap size={16} className="text-indigo-600" />
                  DIY 에너지 및 전해질 음료 제조법
                </h3>
                <Suspense fallback={<TabFallback />}>
                  <RocketFuelCalculator
                    pendingWaterVolume={pendingDiyWaterVolume}
                    onConsumePendingWaterVolume={handleConsumePendingDiyWaterVolume}
                  />
                </Suspense>
              </div>
            )}
            
            {/* Category 2: 영양 & 보충제 가이드 */}
            {nutritionSubCategory === 'guide' && (
              <Suspense fallback={<TabFallback />}>
                <SupplementsGuideSection ftp={metrics.ftp} />
              </Suspense>
            )}
          </section>
        ) : activeMainTab === 'pace' ? (
          <Suspense fallback={<TabFallback />}>
            <div className="space-y-6">
              <PaceCalculator />
              <PaceConversionCards />
            </div>
          </Suspense>
        ) : null}
          </div>
        </div>

        {/* Info Footer */}
        <footer className="pt-8 pb-6 text-center space-y-2">
          <div className="inline-flex items-center gap-2 bg-slate-200/60 px-3 py-1.5 rounded-full text-[10px] font-medium text-slate-600">
            <Info size={12} />
            전환 훈련(Brick)이 실전 퍼포먼스의 핵심입니다.
          </div>
          <p className="text-[10px] text-slate-400">© 2026 Triathlon Manager. All rights reserved.</p>
        </footer>
      </main>

      {/* Mobile Fixed Bottom Navigation Bar (Visible below md) */}
      <nav
        aria-label="모바일 하단 내비게이션"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-[0_-4px_16px_rgba(15,23,42,0.06)] pb-safe"
      >
        <div className="grid grid-cols-5 max-w-lg mx-auto px-1 py-1.5">
          {(
            [
              { id: 'schedule', label: '스케줄', Icon: Calendar },
              { id: 'training', label: '훈련', Icon: Activity },
              { id: 'nutrition', label: '영양', Icon: Utensils },
              { id: 'supplements', label: 'DIY', Icon: Pill },
              { id: 'pace', label: '페이스', Icon: Timer },
            ] as const
          ).map(({ id, label, Icon }) => {
            const isActive = activeMainTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setActiveMainTab(id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl transition-colors whitespace-nowrap ${
                  isActive
                    ? 'text-indigo-600 bg-indigo-50/80 font-extrabold'
                    : 'text-slate-500 hover:text-slate-800 font-semibold'
                }`}
              >
                <Icon size={18} strokeWidth={isActive ? 2.4 : 2} />
                <span className="text-[10px] leading-tight whitespace-nowrap">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* JSON Backup & Restore Modal */}
      {isBackupModalOpen && (
        <Suspense fallback={null}>
          <BackupRestoreModal
            isOpen={isBackupModalOpen}
            onClose={() => setIsBackupModalOpen(false)}
            pwaInstall={pwaInstall}
          />
        </Suspense>
      )}

      {/* PWA Install Banner & Guide Modal */}
      <PWAInstallBanner
        pwaInstall={pwaInstall}
        onOpenGuide={() => setIsInstallGuideOpen(true)}
      />
      <PWAInstallModal
        isOpen={isInstallGuideOpen}
        onClose={() => setIsInstallGuideOpen(false)}
        pwaInstall={pwaInstall}
      />

      {/* Offline Status Indicator (only visible when offline) */}
      <OfflineIndicator />
    </div>
  );
}

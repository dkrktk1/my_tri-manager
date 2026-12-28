import React, { useState } from 'react';
import {
  Zap,
  Dumbbell,
  Heart,
  Info,
  Flame,
  Droplet,
  Pill,
  Bike,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface SupplementsGuideSectionProps {
  ftp: number;
}

const SUPPLEMENT_SECTIONS = [
  { id: 'perf', label: '운동 전/중' },
  { id: 'strength', label: '근력·파워' },
  { id: 'recovery', label: '회복' },
  { id: 'form', label: '제형 선택' },
  { id: 'stack', label: '스택 추천' },
] as const;

type SupplementSectionId = (typeof SUPPLEMENT_SECTIONS)[number]['id'];

export const SupplementsGuideSection: React.FC<SupplementsGuideSectionProps> = ({
  ftp,
}) => {
  // Default only the first section open to keep initial scroll compact
  const [expanded, setExpanded] = useState<SupplementSectionId[]>(['perf']);

  const toggleSection = (id: SupplementSectionId) => {
    setExpanded((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const jumpToSection = (id: SupplementSectionId) => {
    setExpanded((prev) => (prev.includes(id) ? prev : [...prev, id]));
    window.setTimeout(() => {
      document
        .getElementById(`supp-${id}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const allExpanded = expanded.length === SUPPLEMENT_SECTIONS.length;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2 px-1 pt-1 flex-wrap">
        <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
          <Pill size={16} className="text-purple-600" />
          영양 & 보충제 가이드
        </h3>
        <button
          type="button"
          onClick={() =>
            setExpanded(
              allExpanded ? [] : SUPPLEMENT_SECTIONS.map((s) => s.id)
            )
          }
          className="text-[11px] font-bold text-slate-500 hover:text-indigo-600 bg-white border border-slate-200 px-2.5 py-1 rounded-lg transition-colors whitespace-nowrap"
        >
          {allExpanded ? '모두 접기' : '모두 펼치기'}
        </button>
      </div>

      {/* Quick Jump Filter Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {SUPPLEMENT_SECTIONS.map((sec) => {
          const isOpen = expanded.includes(sec.id);
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => jumpToSection(sec.id)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition-colors whitespace-nowrap shrink-0 ${
                isOpen
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-700'
              }`}
            >
              {sec.label}
            </button>
          );
        })}
      </div>

      <div className="space-y-3">
        {/* 1. 퍼포먼스 향상 및 피로 지연 */}
        <div
          id="supp-perf"
          className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden scroll-mt-20"
        >
          <button
            type="button"
            onClick={() => toggleSection('perf')}
            aria-expanded={expanded.includes('perf')}
            className="w-full p-5 flex items-center justify-between text-left focus:outline-none hover:bg-slate-50 transition-colors"
          >
            <h3 className="text-sm font-bold flex items-center gap-2 text-slate-800">
              <Zap size={16} className="text-amber-500 shrink-0" />
              1. 퍼포먼스 향상 및 피로 지연 (운동 전/중)
            </h3>
            {expanded.includes('perf') ? (
              <ChevronUp size={18} className="text-slate-400 shrink-0" />
            ) : (
              <ChevronDown size={18} className="text-slate-400 shrink-0" />
            )}
          </button>

          <AnimatePresence initial={false}>
            {expanded.includes('perf') && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="overflow-hidden"
              >
                <div className="px-5 pb-5 space-y-4 border-t border-slate-50 pt-4">
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                    <h4 className="text-sm font-bold text-slate-900 mb-2">
                      ① 베타알라닌 (Beta-Alanine)
                    </h4>
                    <ul className="space-y-2 text-xs text-slate-600">
                      <li>
                        <span className="font-bold text-slate-700">효과:</span>{' '}
                        근육 내 젖산 생성을 지연시켜 피로를 늦춥니다. 사이클에서
                        목표 파워(FTP)를 더 오래 유지하게 돕고, 고강도 웨이트 시
                        반복 횟수를 늘려줍니다.
                      </li>
                      <li>
                        <span className="font-bold text-slate-700">
                          적정 용량:
                        </span>{' '}
                        하루 3~5g
                      </li>
                      <li>
                        <span className="font-bold text-slate-700">
                          섭취 타이밍:
                        </span>{' '}
                        매일 식후 꾸준히 섭취 (운동 직전에 먹어도 되나, 체내에
                        누적되어야 효과가 발휘됨)
                      </li>
                      <li>
                        <span className="font-bold text-slate-700">
                          섭취 방법:
                        </span>{' '}
                        물이나 음료에 타서 섭취. 한 번에 많이 먹으면 피부가
                        따끔거리는 &apos;감각 이상&apos;이 올 수 있으므로, 하루
                        2~3회로 나누어 드시는 것을 추천합니다.
                      </li>
                    </ul>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                    <h4 className="text-sm font-bold text-slate-900 mb-2">
                      ② L-아르기닌 (L-Arginine) 또는 시트룰린 (Citrulline)
                    </h4>
                    <ul className="space-y-2 text-xs text-slate-600">
                      <li>
                        <span className="font-bold text-slate-700">효과:</span>{' '}
                        혈관을 확장해 근육으로 가는 산소와 영양소 공급을 원활하게
                        합니다. 웨이트 시 강한 펌핑감을 주고, 장거리 러닝이나
                        라이딩 시 산소 전달력을 높여줍니다.
                      </li>
                      <li>
                        <span className="font-bold text-slate-700">
                          적정 용량:
                        </span>{' '}
                        아르기닌 3~5g 또는 시트룰린 3~8g
                      </li>
                      <li>
                        <span className="font-bold text-slate-700">
                          섭취 타이밍:
                        </span>{' '}
                        운동 30분~1시간 전
                      </li>
                      <li>
                        <span className="font-bold text-slate-700">
                          섭취 방법:
                        </span>{' '}
                        공복에 물과 함께 섭취해야 흡수율이 가장 좋습니다.
                      </li>
                    </ul>
                  </div>

                  <div className="bg-amber-50/50 rounded-xl p-4 border border-amber-100">
                    <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                      <h4 className="text-sm font-bold text-slate-900">
                        ③ 고클린 카페인 에너지 샷 (230mg)
                      </h4>
                      <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md whitespace-nowrap">
                        후반부 부스터
                      </span>
                    </div>
                    <ul className="space-y-2 text-xs text-slate-600">
                      <li>
                        <span className="font-bold text-slate-700">
                          주의사항:
                        </span>{' '}
                        1포당 고함량 카페인(230mg)이므로 레이스 초반 섭취를
                        금지합니다(심박 과상승·위장 부담 주의).
                      </li>
                      <li>
                        <span className="font-bold text-slate-700">
                          섭취 타이밍:
                        </span>{' '}
                        마라톤 풀코스 25~30km 구간 또는 하프 코스(70.3) 달리기
                        후반부 집중력·피로 한계 돌파 시 활용
                      </li>
                      <li>
                        <span className="font-bold text-slate-700">
                          섭취 방법:
                        </span>{' '}
                        한 번에 다 마시지 말고 2~3회로 나누어 물과 함께 분할
                        섭취합니다.
                      </li>
                    </ul>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 2. 근력 증가 및 파워 향상 */}
        <div
          id="supp-strength"
          className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden scroll-mt-20"
        >
          <button
            type="button"
            onClick={() => toggleSection('strength')}
            aria-expanded={expanded.includes('strength')}
            className="w-full p-5 flex items-center justify-between text-left focus:outline-none hover:bg-slate-50 transition-colors"
          >
            <h3 className="text-sm font-bold flex items-center gap-2 text-slate-800">
              <Dumbbell size={16} className="text-blue-500 shrink-0" />
              2. 근력 증가 및 파워 향상 (운동 전/후)
            </h3>
            {expanded.includes('strength') ? (
              <ChevronUp size={18} className="text-slate-400 shrink-0" />
            ) : (
              <ChevronDown size={18} className="text-slate-400 shrink-0" />
            )}
          </button>

          <AnimatePresence initial={false}>
            {expanded.includes('strength') && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="overflow-hidden"
              >
                <div className="px-5 pb-5 space-y-4 border-t border-slate-50 pt-4">
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                    <h4 className="text-sm font-bold text-slate-900 mb-2">
                      ④ 크레아틴 모노하이드레이트 (Creatine Monohydrate)
                    </h4>
                    <ul className="space-y-2 text-xs text-slate-600">
                      <li>
                        <span className="font-bold text-slate-700">효과:</span>{' '}
                        근육 내 에너지(ATP) 생성을 돕습니다. 웨이트 트레이닝 시
                        폭발적인 힘을 내게 하고, 사이클의 단거리 스프린트나 강한
                        업힐에서 유용합니다.
                      </li>
                      <li>
                        <span className="font-bold text-slate-700">
                          적정 용량:
                        </span>{' '}
                        하루 3~5g
                      </li>
                      <li>
                        <span className="font-bold text-slate-700">
                          섭취 타이밍:
                        </span>{' '}
                        매일 같은 시간 (운동 후 섭취가 약간 더 효율적이라는
                        연구가 많음)
                      </li>
                      <li>
                        <span className="font-bold text-slate-700">
                          섭취 방법:
                        </span>{' '}
                        단백질이나 탄수화물 음료와 함께 먹을 때 인슐린 분비로
                        인해 근육 내 흡수율이 극대화됩니다.
                      </li>
                    </ul>
                    <div className="mt-3 p-3 bg-rose-50 border border-rose-100 rounded-lg text-xs text-rose-700 flex items-start gap-2">
                      <Info size={14} className="shrink-0 mt-0.5" />
                      <p>
                        <strong>주의사항:</strong> 수분을 근육에 머금게 하는
                        성질이 있어 체중이 1~2kg 정도 늘어날 수 있습니다. 장거리
                        러닝 시 체중 증가가 부담스럽다면, 비시즌 근력 강화 기간에
                        집중적으로 활용하는 전략도 좋습니다.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 3. 근손실 방지 및 빠른 회복 */}
        <div
          id="supp-recovery"
          className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden scroll-mt-20"
        >
          <button
            type="button"
            onClick={() => toggleSection('recovery')}
            aria-expanded={expanded.includes('recovery')}
            className="w-full p-5 flex items-center justify-between text-left focus:outline-none hover:bg-slate-50 transition-colors"
          >
            <h3 className="text-sm font-bold flex items-center gap-2 text-slate-800">
              <Heart size={16} className="text-rose-500 shrink-0" />
              3. 근손실 방지 및 빠른 회복 (운동 중/후)
            </h3>
            {expanded.includes('recovery') ? (
              <ChevronUp size={18} className="text-slate-400 shrink-0" />
            ) : (
              <ChevronDown size={18} className="text-slate-400 shrink-0" />
            )}
          </button>

          <AnimatePresence initial={false}>
            {expanded.includes('recovery') && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="overflow-hidden"
              >
                <div className="px-5 pb-5 space-y-4 border-t border-slate-50 pt-4">
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                    <h4 className="text-sm font-bold text-slate-900 mb-2">
                      ⑤ BCAA 또는 EAA (필수 아미노산)
                    </h4>
                    <ul className="space-y-2 text-xs text-slate-600">
                      <li>
                        <span className="font-bold text-slate-700">효과:</span>{' '}
                        하프 코스 훈련처럼 장시간 달리고 페달을 밟을 때 근육이
                        분해되어 에너지로 쓰이는 것(근손실)을 막아줍니다.
                      </li>
                      <li>
                        <span className="font-bold text-slate-700">
                          적정 용량:
                        </span>{' '}
                        1회 5~10g
                      </li>
                      <li>
                        <span className="font-bold text-slate-700">
                          섭취 타이밍:
                        </span>{' '}
                        운동 중, 또는 운동 직전/직후
                      </li>
                      <li>
                        <span className="font-bold text-slate-700">
                          섭취 방법:
                        </span>{' '}
                        사이클 물통에 맹물 대신 타서 주행 중 틈틈이 마시면 갈증
                        해소와 근육 보호를 동시에 할 수 있습니다.
                      </li>
                    </ul>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                    <h4 className="text-sm font-bold text-slate-900 mb-2">
                      ⑥ 유청 단백질 (Whey Protein - WPI/WPC)
                    </h4>
                    <ul className="space-y-2 text-xs text-slate-600">
                      <li>
                        <span className="font-bold text-slate-700">효과:</span>{' '}
                        웨이트 트레이닝이나 강도 높은 인터벌 훈련 후 찢어진
                        근섬유를 빠르게 회복시키고 성장시킵니다.
                      </li>
                      <li>
                        <span className="font-bold text-slate-700">
                          적정 용량:
                        </span>{' '}
                        1회 20~30g (순수 단백질량 기준)
                      </li>
                      <li>
                        <span className="font-bold text-slate-700">
                          섭취 타이밍:
                        </span>{' '}
                        운동 종료 후 30분 이내
                      </li>
                      <li>
                        <span className="font-bold text-slate-700">
                          섭취 방법:
                        </span>{' '}
                        물이나 우유에 타서 섭취. 유당불내증(우유 소화 불량)이
                        없다면 가성비가 좋은 WPC를, 소화가 잘 안 된다면 유당을
                        제거한 WPI 제품을 선택하시면 됩니다.
                      </li>
                    </ul>
                  </div>

                  <div className="bg-emerald-50/40 rounded-xl p-4 border border-emerald-100">
                    <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                      <h4 className="text-sm font-bold text-slate-900">
                        ⑦ 완두콩(Pea) 프로틴
                      </h4>
                      <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md whitespace-nowrap">
                        식물성 · 철분 8mg
                      </span>
                    </div>
                    <ul className="space-y-2 text-xs text-slate-600">
                      <li>
                        <span className="font-bold text-slate-700">
                          특징 및 효과:
                        </span>{' '}
                        저알레르기·유당 프리로 소화가 편안하며, 1스쿱당 철분
                        8mg이 풍부해 장거리 러너의 철분 부족(스포츠 빈혈) 방어에
                        유리합니다.
                      </li>
                      <li>
                        <span className="font-bold text-slate-700">
                          아미노산 보완:
                        </span>{' '}
                        메티오닌·류신(2.5g 이상) 충족을 위해 1.3~1.5스쿱을
                        섭취하거나 곡류·달걀·유청 단백질과 병용하세요.
                      </li>
                      <li>
                        <span className="font-bold text-slate-700">
                          흡수 팁:
                        </span>{' '}
                        철분 흡수율을 높이기 위해 비타민 C가 풍부한 과일과 함께
                        섭취하고, 커피·녹차(탄닌)와의 동시 섭취는 피합니다.
                      </li>
                    </ul>
                  </div>

                  <div className="bg-indigo-50/40 rounded-xl p-4 border border-indigo-100">
                    <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                      <h4 className="text-sm font-bold text-slate-900">
                        ⑧ 알비온 글리시네이트 마그네슘
                      </h4>
                      <span className="text-[10px] font-bold bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-md whitespace-nowrap">
                        취침 전 200mg
                      </span>
                    </div>
                    <ul className="space-y-2 text-xs text-slate-600">
                      <li>
                        <span className="font-bold text-slate-700">
                          특징 및 효과:
                        </span>{' '}
                        킬레이트 형태(TRAACS)로 생체이용률·흡수율이 높고
                        산화마그네슘 대비 위장 부담(설사 등)을 최소화합니다.
                      </li>
                      <li>
                        <span className="font-bold text-slate-700">
                          적정 용량 및 타이밍:
                        </span>{' '}
                        취침 전 200mg 섭취로 신경 안정, 근육 이완, 숙면 유도 및
                        레이스 후반 근육 경련 예방에 도움을 줍니다.
                      </li>
                    </ul>
                  </div>

                  <div className="bg-sky-50/40 rounded-xl p-4 border border-sky-100">
                    <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                      <h4 className="text-sm font-bold text-slate-900">
                        ⑨ 쿄와/아지푸어 L-글루타민 (가루형)
                      </h4>
                      <span className="text-[10px] font-bold bg-sky-100 text-sky-800 px-2 py-0.5 rounded-md whitespace-nowrap">
                        훈련 직후 5~10g
                      </span>
                    </div>
                    <ul className="space-y-2 text-xs text-slate-600">
                      <li>
                        <span className="font-bold text-slate-700">효과:</span>{' '}
                        고강도·장거리 훈련 직후 일시적으로 면역력이 떨어지는
                        &apos;열린 창문(Open Window)&apos; 구간을 방어하고 장
                        점막을 보호합니다.
                      </li>
                      <li>
                        <span className="font-bold text-slate-700">
                          적정 용량 및 타이밍:
                        </span>{' '}
                        고강도·장거리 훈련 직후 5g(극심한 체력 소모 시 최대
                        10g)을 물이나 단백질 쉐이크에 타서 섭취합니다.
                      </li>
                    </ul>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 보충제 제형 선택 가이드 */}
        <div
          id="supp-form"
          className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden scroll-mt-20"
        >
          <button
            type="button"
            onClick={() => toggleSection('form')}
            aria-expanded={expanded.includes('form')}
            className="w-full p-5 flex items-center justify-between text-left focus:outline-none hover:bg-slate-50 transition-colors"
          >
            <h3 className="text-sm font-bold flex items-center gap-2 text-slate-800">
              <Info size={16} className="text-indigo-500 shrink-0" />
              보충제 제형 선택 가이드
            </h3>
            {expanded.includes('form') ? (
              <ChevronUp size={18} className="text-slate-400 shrink-0" />
            ) : (
              <ChevronDown size={18} className="text-slate-400 shrink-0" />
            )}
          </button>

          <AnimatePresence initial={false}>
            {expanded.includes('form') && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="overflow-hidden"
              >
                <div className="px-5 pb-5 border-t border-slate-50 pt-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-indigo-50/50 rounded-xl p-4 border border-indigo-100">
                      <h4 className="text-xs font-bold text-indigo-900 mb-2 flex items-center gap-1">
                        <Droplet size={14} /> 가루형(Powder) 추천
                      </h4>
                      <p className="text-xs text-indigo-700 mb-2 font-medium">
                        BCAA(또는 EAA), 유청 단백질, 크레아틴, 베타알라닌
                      </p>
                      <p className="text-[11px] text-slate-600 leading-relaxed">
                        체내 흡수가 가장 빠르고, 운동 중 수분 보충을 위해 물통에
                        타서 마시기 좋습니다. 단백질과 크레아틴은 섭취
                        용량(10~30g)이 커서 알약으로 먹기에는 무리가 있습니다.
                      </p>
                    </div>

                    <div className="bg-purple-50/50 rounded-xl p-4 border border-purple-100">
                      <h4 className="text-xs font-bold text-purple-900 mb-2 flex items-center gap-1">
                        <Pill size={14} /> 알약/캡슐형(Pill/Capsule) 추천
                      </h4>
                      <p className="text-xs text-purple-700 mb-2 font-medium">
                        아르기닌(시트룰린), 전해질, 오메가3/항염증 영양제
                      </p>
                      <p className="text-[11px] text-slate-600 leading-relaxed">
                        아르기닌은 가루로 먹을 경우 특유의 비린 맛이 강해 알약
                        형태가 섭취하기 훨씬 편합니다. 전해질이나 보조 영양제는
                        휴대성과 정확한 용량 조절을 위해 캡슐형이 유리합니다.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 상황별 보충제 스택 추천 */}
        <div
          id="supp-stack"
          className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden scroll-mt-20"
        >
          <button
            type="button"
            onClick={() => toggleSection('stack')}
            aria-expanded={expanded.includes('stack')}
            className="w-full p-5 flex items-center justify-between text-left focus:outline-none hover:bg-slate-50 transition-colors"
          >
            <h3 className="text-sm font-bold flex items-center gap-2 text-slate-800">
              <Flame size={16} className="text-orange-500 shrink-0" />
              상황별 보충제 스택 추천
            </h3>
            {expanded.includes('stack') ? (
              <ChevronUp size={18} className="text-slate-400 shrink-0" />
            ) : (
              <ChevronDown size={18} className="text-slate-400 shrink-0" />
            )}
          </button>

          <AnimatePresence initial={false}>
            {expanded.includes('stack') && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="overflow-hidden"
              >
                <div className="px-5 pb-5 space-y-4 border-t border-slate-50 pt-4">
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                    <h4 className="text-sm font-bold text-slate-900 mb-1 flex items-center gap-2">
                      <Bike size={16} className="text-green-600" />
                      스택 1. 복합 지구력 훈련일 (사이클/러닝)
                    </h4>
                    <p className="text-[11px] text-slate-500 mb-3">
                      장시간 에너지를 태우고 관절의 타격을 방어하는 데 집중하는
                      스택입니다.
                    </p>

                    <div className="space-y-3">
                      <div className="bg-white p-3 rounded-lg border border-slate-100">
                        <span className="text-[10px] font-bold text-indigo-600 uppercase mb-1 block">
                          운동 30분 전
                        </span>
                        <p className="text-xs font-bold text-slate-800 mb-1">
                          아르기닌(알약) + 베타알라닌(가루)
                        </p>
                        <p className="text-[11px] text-slate-600">
                          혈관을 확장해 산소 공급을 늘리고, 젖산 생성을 늦춰
                          초반부터 쾌적한 페이스를 만들어줍니다. 베타알라닌은
                          소량의 물에 타서 드시면 됩니다.
                        </p>
                      </div>
                      <div className="bg-white p-3 rounded-lg border border-slate-100">
                        <span className="text-[10px] font-bold text-indigo-600 uppercase mb-1 block">
                          운동 중
                        </span>
                        <p className="text-xs font-bold text-slate-800 mb-1">
                          BCAA(가루) + 스포츠 음료 분말
                        </p>
                        <p className="text-[11px] text-slate-600">
                          사이클 훈련 시 FTP {ftp}W 수준의 파워를 장시간 꾸준히
                          밀어주거나, 강도 높은 러닝을 이어갈 때 물통에 타서
                          수시로 마십니다. 근육 분해를 막고 에너지를 지속적으로
                          공급합니다.
                        </p>
                      </div>
                      <div className="bg-white p-3 rounded-lg border border-slate-100">
                        <span className="text-[10px] font-bold text-indigo-600 uppercase mb-1 block">
                          운동 직후
                        </span>
                        <p className="text-xs font-bold text-slate-800 mb-1">
                          유청 단백질(가루) + 오메가3(알약) 또는 타트체리
                        </p>
                        <p className="text-[11px] text-slate-600">
                          단백질로 근육을 즉각 회복시킵니다. 특히 10km 이상
                          러닝을 한 뒤 장경인대(IT Band)나 무릎 바깥쪽 주변으로
                          뻐근함이 올라오기 쉬우므로, 체내 염증 수치를 낮춰주는
                          고함량 오메가3나 타트체리 농축 캡슐을 단백질과 함께
                          섭취해 관절과 인대의 빠른 회복을 돕는 것이 좋습니다.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                    <h4 className="text-sm font-bold text-slate-900 mb-1 flex items-center gap-2">
                      <Dumbbell size={16} className="text-blue-600" />
                      스택 2. 근력 및 고강도 인터벌 훈련일
                    </h4>
                    <p className="text-[11px] text-slate-500 mb-3">
                      폭발적인 힘(파워)을 내고 근육을 합성하는 데 집중하는
                      스택입니다.
                    </p>

                    <div className="space-y-3">
                      <div className="bg-white p-3 rounded-lg border border-slate-100">
                        <span className="text-[10px] font-bold text-indigo-600 uppercase mb-1 block">
                          운동 30분 전
                        </span>
                        <p className="text-xs font-bold text-slate-800 mb-1">
                          아르기닌(알약) + 크레아틴(가루)
                        </p>
                        <p className="text-[11px] text-slate-600">
                          강한 펌핑감을 끌어내고, 근육 내 ATP(에너지)를 꽉 채워
                          평소보다 더 무거운 무게를 들거나 더 강한 스프린트를 칠
                          수 있게 만듭니다. 크레아틴 3~5g을 아르기닌 알약을 삼킬
                          때 물에 타서 함께 드세요.
                        </p>
                      </div>
                      <div className="bg-white p-3 rounded-lg border border-slate-100">
                        <span className="text-[10px] font-bold text-indigo-600 uppercase mb-1 block">
                          운동 중
                        </span>
                        <p className="text-xs font-bold text-slate-800 mb-1">
                          맹물 또는 연하게 타 놓은 BCAA(가루)
                        </p>
                        <p className="text-[11px] text-slate-600">
                          웨이트 트레이닝 중에는 굳이 스포츠 음료(탄수화물)까지
                          필요하지 않습니다. 갈증 해소 위주로 수분을 섭취합니다.
                        </p>
                      </div>
                      <div className="bg-white p-3 rounded-lg border border-slate-100">
                        <span className="text-[10px] font-bold text-indigo-600 uppercase mb-1 block">
                          운동 직후
                        </span>
                        <p className="text-xs font-bold text-slate-800 mb-1">
                          유청 단백질(가루) + (필요시 크레아틴)
                        </p>
                        <p className="text-[11px] text-slate-600">
                          찢어진 근섬유에 빠르게 단백질을 꽂아줍니다. 운동 전에
                          크레아틴을 깜빡했다면 이때 단백질 쉐이크에 같이 섞어
                          마셔도 흡수율이 아주 좋습니다.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

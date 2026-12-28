import React, { useState, useEffect } from 'react';
import { Waves, Bike, Footprints, Timer, Calculator, AlertCircle } from 'lucide-react';

const TAB_THEMES = {
  swim: {
    selectedBtn: 'bg-blue-50 border-blue-200 text-blue-700',
    manualFocus: 'border-blue-400 ring-1 ring-blue-400',
    resultBox: 'bg-blue-50 border-blue-200',
    resultBadge: 'text-blue-600 bg-blue-100',
    resultText: 'text-blue-700',
  },
  cycle: {
    selectedBtn: 'bg-amber-50 border-amber-200 text-amber-700',
    manualFocus: 'border-amber-400 ring-1 ring-amber-400',
    resultBox: 'bg-amber-50 border-amber-200',
    resultBadge: 'text-amber-600 bg-amber-100',
    resultText: 'text-amber-700',
  },
  run: {
    selectedBtn: 'bg-emerald-50 border-emerald-200 text-emerald-700',
    manualFocus: 'border-emerald-400 ring-1 ring-emerald-400',
    resultBox: 'bg-emerald-50 border-emerald-200',
    resultBadge: 'text-emerald-600 bg-emerald-100',
    resultText: 'text-emerald-700',
  },
} as const;

function formatDurationFromSeconds(totalSeconds: number): string {
  const rounded = Math.max(0, Math.round(totalSeconds));
  const rh = Math.floor(rounded / 3600);
  const rm = Math.floor((rounded % 3600) / 60);
  const rs = rounded % 60;
  return `${rh}시간 ${String(rm).padStart(2, '0')}분 ${String(rs).padStart(2, '0')}초`;
}

function formatPaceFromSeconds(paceSeconds: number, unit: '100m' | '1km'): string {
  const rounded = Math.max(0, Math.round(paceSeconds));
  const rm = Math.floor(rounded / 60);
  const rs = rounded % 60;
  return `${rm}분 ${String(rs).padStart(2, '0')}초 / ${unit}`;
}

export const PaceCalculator = () => {
  const [activeTab, setActiveTab] = useState<'swim' | 'cycle' | 'run'>('swim');

  const [distance, setDistance] = useState<string>('');
  const [manualDistance, setManualDistance] = useState<string>('');
  
  const [hours, setHours] = useState<string>('');
  const [minutes, setMinutes] = useState<string>('');
  const [seconds, setSeconds] = useState<string>('');
  
  const [paceMins, setPaceMins] = useState<string>('');
  const [paceSecs, setPaceSecs] = useState<string>('');
  const [speedVal, setSpeedVal] = useState<string>('');
  
  const [resultPace, setResultPace] = useState<string>('');
  const [resultTime, setResultTime] = useState<string>('');
  const [resultSpeed, setResultSpeed] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const clearResults = () => {
    setResultPace('');
    setResultTime('');
    setResultSpeed('');
    setErrorMessage('');
  };

  useEffect(() => {
    setDistance('');
    setManualDistance('');
    setHours('');
    setMinutes('');
    setSeconds('');
    setPaceMins('');
    setPaceSecs('');
    setSpeedVal('');
    setResultPace('');
    setResultTime('');
    setResultSpeed('');
    setErrorMessage('');
  }, [activeTab]);

  const handleCalculate = () => {
    setErrorMessage('');
    let distNum = distance === 'manual' ? parseFloat(manualDistance) : parseFloat(distance);
    
    // For Run distances like 'half' and 'full'
    if (activeTab === 'run') {
      if (distance === 'half') distNum = 21.0975;
      if (distance === 'full') distNum = 42.195;
    }

    if (!Number.isFinite(distNum) || distNum <= 0) {
      setErrorMessage('0보다 큰 거리를 선택하거나 입력해주세요.');
      return;
    }

    setResultPace('');
    setResultTime('');
    setResultSpeed('');

    const h = parseInt(hours, 10) || 0;
    const m = parseInt(minutes, 10) || 0;
    const s = parseInt(seconds, 10) || 0;
    const totalSecondsTime = h * 3600 + m * 60 + s;

    if (activeTab === 'swim') {
      const pM = parseInt(paceMins, 10) || 0;
      const pS = parseInt(paceSecs, 10) || 0;
      const totalSecondsPace = pM * 60 + pS;
      const distMeters = distNum * 1000;
      
      if (totalSecondsTime > 0) {
        const paceSecsPer100m = totalSecondsTime / (distMeters / 100);
        setResultPace(formatPaceFromSeconds(paceSecsPer100m, '100m'));
      } else if (totalSecondsPace > 0) {
        const calculatedTimeSecs = totalSecondsPace * (distMeters / 100);
        setResultTime(formatDurationFromSeconds(calculatedTimeSecs));
      } else {
        setErrorMessage('목표 시간 또는 페이스를 입력해주세요.');
      }
    } else if (activeTab === 'cycle') {
      const speed = parseFloat(speedVal);
      if (totalSecondsTime > 0) {
        const hoursTime = totalSecondsTime / 3600;
        const calculatedSpeed = distNum / hoursTime;
        setResultSpeed(`${calculatedSpeed.toFixed(2)} km/h`);
      } else if (Number.isFinite(speed) && speed > 0) {
        const hoursTime = distNum / speed;
        const totalSecs = hoursTime * 3600;
        setResultTime(formatDurationFromSeconds(totalSecs));
      } else {
        setErrorMessage('목표 시간 또는 0보다 큰 시속을 입력해주세요.');
      }
    } else if (activeTab === 'run') {
      const pM = parseInt(paceMins, 10) || 0;
      const pS = parseInt(paceSecs, 10) || 0;
      const totalSecondsPace = pM * 60 + pS;
      
      if (totalSecondsTime > 0) {
        const paceSecsPerKm = totalSecondsTime / distNum;
        setResultPace(formatPaceFromSeconds(paceSecsPerKm, '1km'));
        
        const speed = distNum / (totalSecondsTime / 3600);
        setResultSpeed(`${speed.toFixed(2)} km/h`);
      } else if (totalSecondsPace > 0) {
        const calculatedTimeSecs = totalSecondsPace * distNum;
        setResultTime(formatDurationFromSeconds(calculatedTimeSecs));
        
        const speed = distNum / (calculatedTimeSecs / 3600);
        setResultSpeed(`${speed.toFixed(2)} km/h`);
      } else {
        setErrorMessage('목표 시간 또는 페이스를 입력해주세요.');
      }
    }
  };

  const theme = TAB_THEMES[activeTab];

  const format2 = (v: string) => v.replace(/\D/g, '').slice(0, 2);
  const formatMax59 = (v: string) => {
    const digits = v.replace(/\D/g, '').slice(0, 2);
    if (digits !== '' && parseInt(digits, 10) > 59) return '59';
    return digits;
  };

  const selectPresetDistance = (val: string) => {
    setDistance(val);
    clearResults();
  };

  return (
    <section className="space-y-4">
      <h2 className="text-sm font-bold px-1 flex items-center gap-2 text-slate-800">
        <Timer size={16} className="text-indigo-500" />
        종목별 페이스 계산기
      </h2>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden p-4 space-y-6 flex flex-col">
        
        {/* Tabs */}
        <div className="flex bg-slate-50 p-1 rounded-xl">
          <button 
            type="button"
            onClick={() => setActiveTab('swim')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${activeTab === 'swim' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <Waves size={14} /> 수영
          </button>
          <button 
            type="button"
            onClick={() => setActiveTab('cycle')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${activeTab === 'cycle' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <Bike size={14} /> 자전거
          </button>
          <button 
            type="button"
            onClick={() => setActiveTab('run')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${activeTab === 'run' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <Footprints size={14} /> 달리기
          </button>
        </div>

        {/* Inputs */}
        <div className="space-y-4">
          
          {/* Distance */}
          <div className="space-y-2 flex flex-col">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1">거리</label>
            <div className="flex flex-wrap gap-2">
              {activeTab === 'swim' && (
                <>
                  <button type="button" onClick={() => selectPresetDistance('1.5')} className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors ${distance === '1.5' ? theme.selectedBtn : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>1.5km</button>
                  <button type="button" onClick={() => selectPresetDistance('1.9')} className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors ${distance === '1.9' ? theme.selectedBtn : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>1.9km</button>
                  <button type="button" onClick={() => selectPresetDistance('3.8')} className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors ${distance === '3.8' ? theme.selectedBtn : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>3.8km</button>
                </>
              )}
              {activeTab === 'cycle' && (
                <>
                  <button type="button" onClick={() => selectPresetDistance('40')} className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors ${distance === '40' ? theme.selectedBtn : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>40km</button>
                  <button type="button" onClick={() => selectPresetDistance('90')} className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors ${distance === '90' ? theme.selectedBtn : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>90km</button>
                  <button type="button" onClick={() => selectPresetDistance('180')} className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors ${distance === '180' ? theme.selectedBtn : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>180km</button>
                </>
              )}
              {activeTab === 'run' && (
                <>
                  <button type="button" onClick={() => selectPresetDistance('5')} className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors ${distance === '5' ? theme.selectedBtn : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>5km</button>
                  <button type="button" onClick={() => selectPresetDistance('10')} className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors ${distance === '10' ? theme.selectedBtn : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>10km</button>
                  <button type="button" onClick={() => selectPresetDistance('half')} className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors ${distance === 'half' ? theme.selectedBtn : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>하프</button>
                  <button type="button" onClick={() => selectPresetDistance('full')} className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors ${distance === 'full' ? theme.selectedBtn : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>풀코스</button>
                </>
              )}
              <div className={`flex items-center border rounded-lg overflow-hidden ${distance === 'manual' ? theme.manualFocus : 'border-slate-200'}`}>
                <input 
                  type="number"
                  min="0"
                  step="any"
                  inputMode="decimal"
                  placeholder="수동입력"
                  value={manualDistance}
                  onChange={(e) => {
                    setDistance('manual');
                    setManualDistance(e.target.value);
                    clearResults();
                  }}
                  onFocus={() => setDistance('manual')}
                  className="w-20 px-3 py-1.5 text-xs outline-none"
                />
                <span className="px-2 text-xs text-slate-500 bg-slate-50 border-l border-slate-200 py-1.5">km</span>
              </div>
            </div>
          </div>

          <p className="text-[10px] text-slate-400 pl-1">- 목표 시간이나 페이스 중 하나를 입력하세요.</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Target Time */}
            <div className={`p-3 rounded-xl border ${resultTime ? theme.resultBox : 'bg-slate-50 border-slate-100'} space-y-2 flex flex-col`}>
              <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                목표 시간
                {resultTime && <span className={`text-[10px] ${theme.resultBadge} px-1.5 rounded`}>산출됨</span>}
              </label>
              {resultTime ? (
                <div className={`text-sm font-bold ${theme.resultText} py-1 font-mono`}>{resultTime}</div>
              ) : (
                <div className="flex items-center gap-1.5">
                  <div className="flex items-center bg-white border border-slate-200 rounded px-1.5 py-1 flex-1 min-w-0">
                    <input type="text" inputMode="numeric" maxLength={2} value={hours} onChange={e => { setHours(format2(e.target.value)); setErrorMessage(''); }} className="w-full min-w-0 text-center text-sm outline-none font-mono" placeholder="00" />
                    <span className="text-[10px] sm:text-xs text-slate-500 ml-0.5 whitespace-nowrap">시간</span>
                  </div>
                  <div className="flex items-center bg-white border border-slate-200 rounded px-1.5 py-1 flex-1 min-w-0">
                    <input type="text" inputMode="numeric" maxLength={2} value={minutes} onChange={e => { setMinutes(formatMax59(e.target.value)); setErrorMessage(''); }} className="w-full min-w-0 text-center text-sm outline-none font-mono" placeholder="00" />
                    <span className="text-[10px] sm:text-xs text-slate-500 ml-0.5 whitespace-nowrap">분</span>
                  </div>
                  <div className="flex items-center bg-white border border-slate-200 rounded px-1.5 py-1 flex-1 min-w-0">
                    <input type="text" inputMode="numeric" maxLength={2} value={seconds} onChange={e => { setSeconds(formatMax59(e.target.value)); setErrorMessage(''); }} className="w-full min-w-0 text-center text-sm outline-none font-mono" placeholder="00" />
                    <span className="text-[10px] sm:text-xs text-slate-500 ml-0.5 whitespace-nowrap">초</span>
                  </div>
                </div>
              )}
            </div>

            {/* Pace */}
            <div className={`p-3 rounded-xl border ${(resultPace || resultSpeed) ? theme.resultBox : 'bg-slate-50 border-slate-100'} space-y-2 flex flex-col`}>
              <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                {activeTab === 'cycle' ? '시속 (Pace)' : '페이스'}
                {(resultPace || resultSpeed) && <span className={`text-[10px] ${theme.resultBadge} px-1.5 rounded`}>산출됨</span>}
              </label>
              
              {resultPace || resultSpeed ? (
                <div className="space-y-1">
                  {resultPace && <div className={`text-sm font-bold ${theme.resultText} py-0.5 font-mono`}>{resultPace}</div>}
                  {resultSpeed && <div className={`text-sm font-bold ${theme.resultText} py-0.5 font-mono`}>{resultSpeed}</div>}
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {activeTab !== 'cycle' && (
                    <div className="flex items-center gap-1.5">
                      <div className="flex items-center bg-white border border-slate-200 rounded px-1.5 py-1 flex-1 min-w-0">
                        <input type="text" inputMode="numeric" maxLength={2} value={paceMins} onChange={e => { setPaceMins(format2(e.target.value)); setErrorMessage(''); }} className="w-full min-w-0 text-center text-sm outline-none font-mono" placeholder="00" />
                        <span className="text-[10px] sm:text-xs text-slate-500 ml-0.5 whitespace-nowrap">분</span>
                      </div>
                      <div className="flex items-center bg-white border border-slate-200 rounded px-1.5 py-1 flex-1 min-w-0">
                        <input type="text" inputMode="numeric" maxLength={2} value={paceSecs} onChange={e => { setPaceSecs(formatMax59(e.target.value)); setErrorMessage(''); }} className="w-full min-w-0 text-center text-sm outline-none font-mono" placeholder="00" />
                        <span className="text-[10px] sm:text-xs text-slate-500 ml-0.5 whitespace-nowrap">초</span>
                      </div>
                      <span className="text-[10px] sm:text-xs font-bold text-slate-500 whitespace-nowrap shrink-0">/ {activeTab === 'swim' ? '100m' : '1km'}</span>
                    </div>
                  )}

                  {activeTab === 'cycle' && (
                    <div className="flex items-center gap-1.5">
                      <div className="flex items-center bg-white border border-slate-200 rounded px-1.5 py-1 w-1/2 min-w-0">
                        <input type="number" min="0" step="any" inputMode="decimal" value={speedVal} onChange={e => { setSpeedVal(e.target.value); setErrorMessage(''); }} className="w-full min-w-0 text-center text-sm outline-none font-mono" placeholder="0.0" />
                        <span className="text-[10px] sm:text-xs text-slate-500 ml-0.5 whitespace-nowrap">km/h</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 flex items-center gap-2"
            >
              <AlertCircle size={14} className="shrink-0 text-rose-500" />
              <span>{errorMessage}</span>
            </div>
          )}

          <button 
            type="button"
            onClick={handleCalculate}
            className="w-full py-3 rounded-xl bg-slate-800 text-white text-sm font-bold flex items-center justify-center gap-2 hover:bg-slate-900 transition-colors mt-2"
          >
            <Calculator size={16} /> 계산하기
          </button>
          
          {(resultPace || resultTime || resultSpeed) && (
             <button 
                type="button"
                onClick={() => {
                   clearResults();
                   setHours(''); setMinutes(''); setSeconds('');
                   setPaceMins(''); setPaceSecs(''); setSpeedVal('');
                }}
                className="w-full text-xs text-slate-500 text-center hover:text-slate-800 mt-2 font-bold"
             >
                다시 입력하기
             </button>
          )}
        </div>
      </div>
    </section>
  );
};

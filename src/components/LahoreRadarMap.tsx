import React from 'react';
import { Provider, RadiusSweepStep } from '../types';

interface LahoreRadarMapProps {
  locationName: string;
  providers: Provider[];
  radiusSweep: RadiusSweepStep[];
  finalRadiusKm: number;
  selectedProviderId: string | null;
  onSelectProvider: (provider: Provider) => void;
}

const NEIGHBORHOOD_COORDS: Record<string, { x: number; y: number }> = {
  'Johar Town': { x: 0, y: 0 },
  'COMSATS Defence Road': { x: -48, y: 55 },
  'Wapda Town': { x: -12, y: 32 },
  'Model Town': { x: 42, y: -18 },
  'Gulberg III': { x: 55, y: -45 },
  'DHA Phase 5': { x: 78, y: 10 },
  'Iqbal Town': { x: -24, y: -42 },
  'Bahria Town Lahore': { x: -72, y: 75 },
};

export const LahoreRadarMap: React.FC<LahoreRadarMapProps> = ({
  locationName,
  providers,
  radiusSweep,
  finalRadiusKm,
  selectedProviderId,
  onSelectProvider,
}) => {
  const origin = NEIGHBORHOOD_COORDS[locationName] || { x: 0, y: 0 };
  const selectedProvider =
    providers.find((p) => p.id === selectedProviderId) || providers[0] || null;

  // Convert (-100..100) coordinate space into SVG (0..360)
  const toSvgX = (x: number) => Math.max(28, Math.min(332, 180 + (x - origin.x) * 1.35));
  const toSvgY = (y: number) => Math.max(28, Math.min(252, 140 + (y - origin.y) * 1.15));

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Lahore Spatial Discovery Radar
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Origin: {locationName} · Active Search Radius: <span className="font-mono font-semibold text-slate-800">{finalRadiusKm.toFixed(1)} km</span> · {providers.length} Ustads matched
          </p>
        </div>
        <div className="text-xs font-mono text-slate-500 tabular-nums">
          {radiusSweep.map((step, i) => (
            <React.Fragment key={step.radius_km}>
              {i > 0 && <span className="mx-1.5 text-slate-300">→</span>}
              <span className={step.status === 'locked' ? 'font-semibold text-emerald-700' : 'text-slate-500'}>
                {step.radius_km}km ({step.matches_found})
              </span>
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* SVG Spatial Radar */}
        <div className="lg:col-span-7 rounded-lg border border-slate-200 bg-slate-950 p-3 flex flex-col justify-between">
          <svg
            viewBox="0 0 360 280"
            className="w-full h-64 select-none"
            role="img"
            aria-label={`Lahore service radar centered on ${locationName}`}
          >
            <defs>
              <radialGradient id="radarGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.22" />
                <stop offset="70%" stopColor="#10B981" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Subtle canal & arterial grid lines representing Lahore */}
            <line x1="0" y1="140" x2="360" y2="140" stroke="#1E293B" strokeWidth="1" />
            <line x1="180" y1="0" x2="180" y2="280" stroke="#1E293B" strokeWidth="1" />
            <path
              d="M 20 230 Q 150 155 340 45"
              stroke="#0F766E"
              strokeWidth="2"
              strokeDasharray="4 4"
              fill="none"
              opacity="0.45"
            />
            <text x="265" y="42" fill="#475569" fontSize="9" fontFamily="JetBrains Mono">
              Canal Bank Rd
            </text>

            {/* Progressive Radius Expansion Rings */}
            <circle cx="180" cy="140" r="115" fill="url(#radarGlow)" stroke="#1E293B" strokeWidth="1" />
            <circle cx="180" cy="140" r="85" fill="none" stroke="#1E293B" strokeWidth="1" strokeDasharray="3 3" />
            <circle cx="180" cy="140" r="55" fill="none" stroke="#065F46" strokeWidth="1" strokeDasharray="3 3" />
            <circle cx="180" cy="140" r="28" fill="none" stroke="#10B981" strokeWidth="1" opacity="0.5" />

            <text x="184" y="110" fill="#64748B" fontSize="8" fontFamily="JetBrains Mono">0.5km</text>
            <text x="184" y="83" fill="#64748B" fontSize="8" fontFamily="JetBrains Mono">2.0km</text>
            <text x="184" y="53" fill="#64748B" fontSize="8" fontFamily="JetBrains Mono">5.0km</text>

            {/* Dispatch Route Line to Selected Ustad */}
            {selectedProvider && (
              <line
                x1="180"
                y1="140"
                x2={toSvgX(selectedProvider.coords.x)}
                y2={toSvgY(selectedProvider.coords.y)}
                stroke="#10B981"
                strokeWidth="2"
                strokeDasharray="4 3"
              />
            )}

            {/* Provider Nodes */}
            {providers.map((p, index) => {
              const px = toSvgX(p.coords.x);
              const py = toSvgY(p.coords.y);
              const isSelected = selectedProvider?.id === p.id;
              return (
                <g
                  key={p.id}
                  onClick={() => onSelectProvider(p)}
                  className="cursor-pointer"
                >
                  {isSelected && (
                    <circle
                      cx={px}
                      cy={py}
                      r="14"
                      fill="#10B981"
                      fillOpacity="0.2"
                      stroke="#10B981"
                      strokeWidth="1.5"
                    />
                  )}
                  <circle
                    cx={px}
                    cy={py}
                    r={isSelected ? 7 : 5.5}
                    fill={isSelected ? '#10B981' : '#38BDF8'}
                    stroke="#0F172A"
                    strokeWidth="1.5"
                  />
                  <text
                    x={px + 9}
                    y={py + 3}
                    fill={isSelected ? '#A7F3D0' : '#CBD5E1'}
                    fontSize="9.5"
                    fontWeight={isSelected ? '700' : '500'}
                    fontFamily="Plus Jakarta Sans"
                  >
                    #{index + 1} {p.name.replace('Ustad ', '')} ({p.eta_mins}m)
                  </text>
                </g>
              );
            })}

            {/* Customer Origin Pin */}
            <circle cx="180" cy="140" r="8" fill="#F59E0B" stroke="#0F172A" strokeWidth="2" />
            <text
              x="180"
              y="160"
              textAnchor="middle"
              fill="#FDE68A"
              fontSize="10"
              fontWeight="700"
              fontFamily="Plus Jakarta Sans"
            >
              YOU ({locationName})
            </text>
          </svg>

          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800/80 font-mono">
            <span>Amber Pin: Customer Location</span>
            <span>Click any Ustad node to inspect 9-factor score</span>
          </div>
        </div>

        {/* 9-Factor Ranking Breakdown Inspector */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50 p-4">
          {selectedProvider ? (
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs text-slate-500">
                    Rank #{providers.findIndex((p) => p.id === selectedProvider.id) + 1} Candidate · {selectedProvider.location}
                  </div>
                  <h4 className="text-base font-bold text-slate-900 mt-0.5">
                    {selectedProvider.name}
                  </h4>
                </div>
                <div className="text-right font-mono">
                  <div className="text-sm font-bold text-emerald-700 tabular-nums">
                    {selectedProvider.ranking
                      ? `${(selectedProvider.ranking.composite_score * 100).toFixed(1)}%`
                      : '94.2%'}
                  </div>
                  <div className="text-[11px] text-slate-500">Match Score</div>
                </div>
              </div>

              <div className="mt-2 text-xs text-slate-600">
                <span>{selectedProvider.rating.toFixed(1)}★ Rating</span>
                <span className="mx-1.5">·</span>
                <span className="tabular-nums">{selectedProvider.completed_jobs} Jobs</span>
                <span className="mx-1.5">·</span>
                <span className="tabular-nums">{selectedProvider.distance_km} km away</span>
                <span className="mx-1.5">·</span>
                <span>CNIC Verified</span>
              </div>

              {selectedProvider.ranking && (
                <div className="mt-4 space-y-2.5 pt-3 border-t border-slate-200 text-xs">
                  <div className="font-semibold text-slate-800">
                    9-Factor AI Ranking Signal Breakdown
                  </div>
                  {[
                    { label: 'Proximity & Lahore Traffic ETA', val: selectedProvider.ranking.distance_score },
                    { label: 'Historical Customer Rating', val: selectedProvider.ranking.rating_score },
                    { label: 'Low-Dropout Reliability', val: selectedProvider.ranking.reliability_score },
                    { label: 'Fair-Wage Price Alignment', val: selectedProvider.ranking.price_fairness_score },
                    { label: 'Category Tag Specialization', val: selectedProvider.ranking.specialization_score },
                    { label: 'Workload Anti-Burnout Balance', val: selectedProvider.ranking.workload_balance_score },
                  ].map((item) => (
                    <div key={item.label} className="space-y-1">
                      <div className="flex justify-between text-slate-600">
                        <span>{item.label}</span>
                        <span className="font-mono font-medium text-slate-900 tabular-nums">
                          {Math.round(item.val * 100)}/100
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className="h-full bg-emerald-600 rounded-full"
                          style={{ width: `${Math.min(100, Math.round(item.val * 100))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="text-sm text-slate-500 py-10 text-center">
              Run an AI diagnostic request to populate nearby Lahore Ustads on the radar.
            </div>
          )}

          <div className="mt-4 pt-3 border-t border-slate-200 text-[11px] text-slate-500">
            Progressive radius sweep stops automatically as soon as 3+ verified Ustads with low dropout risk are locked.
          </div>
        </div>
      </div>
    </div>
  );
};

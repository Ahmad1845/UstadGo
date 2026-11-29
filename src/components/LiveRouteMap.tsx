import React from 'react';
import { ArrowRight, Bike, CheckCircle2, ShieldCheck } from 'lucide-react';
import { DISPATCH_STAGES } from '../data/presets';
import { UstadProfile } from '../types';

interface LiveRouteMapProps {
  ustad: UstadProfile;
  sector: string;
  stageIndex: number;
  arrivalPin: string;
  onAdvanceStage: () => void;
}

const STAGE_COORDS: Array<{ x: number; y: number }> = [
  { x: 64, y: 154 },
  { x: 205, y: 112 },
  { x: 342, y: 84 },
  { x: 432, y: 66 },
];

export const LiveRouteMap: React.FC<LiveRouteMapProps> = ({
  ustad,
  sector,
  stageIndex,
  arrivalPin,
  onAdvanceStage,
}) => {
  const safeIdx = Math.min(Math.max(stageIndex, 0), DISPATCH_STAGES.length - 1);
  const currentStage = DISPATCH_STAGES[safeIdx];
  const bikeCoord = STAGE_COORDS[safeIdx];
  const isArrived = safeIdx === DISPATCH_STAGES.length - 1;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
      <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Live Dispatch · {sector} · Plate {ustad.bikePlate}
          </p>
          <h2 className="mt-1 text-lg font-bold text-slate-900">
            {currentStage.label}
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">{currentStage.subtitle}</p>
        </div>

        <div className="flex items-center gap-6 shrink-0">
          <div>
            <p className="text-xs text-slate-500">ETA</p>
            <p className="text-lg font-bold font-mono tabular-nums text-slate-900">
              {isArrived ? 'Arrived' : `${currentStage.etaMin} min`}
            </p>
          </div>
          <div className="h-8 w-px bg-slate-200" aria-hidden="true" />
          <div>
            <p className="text-xs text-slate-500">Distance</p>
            <p className="text-lg font-bold font-mono tabular-nums text-slate-900">
              {currentStage.distanceKm.toFixed(1)} km
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Sector Schematic Map */}
      <div className="relative bg-slate-50 px-4 py-5 sm:px-6">
        <svg
          viewBox="0 0 500 210"
          role="img"
          aria-label={`Live route map showing ${ustad.name} traveling from ${ustad.sectorBase} to your home in ${sector}`}
          className="w-full h-48 sm:h-56 select-none"
        >
          {/* Neighborhood street grid */}
          <g stroke="#E2E8F0" strokeWidth="1.5">
            <line x1="0" y1="45" x2="500" y2="45" />
            <line x1="0" y1="105" x2="500" y2="105" />
            <line x1="0" y1="165" x2="500" y2="165" />
            <line x1="95" y1="0" x2="95" y2="210" />
            <line x1="215" y1="0" x2="215" y2="210" />
            <line x1="335" y1="0" x2="335" y2="210" />
            <line x1="435" y1="0" x2="435" y2="210" />
          </g>

          {/* Subtle green park & commercial block shapes */}
          <rect x="115" y="120" width="80" height="34" rx="6" fill="#ECFDF5" stroke="#D1FAE5" />
          <rect x="240" y="18" width="76" height="22" rx="5" fill="#F1F5F9" stroke="#E2E8F0" />
          <text x="155" y="141" textAnchor="middle" fill="#047857" fontSize="9.5" fontWeight="600">
            Sector Park
          </text>
          <text x="278" y="33" textAnchor="middle" fill="#64748B" fontSize="9" fontWeight="500">
            Main Boulevard
          </text>

          {/* Planned full route dashed line */}
          <path
            d="M 64 154 C 120 144, 155 124, 205 112 C 260 98, 295 92, 342 84 C 378 78, 405 70, 432 66"
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="8 8"
          />

          {/* Active completed route segment */}
          <path
            d="M 64 154 C 120 144, 155 124, 205 112 C 260 98, 295 92, 342 84 C 378 78, 405 70, 432 66"
            fill="none"
            stroke="#059669"
            strokeWidth="5"
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray="100"
            strokeDashoffset={100 - currentStage.progressPct}
            style={{ transition: 'stroke-dashoffset 450ms cubic-bezier(0.16, 1, 0.3, 1)' }}
          />

          {/* Origin Pin: Sector Markaz */}
          <g transform="translate(64, 154)">
            <circle r="11" fill="#0F172A" />
            <circle r="4" fill="#FFFFFF" />
            <text y="26" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="600">
              {ustad.sectorBase.length > 20 ? 'Sector Markaz' : ustad.sectorBase}
            </text>
          </g>

          {/* Destination Pin: Your Home */}
          <g transform="translate(432, 66)">
            <circle r="14" fill="#059669" />
            <circle r="5.5" fill="#FFFFFF" />
            <text y="-20" textAnchor="middle" fill="#0F172A" fontSize="10.5" fontWeight="700">
              Your Home
            </text>
          </g>

          {/* Ustad Motorbike Live Marker */}
          <g
            style={{
              transform: `translate(${bikeCoord.x}px, ${bikeCoord.y}px)`,
              transition: 'transform 500ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <circle r="19" fill="#1D4ED8" opacity="0.16" />
            <circle r="13" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2.5" />
            <circle r="3.5" fill="#FFFFFF" />
          </g>
        </svg>

        {/* Stage progress strip */}
        <div className="mt-3 grid grid-cols-4 gap-2">
          {DISPATCH_STAGES.map((stage) => {
            const done = stage.index <= safeIdx;
            return (
              <div key={stage.index} className="space-y-1.5">
                <div
                  className={`h-1.5 rounded-full transition-colors ${
                    done ? 'bg-emerald-600' : 'bg-slate-200'
                  }`}
                />
                <p
                  className={`text-[11px] leading-tight truncate ${
                    stage.index === safeIdx
                      ? 'font-semibold text-slate-900'
                      : done
                      ? 'text-slate-600'
                      : 'text-slate-400'
                  }`}
                >
                  {stage.index === 0
                    ? 'Markaz'
                    : stage.index === 1
                    ? 'Main Blvd'
                    : stage.index === 2
                    ? 'Your Street'
                    : 'At Gate'}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Action & Safety Arrival PIN Strip */}
      <div className="p-5 sm:p-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Safety Arrival PIN</p>
            <div className="flex items-center gap-2.5">
              <span className="text-lg font-bold font-mono tracking-[0.2em] text-slate-900">
                {arrivalPin}
              </span>
              <span className="text-xs text-slate-500">Share only at your doorstep</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onAdvanceStage}
          disabled={isArrived}
          className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
            isArrived
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 cursor-default'
              : 'bg-slate-900 text-white hover:bg-slate-800 cursor-pointer'
          }`}
        >
          {isArrived ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Ustad Arrived at Gate
            </>
          ) : (
            <>
              <Bike className="w-4 h-4" />
              Advance Live Stage
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </section>
  );
};

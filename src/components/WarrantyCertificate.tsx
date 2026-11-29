import React from 'react';
import { Award, CheckCircle2, Printer, ShieldCheck } from 'lucide-react';
import { DiagnosisResult, UstadProfile } from '../types';

interface WarrantyCertificateProps {
  certificateId: string;
  ustad: UstadProfile;
  diagnosis: DiagnosisResult;
  amountPaidPkr: number;
  sector: string;
  onStartNewBooking: () => void;
}

export const WarrantyCertificate: React.FC<WarrantyCertificateProps> = ({
  certificateId,
  ustad,
  diagnosis,
  amountPaidPkr,
  sector,
  onStartNewBooking,
}) => {
  const issueDate = new Date();
  const validUntil = new Date(issueDate.getTime() + 30 * 24 * 60 * 60 * 1000);
  const fmt = (d: Date) =>
    d.toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <section className="rounded-2xl border border-emerald-200 bg-white overflow-hidden">
      <div className="bg-slate-900 text-white p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center shrink-0">
            <Award className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <p className="text-xs font-mono text-emerald-400">
              Certificate #{certificateId}
            </p>
            <h3 className="mt-1 text-xl font-bold text-white">
              30-Day Digital Service Warranty
            </h3>
            <p className="mt-0.5 text-sm text-slate-300">
              Escrow released to {ustad.name} · Protected by UstadGo Lahore
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-slate-700 bg-slate-800 text-xs font-semibold text-white hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          Print Certificate
        </button>
      </div>

      <div className="p-6 sm:p-7 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div>
            <p className="text-xs text-slate-500">Covered Repair</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">{diagnosis.issueTitle}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Verified Technician</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">{ustad.name}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Escrow Settled</p>
            <p className="mt-1 text-sm font-bold font-mono tabular-nums text-emerald-700">
              Rs. {amountPaidPkr.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Valid Through</p>
            <p className="mt-1 text-sm font-semibold font-mono tabular-nums text-slate-900">
              {fmt(validUntil)}
            </p>
          </div>
        </div>

        <div className="pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-2.5 text-xs text-slate-600 max-w-xl">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              If the same fault recurs in {sector} before {fmt(validUntil)}, UstadGo dispatches a free re-inspection within 24 hours at zero labor cost. Issued {fmt(issueDate)}.
            </span>
          </div>

          <button
            type="button"
            onClick={onStartNewBooking}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            Book Another Service
          </button>
        </div>
      </div>
    </section>
  );
};

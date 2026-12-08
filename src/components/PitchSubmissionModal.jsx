import React, { useState } from 'react';
import { X, Send, Flame, Radio, Globe, Tv, Smartphone, AlertCircle } from 'lucide-react';
import { BEATS, PLATFORMS } from '../utils/workflow';
import { REPORTERS } from '../data/newsroomData';

export default function PitchSubmissionModal({
  isOpen,
  onClose,
  nextMasterId,
  onSubmitPitch,
  defaultReporter = 'Aarav Sharma',
}) {
  const [headline, setHeadline] = useState('');
  const [angle, setAngle] = useState('');
  const [beat, setBeat] = useState('Politics');
  const [priority, setPriority] = useState('Regular');
  const [reporter, setReporter] = useState(defaultReporter);
  const [targetPlatforms, setTargetPlatforms] = useState(['WEB', 'TV']);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const togglePlatform = (code) => {
    setTargetPlatforms((prev) =>
      prev.includes(code) ? prev.filter((item) => item !== code) : [...prev, code]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!headline.trim() || headline.trim().length < 10) {
      setError('Enter a clear newsroom headline (at least 10 characters).');
      return;
    }
    if (!angle.trim() || angle.trim().length < 15) {
      setError('Enter an editorial angle / summary with key sources.');
      return;
    }
    if (targetPlatforms.length === 0) {
      setError('Select at least one target platform (Web, TV, or Social).');
      return;
    }

    const reporterMeta = REPORTERS.find((r) => r.name === reporter) || REPORTERS[0];
    onSubmitPitch({
      headline: headline.trim(),
      angle: angle.trim(),
      beat,
      priority,
      reporter: reporterMeta.name,
      bureau: reporterMeta.bureau,
      targetPlatforms,
    });

    setHeadline('');
    setAngle('');
    setBeat('Politics');
    setPriority('Regular');
    setTargetPlatforms(['WEB', 'TV']);
    setError('');
    onClose();
  };

  const platformIcon = {
    WEB: Globe,
    TV: Tv,
    SOC: Smartphone,
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-[#121212] px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center rounded bg-[#E31E24] px-2.5 py-1 font-mono text-xs font-bold tracking-wider">
              {nextMasterId}
            </span>
            <div>
              <h2 className="text-base font-bold">Submit Story Pitch to Editorial Desk</h2>
              <p className="text-xs text-slate-400">
                Starts at Red light (Pending Editorial Approval) · Auto-generates Sub-IDs on approval
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            aria-label="Close pitch form"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Headline */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Working Headline *
              </label>
              <span className="font-mono text-[11px] text-slate-400">{headline.length} chars</span>
            </div>
            <input
              type="text"
              value={headline}
              onChange={(e) => {
                setHeadline(e.target.value);
                setError('');
              }}
              placeholder="e.g., Cabinet Clears National Quantum Mission Phase-II Funding Across 4 IIT Hubs"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-medium text-[#121212] placeholder:text-slate-400 focus:border-[#E31E24] focus:outline-none focus:ring-2 focus:ring-[#E31E24]/15"
            />
          </div>

          {/* Angle / Summary */}
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">
              Editorial Angle &amp; Source Summary *
            </label>
            <textarea
              rows={3}
              value={angle}
              onChange={(e) => {
                setAngle(e.target.value);
                setError('');
              }}
              placeholder="Outline the scoop, key sources, visual assets available, and newsroom exclusivity..."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#121212] placeholder:text-slate-400 focus:border-[#E31E24] focus:outline-none focus:ring-2 focus:ring-[#E31E24]/15"
            />
          </div>

          {/* Beat, Priority, Reporter */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">
                Beat
              </label>
              <select
                value={beat}
                onChange={(e) => setBeat(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-[#121212] focus:border-[#E31E24] focus:outline-none"
              >
                {BEATS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">
                Filing Reporter
              </label>
              <select
                value={reporter}
                onChange={(e) => setReporter(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-[#121212] focus:border-[#E31E24] focus:outline-none"
              >
                {REPORTERS.map((r) => (
                  <option key={r.id} value={r.name}>
                    {r.name} ({r.bureau})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">
                Priority
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPriority('Regular')}
                  className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold transition ${
                    priority === 'Regular'
                      ? 'border-[#121212] bg-[#121212] text-white'
                      : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Radio className="h-3.5 w-3.5" />
                  Regular
                </button>
                <button
                  type="button"
                  onClick={() => setPriority('Breaking')}
                  className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold transition ${
                    priority === 'Breaking'
                      ? 'border-[#E31E24] bg-[#E31E24] text-white'
                      : 'border-slate-300 bg-white text-slate-600 hover:bg-red-50'
                  }`}
                >
                  <Flame className="h-3.5 w-3.5" />
                  Breaking
                </button>
              </div>
            </div>
          </div>

          {/* Target Platforms */}
          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-700">
              Target Distribution Desks (Linked Sub-IDs)
            </label>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {Object.values(PLATFORMS).map((plat) => {
                const Icon = platformIcon[plat.code];
                const selected = targetPlatforms.includes(plat.code);
                return (
                  <button
                    key={plat.code}
                    type="button"
                    onClick={() => {
                      togglePlatform(plat.code);
                      setError('');
                    }}
                    className={`flex flex-col items-start rounded-lg border p-3 text-left transition ${
                      selected
                        ? 'border-[#E31E24] bg-red-50/70 ring-1 ring-[#E31E24]/30'
                        : 'border-slate-200 bg-[#F5F6F8] hover:border-slate-300'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#121212]">
                        <Icon className={`h-4 w-4 ${selected ? 'text-[#E31E24]' : 'text-slate-500'}`} />
                        {plat.teamName}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                          selected ? 'bg-[#E31E24] text-white' : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        -{plat.code}
                      </span>
                    </div>
                    <span className="mt-1 font-mono text-[11px] text-slate-500">
                      {selected ? `${nextMasterId}-${plat.code}` : 'Not selected'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-slate-200 pt-4">
            <span className="text-xs text-slate-500">
              Master ID <strong className="font-mono text-[#121212]">{nextMasterId}</strong> will enter
              Editorial Gatekeeping.
            </span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-[#E31E24] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#B9161B]"
              >
                <Send className="h-3.5 w-3.5" />
                Submit Pitch
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

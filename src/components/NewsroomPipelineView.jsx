import React, { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  MessageSquare,
  FolderLock,
  Flame,
  FolderCheck,
  RotateCcw,
  Radio,
  ArrowUpRight,
} from 'lucide-react';
import { BEATS, getTrafficLight, formatTimeAgo } from '../utils/workflow';
import { TrafficLightBadge, PriorityBadge, DeskProgressPills } from './StatusBadge';

export default function NewsroomPipelineView({
  stories,
  activeRole,
  onOpenPitchModal,
  onOpenStory,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [lightFilter, setLightFilter] = useState('ALL');
  const [beatFilter, setBeatFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [onlyMyStories, setOnlyMyStories] = useState(false);

  const counts = useMemo(() => {
    let red = 0;
    let yellow = 0;
    let green = 0;
    let breaking = 0;
    stories.forEach((s) => {
      const t = getTrafficLight(s).light;
      if (t === 'red') red += 1;
      if (t === 'yellow') yellow += 1;
      if (t === 'green') green += 1;
      if (s.priority === 'Breaking') breaking += 1;
    });
    return { total: stories.length, red, yellow, green, breaking };
  }, [stories]);

  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stories.filter((s) => {
      const light = getTrafficLight(s).light;
      if (lightFilter !== 'ALL' && light !== lightFilter) return false;
      if (beatFilter !== 'ALL' && s.beat !== beatFilter) return false;
      if (priorityFilter !== 'ALL' && s.priority !== priorityFilter) return false;
      if (onlyMyStories && s.reporter !== 'Aarav Sharma') return false;
      if (q) {
        const hay = `${s.masterId} ${s.headline} ${s.angle} ${s.reporter} ${s.beat} ${s.subIds
          .map((x) => x.subId)
          .join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [stories, searchQuery, lightFilter, beatFilter, priorityFilter, onlyMyStories]);

  return (
    <div className="space-y-5">
      {/* Granular Traffic Light Summary Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <button
          type="button"
          onClick={() => setLightFilter('ALL')}
          className={`rounded-xl border p-4 text-left transition ${
            lightFilter === 'ALL'
              ? 'border-[#121212] bg-[#121212] text-white shadow-sm'
              : 'border-slate-200 bg-white text-[#121212] hover:border-slate-300'
          }`}
        >
          <div className="text-[11px] font-bold uppercase tracking-wider opacity-70">
            All Master Pitches
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold tabular-nums">{counts.total}</div>
        </button>

        <button
          type="button"
          onClick={() => setLightFilter(lightFilter === 'red' ? 'ALL' : 'red')}
          className={`rounded-xl border p-4 text-left transition ${
            lightFilter === 'red'
              ? 'border-red-500 bg-red-50 ring-2 ring-red-500/20'
              : 'border-slate-200 bg-white hover:border-red-300'
          }`}
        >
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-red-700">
            <span className="h-2.5 w-2.5 rounded-full bg-red-600" />
            Red · Gatekeeping
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-[#121212] tabular-nums">
            {counts.red}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setLightFilter(lightFilter === 'yellow' ? 'ALL' : 'yellow')}
          className={`rounded-xl border p-4 text-left transition ${
            lightFilter === 'yellow'
              ? 'border-amber-500 bg-amber-50 ring-2 ring-amber-500/20'
              : 'border-slate-200 bg-white hover:border-amber-300'
          }`}
        >
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-amber-800">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
            Yellow · Production
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-[#121212] tabular-nums">
            {counts.yellow}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setLightFilter(lightFilter === 'green' ? 'ALL' : 'green')}
          className={`rounded-xl border p-4 text-left transition ${
            lightFilter === 'green'
              ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/20'
              : 'border-slate-200 bg-white hover:border-emerald-300'
          }`}
        >
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
            Green · Live Links
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-[#121212] tabular-nums">
            {counts.green}
          </div>
        </button>

        <div className="col-span-2 flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 lg:col-span-1">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#E31E24]">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              Breaking
            </div>
            <div className="mt-1 font-mono text-2xl font-extrabold text-[#121212] tabular-nums">
              {counts.breaking}
            </div>
          </div>
          {activeRole === 'reporter' && (
            <button
              type="button"
              onClick={onOpenPitchModal}
              className="inline-flex items-center gap-1 rounded-lg bg-[#E31E24] px-3 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#B9161B]"
            >
              <Plus className="h-3.5 w-3.5" />
              Pitch
            </button>
          )}
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Master ID (NDTV-1035), Sub-ID, headline, reporter, or beat..."
            className="w-full rounded-lg border border-slate-300 bg-[#F5F6F8] py-2 pl-9 pr-3 text-xs text-[#121212] placeholder:text-slate-400 focus:border-[#E31E24] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={beatFilter}
            onChange={(e) => setBeatFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#121212] focus:border-[#E31E24] focus:outline-none"
          >
            <option value="ALL">All Beats</option>
            {BEATS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#121212] focus:border-[#E31E24] focus:outline-none"
          >
            <option value="ALL">All Priorities</option>
            <option value="Breaking">Breaking Only</option>
            <option value="Regular">Regular Only</option>
          </select>

          {activeRole === 'reporter' && (
            <button
              type="button"
              onClick={() => setOnlyMyStories((v) => !v)}
              className={`rounded-lg border px-3 py-2 text-xs font-bold transition ${
                onlyMyStories
                  ? 'border-[#E31E24] bg-red-50 text-[#E31E24]'
                  : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              My Pitches (Aarav)
            </button>
          )}
        </div>
      </div>

      {/* Master Stories Feed */}
      <div className="space-y-3">
        {filteredStories.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-sm font-bold text-[#121212]">No newsroom stories match these filters</p>
            <p className="mt-1 text-xs text-slate-500">
              Try resetting your traffic light or beat filter, or submit a new pitch.
            </p>
          </div>
        ) : (
          filteredStories.map((story) => {
            const traffic = getTrafficLight(story);
            const totalMsgs =
              (story.deskChat?.WEB?.length || 0) +
              (story.deskChat?.TV?.length || 0) +
              (story.deskChat?.SOC?.length || 0);

            return (
              <div
                key={story.masterId}
                className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300"
              >
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                  {/* Left: Story Body */}
                  <div className="min-w-0 flex-1 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenStory(story.masterId, 'chat')}
                        className="inline-flex items-center gap-1 rounded bg-[#121212] px-2.5 py-0.5 font-mono text-xs font-bold text-white transition hover:bg-[#E31E24]"
                      >
                        {story.masterId}
                        <ArrowUpRight className="h-3 w-3" />
                      </button>

                      <TrafficLightBadge story={story} compact />
                      <PriorityBadge priority={story.priority} />

                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        {story.beat}
                      </span>

                      <span className="text-xs text-slate-400">
                        {formatTimeAgo(story.createdAt)}
                      </span>

                      {story.breakingUpdates?.length > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-bold text-[#E31E24]">
                          <Flame className="h-3 w-3" />
                          {story.breakingUpdates.length} Live Update
                          {story.breakingUpdates.length > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>

                    <h3
                      onClick={() => onOpenStory(story.masterId, 'chat')}
                      className="cursor-pointer text-base font-bold leading-snug text-[#121212] group-hover:text-[#E31E24]"
                    >
                      {story.headline}
                    </h3>

                    <p className="text-xs leading-relaxed text-slate-600">{story.angle}</p>

                    {/* Mandatory revision warning */}
                    {story.editorialStatus === 'revision_requested' && story.editorialNote && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950">
                        <span>
                          <strong>Revision Note:</strong> {story.editorialNote}
                        </span>
                        <button
                          type="button"
                          onClick={() => onOpenStory(story.masterId, 'chat')}
                          className="inline-flex items-center gap-1 rounded bg-amber-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-amber-700"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Edit &amp; Resubmit
                        </button>
                      </div>
                    )}

                    {/* Latest Breaking Update Preview on Green Story */}
                    {traffic.light === 'green' && story.breakingUpdates?.length > 0 && (
                      <div className="rounded-lg border border-red-100 bg-red-50/50 px-3 py-2 text-xs">
                        <span className="font-mono text-[10px] font-bold text-[#E31E24]">
                          LATEST FLASH ({story.breakingUpdates[0].timestamp}):{' '}
                        </span>
                        <span className="font-medium text-[#121212]">
                          {story.breakingUpdates[0].text}
                        </span>
                      </div>
                    )}

                    {/* Sub-IDs & Reporter Metadata */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <DeskProgressPills subIds={story.subIds} />

                      <div className="flex items-center gap-3 text-xs text-slate-500">
                        <span>
                          <strong className="text-[#121212]">{story.reporter}</strong> · {story.bureau}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold ${
                            story.assetsFiled
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          <FolderCheck className="h-3 w-3" />
                          {story.assetsFiled ? 'Assets Filed' : 'Vault Pending'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Quick Action Rail */}
                  <div className="flex shrink-0 flex-wrap items-center gap-2 lg:flex-col lg:items-end">
                    <button
                      type="button"
                      onClick={() => onOpenStory(story.masterId, 'chat')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-[#121212] hover:border-[#121212]"
                    >
                      <MessageSquare className="h-3.5 w-3.5 text-[#E31E24]" />
                      Desk Chat ({totalMsgs})
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenStory(story.masterId, 'vault')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-[#F5F6F8] px-3 py-1.5 text-xs font-bold text-[#121212] hover:border-[#121212]"
                    >
                      <FolderLock className="h-3.5 w-3.5 text-slate-600" />
                      Vault ({story.vaultFiles?.length || 0})
                    </button>

                    {traffic.light === 'green' && (
                      <button
                        type="button"
                        onClick={() => onOpenStory(story.masterId, 'subids')}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#E31E24] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#B9161B]"
                      >
                        <Flame className="h-3.5 w-3.5" />
                        Breaking Update
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

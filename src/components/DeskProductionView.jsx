import React, { useState } from 'react';
import {
  Globe,
  Tv,
  Smartphone,
  Link2,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  FolderCheck,
  Sparkles,
} from 'lucide-react';
import {
  PLATFORMS,
  DESK_STATUS_ORDER,
  validateDeskUrl,
  formatCompactNumber,
  formatDurationMMSS,
} from '../utils/workflow';
import { TrafficLightBadge, PriorityBadge } from './StatusBadge';

export default function DeskProductionView({
  stories,
  onUpdateSubStatus,
  onDropSubLink,
  onOpenStory,
}) {
  const [deskFilter, setDeskFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [urlDrafts, setUrlDrafts] = useState({});
  const [urlErrors, setUrlErrors] = useState({});

  const approvedStories = stories.filter((s) => s.editorialStatus === 'approved');

  // Flatten all Sub-IDs with parent story context
  const allSubItems = approvedStories.flatMap((story) =>
    story.subIds.map((sub) => ({
      story,
      sub,
    }))
  );

  const filteredItems = allSubItems.filter(({ sub }) => {
    if (deskFilter !== 'ALL' && sub.platform !== deskFilter) return false;
    if (statusFilter === 'ACTIVE' && sub.status === 'Published') return false;
    if (statusFilter === 'PUBLISHED' && sub.status !== 'Published') return false;
    return true;
  });

  const platformIcon = {
    WEB: Globe,
    TV: Tv,
    SOC: Smartphone,
  };

  const sampleUrlFor = (sub) => {
    const slug = sub.subId.toLowerCase();
    if (sub.platform === 'WEB') return `https://www.ndtv.com/india-news/${slug}-live-report`;
    if (sub.platform === 'TV') return `https://www.youtube.com/watch?v=${slug.replace(/-/g, '')}`;
    return `https://www.instagram.com/reel/${slug}/`;
  };

  const handleDrop = (masterId, sub) => {
    const draft = urlDrafts[sub.subId] ?? sub.publishedUrl ?? '';
    const err = validateDeskUrl(sub.platform, draft);
    if (err) {
      setUrlErrors((prev) => ({ ...prev, [sub.subId]: err }));
      return;
    }
    setUrlErrors((prev) => ({ ...prev, [sub.subId]: '' }));
    onDropSubLink(masterId, sub.subId, draft.trim());
  };

  return (
    <div className="space-y-6">
      {/* Desk Filter Header */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:flex-row lg:items-center">
        <div>
          <h2 className="text-lg font-bold text-[#121212]">
            Desk Production &amp; Link Drop Engine
          </h2>
          <p className="text-xs text-slate-500">
            Track linked Sub-IDs (-WEB, -TV, -SOC), verify Reporter Vault readiness, and drop published URLs to turn stories Green.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'ALL', label: 'All Desks' },
            { id: 'WEB', label: 'Web (-WEB)' },
            { id: 'TV', label: 'TV / YT (-TV)' },
            { id: 'SOC', label: 'Social (-SOC)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setDeskFilter(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                deskFilter === tab.id
                  ? 'bg-[#121212] text-white'
                  : 'bg-[#F5F6F8] text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#121212] focus:border-[#E31E24] focus:outline-none"
          >
            <option value="ALL">All Stages ({allSubItems.length})</option>
            <option value="ACTIVE">In Production</option>
            <option value="PUBLISHED">Published Only</option>
          </select>
        </div>
      </div>

      {/* Desk Spec Banner when filtered */}
      {deskFilter !== 'ALL' && (
        <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#121212] px-4 py-3 text-xs text-white">
          <div>
            <span className="font-bold text-[#E31E24]">{PLATFORMS[deskFilter].teamName} Spec: </span>
            <span className="text-slate-300">{PLATFORMS[deskFilter].formatSpec}</span>
          </div>
          <span className="font-mono text-[11px] text-slate-400">
            {PLATFORMS[deskFilter].deskName}
          </span>
        </div>
      )}

      {/* Sub-ID Production Cards */}
      <div className="grid grid-cols-1 gap-4">
        {filteredItems.map(({ story, sub }) => {
          const PlatIcon = platformIcon[sub.platform];
          const platMeta = PLATFORMS[sub.platform];
          const currentDraft = urlDrafts[sub.subId] ?? sub.publishedUrl ?? '';
          const errMsg = urlErrors[sub.subId];

          return (
            <div
              key={sub.subId}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300"
            >
              <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-start">
                {/* Left: Sub-ID & Master Story Context */}
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded bg-[#E31E24] px-2.5 py-0.5 font-mono text-xs font-bold text-white">
                      <PlatIcon className="h-3.5 w-3.5" />
                      {sub.subId}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenStory(story.masterId, 'chat', sub.platform)}
                      className="rounded border border-slate-300 bg-[#F5F6F8] px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700 hover:border-[#121212]"
                    >
                      Master: {story.masterId}
                    </button>
                    <TrafficLightBadge story={story} compact />
                    <PriorityBadge priority={story.priority} />
                    <span
                      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold ${
                        story.assetsFiled
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      <FolderCheck className="h-3 w-3" />
                      {story.assetsFiled ? 'Reporter Assets Filed' : 'Awaiting Vault Assets'}
                    </span>
                  </div>

                  <h3
                    onClick={() => onOpenStory(story.masterId)}
                    className="cursor-pointer text-sm font-bold text-[#121212] hover:text-[#E31E24]"
                  >
                    {story.headline}
                  </h3>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span>
                      Assigned Desk Editor: <strong className="text-[#121212]">{sub.assignedEditor}</strong>
                    </span>
                    <span>Reporter: {story.reporter}</span>
                    <span className="font-mono text-[11px] text-slate-400">{platMeta.formatSpec}</span>
                  </div>
                </div>

                {/* Right: Stage Stepper & Link Drop */}
                <div className="w-full space-y-3 xl:w-[460px] xl:shrink-0">
                  {/* Stage Pills */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1">
                      {DESK_STATUS_ORDER.map((stage) => (
                        <button
                          key={stage}
                          type="button"
                          onClick={() => onUpdateSubStatus(story.masterId, sub.subId, stage)}
                          className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition ${
                            sub.status === stage
                              ? stage === 'Published'
                                ? 'bg-emerald-600 text-white'
                                : 'bg-[#121212] text-white'
                              : 'bg-[#F5F6F8] text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {stage}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenStory(story.masterId, 'chat', sub.platform)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#E31E24] hover:underline"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      {platMeta.teamName} Chat
                    </button>
                  </div>

                  {/* Link Drop Input */}
                  <div className="rounded-lg border border-slate-200 bg-[#F5F6F8] p-2.5">
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                        <Link2 className="h-3.5 w-3.5 text-[#E31E24]" />
                        {platMeta.linkLabel}
                      </label>
                      {!sub.publishedUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setUrlDrafts((prev) => ({ ...prev, [sub.subId]: sampleUrlFor(sub) }));
                            setUrlErrors((prev) => ({ ...prev, [sub.subId]: '' }));
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-[#E31E24]"
                        >
                          <Sparkles className="h-3 w-3" />
                          Fill Sample URL
                        </button>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={currentDraft}
                        onChange={(e) => {
                          setUrlDrafts((prev) => ({ ...prev, [sub.subId]: e.target.value }));
                          setUrlErrors((prev) => ({ ...prev, [sub.subId]: '' }));
                        }}
                        placeholder={platMeta.linkPlaceholder}
                        className="min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-[#121212] focus:border-[#E31E24] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleDrop(story.masterId, sub)}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#E31E24] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#B9161B]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {sub.publishedUrl ? 'Update Link' : 'Drop Link'}
                      </button>
                    </div>
                    {errMsg && (
                      <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-red-600">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        {errMsg}
                      </p>
                    )}
                    {sub.publishedUrl && (
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2 text-[11px]">
                        <a
                          href={sub.publishedUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex max-w-[270px] items-center gap-1 truncate font-mono font-semibold text-emerald-700 hover:underline"
                        >
                          <ExternalLink className="h-3 w-3 shrink-0" />
                          {sub.publishedUrl}
                        </a>
                        <span className="font-mono font-semibold text-slate-700 tabular-nums">
                          {sub.platform === 'WEB' &&
                            `${formatCompactNumber(sub.metrics.pageviews)} PVs · ${formatDurationMMSS(
                              sub.metrics.avgTimeSec
                            )} avg`}
                          {sub.platform === 'TV' &&
                            `${formatCompactNumber(sub.metrics.views)} Views · ${
                              sub.metrics.retentionPct
                            }% ret.`}
                          {sub.platform === 'SOC' &&
                            `${formatCompactNumber(sub.metrics.reach)} Reach · ${formatCompactNumber(
                              sub.metrics.shares
                            )} shares`}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

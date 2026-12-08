import React, { useState, useEffect } from 'react';
import {
  X,
  MessageSquare,
  FolderLock,
  GitBranch,
  Globe,
  Tv,
  Smartphone,
  Send,
  Flame,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';
import {
  PLATFORMS,
  ROLES,
  getTrafficLight,
  validateDeskUrl,
  formatCompactNumber,
  formatDurationMMSS,
} from '../utils/workflow';
import { TrafficLightBadge, PriorityBadge, DeskProgressPills } from './StatusBadge';
import MediaScriptVault from './MediaScriptVault';

export default function StoryDetailDrawer({
  story,
  initialTab = 'chat',
  initialChatTeam = 'WEB',
  activeRole,
  onClose,
  onSendChatMessage,
  onSaveScript,
  onToggleAssetsFiled,
  onAddVaultFile,
  onRemoveVaultFile,
  onPushBreakingUpdate,
  onResubmitRevision,
  onDropSubLink,
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [chatTeam, setChatTeam] = useState(initialChatTeam);
  const [chatInput, setChatInput] = useState('');

  const [breakingText, setBreakingText] = useState('');
  const [revHeadline, setRevHeadline] = useState('');
  const [revAngle, setRevAngle] = useState('');
  const [subUrlDrafts, setSubUrlDrafts] = useState({});
  const [subUrlErrors, setSubUrlErrors] = useState({});

  useEffect(() => {
    setActiveTab(initialTab || 'chat');
  }, [initialTab, story?.masterId]);

  useEffect(() => {
    if (initialChatTeam) setChatTeam(initialChatTeam);
  }, [initialChatTeam, story?.masterId]);

  useEffect(() => {
    if (story) {
      setRevHeadline(story.headline);
      setRevAngle(story.angle);
    }
  }, [story?.masterId, story?.headline, story?.angle]);

  if (!story) return null;

  const traffic = getTrafficLight(story);
  const roleMeta = ROLES.find((r) => r.id === activeRole) || ROLES[0];
  const currentPlat = PLATFORMS[chatTeam];
  const messages = story.deskChat?.[chatTeam] || [];

  const teamIcon = {
    WEB: Globe,
    TV: Tv,
    SOC: Smartphone,
  };

  const handleChatSubmit = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    onSendChatMessage(story.masterId, chatTeam, {
      sender: roleMeta.user,
      role: roleMeta.label,
      text: chatInput.trim(),
    });
    setChatInput('');
  };

  const handleBreakingSubmit = (e) => {
    e.preventDefault();
    if (!breakingText.trim()) return;
    onPushBreakingUpdate(story.masterId, {
      author: roleMeta.user,
      text: breakingText.trim(),
    });
    setBreakingText('');
  };

  const handleDropLink = (sub) => {
    const val = subUrlDrafts[sub.subId] ?? sub.publishedUrl ?? '';
    const err = validateDeskUrl(sub.platform, val);
    if (err) {
      setSubUrlErrors((prev) => ({ ...prev, [sub.subId]: err }));
      return;
    }
    setSubUrlErrors((prev) => ({ ...prev, [sub.subId]: '' }));
    onDropSubLink(story.masterId, sub.subId, val.trim());
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]">
      <div className="flex h-full w-full max-w-3xl flex-col bg-[#F5F6F8] shadow-2xl">
        {/* Drawer Dark Broadcast Header */}
        <div className="border-b border-slate-800 bg-[#121212] px-6 py-4 text-white">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-[#E31E24] px-2.5 py-0.5 font-mono text-xs font-bold tracking-wider text-white">
                  {story.masterId}
                </span>
                <TrafficLightBadge story={story} compact />
                <PriorityBadge priority={story.priority} />
                <span className="rounded bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-slate-200">
                  {story.beat}
                </span>
              </div>
              <h2 className="text-base font-bold leading-snug text-white">
                {story.headline}
              </h2>
              <p className="text-xs text-slate-400">
                Filed by <strong className="text-slate-200">{story.reporter}</strong> ({story.bureau})
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              aria-label="Close story drawer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Drawer Tabs */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {[
              { id: 'chat', label: 'Contextual Desk Chat', icon: MessageSquare },
              { id: 'vault', label: 'Media & Script Vault', icon: FolderLock },
              { id: 'subids', label: `Sub-IDs & Links (${story.subIds.length})`, icon: GitBranch },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    activeTab === tab.id
                      ? 'bg-[#E31E24] text-white'
                      : 'bg-white/10 text-slate-300 hover:bg-white/15'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Drawer Scrollable Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {/* Editorial Note / Revision Alert */}
          {story.editorialNote && (
            <div
              className={`rounded-xl border p-3.5 text-xs ${
                story.editorialStatus === 'revision_requested'
                  ? 'border-amber-300 bg-amber-50 text-amber-950'
                  : story.editorialStatus === 'rejected'
                  ? 'border-red-300 bg-red-50 text-red-900'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              <span className="font-bold uppercase tracking-wider">Editorial Direction: </span>
              {story.editorialNote}
            </div>
          )}

          {/* Revision Resubmit Panel */}
          {story.editorialStatus === 'revision_requested' && (
            <div className="rounded-xl border border-amber-300 bg-white p-4 shadow-sm">
              <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800">
                <RotateCcw className="h-3.5 w-3.5" />
                Revise &amp; Resubmit Pitch to Editorial Head
              </h4>
              <div className="mt-3 space-y-2.5">
                <input
                  type="text"
                  value={revHeadline}
                  onChange={(e) => setRevHeadline(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-[#121212] focus:border-[#E31E24] focus:outline-none"
                />
                <textarea
                  rows={2}
                  value={revAngle}
                  onChange={(e) => setRevAngle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-[#121212] focus:border-[#E31E24] focus:outline-none"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => onResubmitRevision(story.masterId, revHeadline, revAngle)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#E31E24] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#B9161B]"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Resubmit for Gatekeeping
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Green Story Breaking Updates Module (Does NOT reset Green Status!) */}
          {traffic.light === 'green' && (
            <div className="rounded-xl border border-emerald-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded bg-[#E31E24] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                    <Flame className="h-3 w-3" />
                    Green Story Live Updates
                  </span>
                  <span className="text-[11px] font-medium text-emerald-700">
                    Pushing updates appends to live feed without resetting Green status
                  </span>
                </div>
              </div>

              <form onSubmit={handleBreakingSubmit} className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={breakingText}
                  onChange={(e) => setBreakingText(e.target.value)}
                  placeholder="Push breaking flash update to Web ticker, TV astons & Social desks..."
                  className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs text-[#121212] focus:border-[#E31E24] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#E31E24] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#B9161B]"
                >
                  <Send className="h-3.5 w-3.5" />
                  Push Update
                </button>
              </form>

              {story.breakingUpdates?.length > 0 && (
                <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
                  {story.breakingUpdates.map((upd) => (
                    <div
                      key={upd.id}
                      className="rounded-lg border border-red-100 bg-red-50/60 px-3 py-2 text-xs"
                    >
                      <div className="flex items-center justify-between text-[10px] font-bold text-[#E31E24]">
                        <span>{upd.author}</span>
                        <span className="font-mono">{upd.timestamp}</span>
                      </div>
                      <p className="mt-0.5 font-medium text-[#121212]">{upd.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 1: CONTEXTUAL DESK CHAT */}
          {activeTab === 'chat' && (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              {/* Team Tabs */}
              <div className="grid grid-cols-3 border-b border-slate-200 bg-[#F5F6F8]">
                {Object.values(PLATFORMS).map((plat) => {
                  const Icon = teamIcon[plat.code];
                  const count = story.deskChat?.[plat.code]?.length || 0;
                  const active = chatTeam === plat.code;
                  return (
                    <button
                      key={plat.code}
                      type="button"
                      onClick={() => setChatTeam(plat.code)}
                      className={`flex items-center justify-center gap-1.5 border-b-2 px-3 py-3 text-xs font-bold transition ${
                        active
                          ? 'border-[#E31E24] bg-white text-[#E31E24]'
                          : 'border-transparent text-slate-600 hover:text-[#121212]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{plat.teamName}</span>
                      <span className="rounded-full bg-slate-200 px-1.5 py-0.5 font-mono text-[10px] text-slate-700">
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Format Spec Guardrail */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-900 px-4 py-2.5 text-[11px] text-white">
                <div>
                  <span className="font-bold text-[#E31E24]">{currentPlat.teamName} Spec: </span>
                  <span className="text-slate-300">{currentPlat.formatSpec}</span>
                </div>
                <span className="font-mono text-slate-400">
                  {story.masterId}-{chatTeam}
                </span>
              </div>

              {/* Messages */}
              <div className="max-h-80 space-y-3 overflow-y-auto p-4">
                {messages.length === 0 ? (
                  <p className="py-8 text-center text-xs text-slate-400">
                    No {currentPlat.teamName} messages yet. Start a thread for format specs or asset handoff.
                  </p>
                ) : (
                  messages.map((msg) => (
                    <div key={msg.id} className="rounded-lg border border-slate-100 bg-[#F5F6F8] p-3">
                      <div className="flex items-center justify-between text-[11px]">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#121212]">{msg.sender}</span>
                          <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                            {msg.role}
                          </span>
                        </div>
                        <span className="font-mono text-slate-400">{msg.time}</span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-700">{msg.text}</p>
                    </div>
                  ))
                )}
              </div>

              {/* Chat Composer */}
              <form onSubmit={handleChatSubmit} className="flex gap-2 border-t border-slate-200 bg-white p-3">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={`Message ${currentPlat.teamName} as ${roleMeta.user} (${roleMeta.label})...`}
                  className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs text-[#121212] focus:border-[#E31E24] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#121212] px-4 py-2 text-xs font-bold text-white hover:bg-[#E31E24]"
                >
                  <Send className="h-3.5 w-3.5" />
                  Send
                </button>
              </form>
            </div>
          )}

          {/* TAB 2: MEDIA & SCRIPT VAULT */}
          {activeTab === 'vault' && (
            <MediaScriptVault
              key={story.masterId}
              story={story}
              onSaveScript={onSaveScript}
              onToggleAssetsFiled={onToggleAssetsFiled}
              onAddVaultFile={onAddVaultFile}
              onRemoveVaultFile={onRemoveVaultFile}
            />
          )}

          {/* TAB 3: PLATFORM SUB-IDS & LINK DROP */}
          {activeTab === 'subids' && (
            <div className="space-y-3">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Platform Progress Overview
                  </span>
                  <DeskProgressPills subIds={story.subIds} />
                </div>
              </div>

              {story.subIds.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
                  Sub-IDs ({story.targetPlatforms.map((p) => `${story.masterId}-${p}`).join(', ')}) will be generated once Editorial Head approves this pitch.
                </div>
              ) : (
                story.subIds.map((sub) => {
                  const plat = PLATFORMS[sub.platform];
                  const val = subUrlDrafts[sub.subId] ?? sub.publishedUrl ?? '';
                  const err = subUrlErrors[sub.subId];
                  return (
                    <div
                      key={sub.subId}
                      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-[#121212] px-2 py-0.5 font-mono text-xs font-bold text-white">
                            {sub.subId}
                          </span>
                          <span className="text-xs font-bold text-[#121212]">{plat.deskName}</span>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            sub.status === 'Published'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          {sub.status}
                        </span>
                      </div>

                      <div className="mt-3 flex gap-2">
                        <input
                          type="url"
                          value={val}
                          onChange={(e) => {
                            setSubUrlDrafts((prev) => ({ ...prev, [sub.subId]: e.target.value }));
                            setSubUrlErrors((prev) => ({ ...prev, [sub.subId]: '' }));
                          }}
                          placeholder={plat.linkPlaceholder}
                          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-xs text-[#121212] focus:border-[#E31E24] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleDropLink(sub)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#E31E24] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#B9161B]"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {sub.publishedUrl ? 'Update' : 'Drop Link'}
                        </button>
                      </div>

                      {err && (
                        <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-red-600">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {err}
                        </p>
                      )}

                      {sub.publishedUrl && (
                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2 text-xs">
                          <a
                            href={sub.publishedUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-mono font-semibold text-emerald-700 hover:underline"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            Live Link
                          </a>
                          <span className="font-mono font-semibold text-slate-700 tabular-nums">
                            {sub.platform === 'WEB' &&
                              `${formatCompactNumber(sub.metrics.pageviews)} Pageviews · ${formatDurationMMSS(
                                sub.metrics.avgTimeSec
                              )} Avg. Time`}
                            {sub.platform === 'TV' &&
                              `${formatCompactNumber(sub.metrics.views)} YouTube Views · ${
                                sub.metrics.retentionPct
                              }% Retention`}
                            {sub.platform === 'SOC' &&
                              `${formatCompactNumber(sub.metrics.reach)} IG Reach · ${formatCompactNumber(
                                sub.metrics.shares
                              )} Shares`}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

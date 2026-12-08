import React, { useState } from 'react';
import {
  CheckCircle2,
  MessageSquareWarning,
  XCircle,
  ShieldCheck,
  ArrowUpRight,
  Clock,
  Lock,
} from 'lucide-react';
import { TrafficLightBadge, PriorityBadge } from './StatusBadge';
import { formatTimeAgo } from '../utils/workflow';

export default function EditorialGatekeepingView({
  stories,
  activeRole,
  onSwitchRole,
  onApprove,
  onRequestRevision,
  onReject,
  onOpenStory,
}) {
  const [revisionTargetId, setRevisionTargetId] = useState(null);
  const [revisionNote, setRevisionNote] = useState('');
  const [revisionError, setRevisionError] = useState('');

  const [rejectTargetId, setRejectTargetId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const [showHistory, setShowHistory] = useState(true);

  const isEditorialHead = activeRole === 'editorial_head';

  const pendingQueue = stories.filter(
    (s) => s.editorialStatus === 'pending' || s.editorialStatus === 'revision_requested'
  );
  const reviewedStories = stories.filter(
    (s) => s.editorialStatus === 'approved' || s.editorialStatus === 'rejected'
  );

  const handleOpenRevision = (masterId, existingNote = '') => {
    setRejectTargetId(null);
    setRevisionTargetId(masterId);
    setRevisionNote(existingNote || '');
    setRevisionError('');
  };

  const handleConfirmRevision = (masterId) => {
    if (!revisionNote.trim()) {
      setRevisionError('A mandatory editorial note is required when requesting a revision.');
      return;
    }
    onRequestRevision(masterId, revisionNote.trim());
    setRevisionTargetId(null);
    setRevisionNote('');
    setRevisionError('');
  };

  const handleConfirmReject = (masterId) => {
    onReject(
      masterId,
      rejectReason.trim() || 'Rejected by Editorial Head during gatekeeping review.'
    );
    setRejectTargetId(null);
    setRejectReason('');
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#121212] text-white">
              <ShieldCheck className="h-4 w-4 text-[#E31E24]" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-[#121212]">
                Editorial Gatekeeping Queue
              </h2>
              <p className="text-xs text-slate-500">
                Approve pitches to auto-generate platform Sub-IDs, request mandatory revisions, or reject duplicates.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-center">
            <div className="font-mono text-lg font-bold text-[#E31E24] tabular-nums">
              {pendingQueue.length}
            </div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-red-700">
              Awaiting Action
            </div>
          </div>

          {!isEditorialHead && (
            <button
              type="button"
              onClick={() => onSwitchRole('editorial_head')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#E31E24] px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#B9161B]"
            >
              <Lock className="h-3.5 w-3.5" />
              Switch to Editorial Head
            </button>
          )}
        </div>
      </div>

      {!isEditorialHead && (
        <div className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
          <span>
            You are previewing the Gatekeeping Queue in read-only mode. Switch to{' '}
            <strong>Editorial Head</strong> in the top bar to Approve, Request Revision, or Reject pitches.
          </span>
        </div>
      )}

      {/* Pending / Revision Queue */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Incoming Pitches &amp; Revision Queue ({pendingQueue.length})
        </h3>

        {pendingQueue.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500" />
            <p className="mt-2 text-sm font-semibold text-[#121212]">
              Gatekeeping queue is clear
            </p>
            <p className="mt-1 text-xs text-slate-500">
              All incoming pitches have been reviewed and dispatched to desks.
            </p>
          </div>
        ) : (
          pendingQueue.map((story) => {
            const isRevising = revisionTargetId === story.masterId;
            const isRejecting = rejectTargetId === story.masterId;

            return (
              <div
                key={story.masterId}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300"
              >
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenStory(story.masterId)}
                        className="inline-flex items-center gap-1 rounded bg-[#121212] px-2.5 py-0.5 font-mono text-xs font-bold text-white hover:bg-[#E31E24]"
                      >
                        {story.masterId}
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                      <TrafficLightBadge story={story} compact />
                      <PriorityBadge priority={story.priority} />
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        {story.beat}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                        <Clock className="h-3 w-3" />
                        {formatTimeAgo(story.createdAt)}
                      </span>
                    </div>

                    <h4
                      onClick={() => onOpenStory(story.masterId)}
                      className="cursor-pointer text-base font-bold text-[#121212] hover:text-[#E31E24]"
                    >
                      {story.headline}
                    </h4>

                    <p className="text-sm leading-relaxed text-slate-600">{story.angle}</p>

                    <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-500">
                      <span>
                        Reporter: <strong className="text-[#121212]">{story.reporter}</strong> ({story.bureau})
                      </span>
                      <span className="flex items-center gap-1.5">
                        Prospective Sub-IDs:
                        {story.targetPlatforms.map((plat) => (
                          <span
                            key={plat}
                            className="rounded border border-slate-200 bg-[#F5F6F8] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700"
                          >
                            {story.masterId}-{plat}
                          </span>
                        ))}
                      </span>
                    </div>

                    {story.editorialNote && (
                      <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                        <span className="font-bold">Previous Editorial Note: </span>
                        {story.editorialNote}
                      </div>
                    )}
                  </div>

                  {/* One-Click Actions */}
                  <div className="flex shrink-0 flex-wrap items-center gap-2 lg:flex-col lg:items-stretch">
                    <button
                      type="button"
                      disabled={!isEditorialHead}
                      onClick={() => onApprove(story.masterId)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Approve &amp; Assign Sub-IDs
                    </button>

                    <button
                      type="button"
                      disabled={!isEditorialHead}
                      onClick={() => handleOpenRevision(story.masterId, story.editorialNote)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-800 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <MessageSquareWarning className="h-4 w-4" />
                      Request Revision
                    </button>

                    <button
                      type="button"
                      disabled={!isEditorialHead}
                      onClick={() => {
                        setRevisionTargetId(null);
                        setRejectTargetId(story.masterId);
                        setRejectReason('');
                      }}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-4 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <XCircle className="h-4 w-4" />
                      Reject Pitch
                    </button>
                  </div>
                </div>

                {/* Mandatory Revision Note Drawer */}
                {isRevising && (
                  <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50/70 p-4">
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-amber-900">
                      Mandatory Revision Note for Reporter *
                    </label>
                    <textarea
                      rows={2}
                      value={revisionNote}
                      onChange={(e) => {
                        setRevisionNote(e.target.value);
                        setRevisionError('');
                      }}
                      placeholder="Specify missing confirmations, document citations, or angle adjustments..."
                      className="w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-xs text-[#121212] focus:border-[#E31E24] focus:outline-none"
                    />
                    {revisionError && (
                      <p className="mt-1 text-xs font-semibold text-red-600">{revisionError}</p>
                    )}
                    <div className="mt-3 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setRevisionTargetId(null)}
                        className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => handleConfirmRevision(story.masterId)}
                        className="rounded-md bg-amber-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-amber-700"
                      >
                        Send Revision Note
                      </button>
                    </div>
                  </div>
                )}

                {/* Reject Confirmation */}
                {isRejecting && (
                  <div className="mt-4 rounded-lg border border-red-200 bg-red-50/70 p-4">
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-red-900">
                      Rejection Reason (Optional)
                    </label>
                    <input
                      type="text"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="e.g., Duplicate wire story / Insufficient primary sourcing"
                      className="w-full rounded-lg border border-red-200 bg-white px-3 py-2 text-xs text-[#121212] focus:border-[#E31E24] focus:outline-none"
                    />
                    <div className="mt-3 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setRejectTargetId(null)}
                        className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => handleConfirmReject(story.masterId)}
                        className="rounded-md bg-[#E31E24] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#B9161B]"
                      >
                        Confirm Reject
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Reviewed History */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Recent Editorial Decisions ({reviewedStories.length})
          </h3>
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            className="text-xs font-semibold text-[#E31E24] hover:underline"
          >
            {showHistory ? 'Hide' : 'Show'}
          </button>
        </div>

        {showHistory && (
          <div className="mt-3 divide-y divide-slate-100">
            {reviewedStories.map((story) => (
              <div
                key={story.masterId}
                className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenStory(story.masterId)}
                      className="font-mono text-xs font-bold text-[#121212] hover:text-[#E31E24]"
                    >
                      {story.masterId}
                    </button>
                    <TrafficLightBadge story={story} compact />
                    <span className="truncate text-sm font-semibold text-[#121212]">
                      {story.headline}
                    </span>
                  </div>
                  {story.editorialNote && (
                    <p className="mt-0.5 text-xs text-slate-500">Note: {story.editorialNote}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onOpenStory(story.masterId)}
                  className="shrink-0 text-xs font-semibold text-slate-600 hover:text-[#E31E24]"
                >
                  Open Drawer →
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

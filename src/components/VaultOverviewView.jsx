import React from 'react';
import { FolderLock, CheckCircle2, Clock, Film, Image as ImageIcon, FileText, ArrowUpRight } from 'lucide-react';
import { TrafficLightBadge } from './StatusBadge';

export default function VaultOverviewView({ stories, onOpenStory }) {
  const activeStories = stories.filter((s) => s.editorialStatus !== 'rejected');

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#121212] text-white">
            <FolderLock className="h-4 w-4 text-[#E31E24]" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-[#121212]">
              Media &amp; Script Vault Directory
            </h2>
            <p className="text-xs text-slate-500">
              Enforces JPG/PNG images, TXT/DOCX scripts, and MP4/MOV video ≤ 3:00 (180s). Open any story to edit scripts or upload files.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {activeStories.map((story) => {
          const files = story.vaultFiles || [];
          const images = files.filter((f) => f.category === 'image').length;
          const scripts = files.filter((f) => f.category === 'script').length;
          const videos = files.filter((f) => f.category === 'video').length;

          return (
            <div
              key={story.masterId}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#121212] px-2 py-0.5 font-mono text-xs font-bold text-white">
                      {story.masterId}
                    </span>
                    <TrafficLightBadge story={story} compact />
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      story.assetsFiled
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    {story.assetsFiled ? (
                      <>
                        <CheckCircle2 className="h-3 w-3" />
                        Assets Filed
                      </>
                    ) : (
                      <>
                        <Clock className="h-3 w-3" />
                        Assets Pending
                      </>
                    )}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-[#121212]">{story.headline}</h3>
                <p className="text-xs text-slate-500">
                  Reporter: <strong className="text-[#121212]">{story.reporter}</strong> · {story.beat}
                </p>

                <div className="flex flex-wrap gap-3 pt-1 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1 rounded bg-[#F5F6F8] px-2 py-1 font-mono text-[11px]">
                    <ImageIcon className="h-3.5 w-3.5 text-[#E31E24]" />
                    {images} Images
                  </span>
                  <span className="inline-flex items-center gap-1 rounded bg-[#F5F6F8] px-2 py-1 font-mono text-[11px]">
                    <FileText className="h-3.5 w-3.5 text-[#E31E24]" />
                    {scripts} Scripts
                  </span>
                  <span className="inline-flex items-center gap-1 rounded bg-[#F5F6F8] px-2 py-1 font-mono text-[11px]">
                    <Film className="h-3.5 w-3.5 text-[#E31E24]" />
                    {videos} Videos
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-[11px] text-slate-400">
                  {story.scriptContent
                    ? `${story.scriptContent.trim().split(/\s+/).length} words in script editor`
                    : 'Script editor empty'}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenStory(story.masterId, 'vault')}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#121212] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#E31E24]"
                >
                  Open Vault
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

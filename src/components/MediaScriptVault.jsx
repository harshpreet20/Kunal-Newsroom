import React, { useState, useRef, useEffect } from 'react';
import {
  Image as ImageIcon,
  FileText,
  Film,
  UploadCloud,
  CheckCircle2,
  AlertTriangle,
  Trash2,
  Save,
  Clock,
  FolderCheck,
  Play,
} from 'lucide-react';
import { formatDurationMMSS } from '../utils/workflow';

const MAX_VIDEO_SECONDS = 180;

export default function MediaScriptVault({
  story,
  onSaveScript,
  onToggleAssetsFiled,
  onAddVaultFile,
  onRemoveVaultFile,
}) {
  const [scriptDraft, setScriptDraft] = useState(story.scriptContent || '');
  const [scriptSavedToast, setScriptSavedToast] = useState(false);

  const [dragCategory, setDragCategory] = useState(null);
  const [uploadErrors, setUploadErrors] = useState({ image: '', script: '', video: '' });
  const [videoUploadState, setVideoUploadState] = useState({
    active: false,
    progress: 0,
    fileName: '',
    statusText: '',
  });

  const imageInputRef = useRef(null);
  const scriptInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const uploadTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (uploadTimerRef.current) clearInterval(uploadTimerRef.current);
    };
  }, []);

  const wordCount = scriptDraft.trim() ? scriptDraft.trim().split(/\s+/).length : 0;
  const estReadSec = Math.round((wordCount / 130) * 60);

  const handleSaveScript = () => {
    onSaveScript(story.masterId, scriptDraft);
    setScriptSavedToast(true);
    setTimeout(() => setScriptSavedToast(false), 2200);
  };

  const formatBytes = (bytes) => {
    if (!bytes) return '1.2 MB';
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const nowIST = () => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} IST`;
  };

  const runVideoUploadSequence = (fileName, sizeLabel, durationSec) => {
    setUploadErrors((prev) => ({ ...prev, video: '' }));
    setVideoUploadState({
      active: true,
      progress: 12,
      fileName,
      statusText: 'Scanning container & checking 3:00 duration rule...',
    });

    if (uploadTimerRef.current) clearInterval(uploadTimerRef.current);
    let pct = 12;
    uploadTimerRef.current = setInterval(() => {
      pct += 22;
      if (pct >= 100) {
        clearInterval(uploadTimerRef.current);
        uploadTimerRef.current = null;
        if (durationSec > MAX_VIDEO_SECONDS) {
          setVideoUploadState({ active: false, progress: 0, fileName: '', statusText: '' });
          setUploadErrors((prev) => ({
            ...prev,
            video: `Rejected "${fileName}": Duration ${formatDurationMMSS(
              durationSec
            )} exceeds strict 03:00 (180s) broadcast/desk upload limit.`,
          }));
        } else {
          setVideoUploadState({
            active: false,
            progress: 100,
            fileName: '',
            statusText: '',
          });
          onAddVaultFile(story.masterId, {
            id: `vf-${Date.now()}`,
            category: 'video',
            name: fileName,
            sizeLabel,
            durationSec: Math.round(durationSec),
            uploadedAt: nowIST(),
            specNote: `${formatDurationMMSS(durationSec)} (Valid <= 03:00)`,
          });
        }
      } else {
        setVideoUploadState({
          active: true,
          progress: pct,
          fileName,
          statusText:
            pct < 60
              ? 'Verifying MP4/MOV codec & duration...'
              : 'Uploading to NDTV Media Vault...',
        });
      }
    }, 160);
  };

  const processFile = (category, file) => {
    if (!file) return;
    const lower = file.name.toLowerCase();

    if (category === 'image') {
      if (!lower.endsWith('.jpg') && !lower.endsWith('.jpeg') && !lower.endsWith('.png')) {
        setUploadErrors((prev) => ({
          ...prev,
          image: `Invalid image "${file.name}". Only JPG / PNG files are permitted.`,
        }));
        return;
      }
      setUploadErrors((prev) => ({ ...prev, image: '' }));
      onAddVaultFile(story.masterId, {
        id: `vf-${Date.now()}`,
        category: 'image',
        name: file.name,
        sizeLabel: formatBytes(file.size),
        uploadedAt: nowIST(),
        specNote: lower.endsWith('.png') ? 'PNG Graphic' : 'JPG Photo',
      });
      return;
    }

    if (category === 'script') {
      if (!lower.endsWith('.txt') && !lower.endsWith('.docx')) {
        setUploadErrors((prev) => ({
          ...prev,
          script: `Invalid document "${file.name}". Only TXT / DOCX scripts are permitted.`,
        }));
        return;
      }
      setUploadErrors((prev) => ({ ...prev, script: '' }));
      onAddVaultFile(story.masterId, {
        id: `vf-${Date.now()}`,
        category: 'script',
        name: file.name,
        sizeLabel: formatBytes(file.size),
        uploadedAt: nowIST(),
        specNote: lower.endsWith('.docx') ? 'DOCX Script' : 'TXT Copy',
      });
      return;
    }

    if (category === 'video') {
      if (!lower.endsWith('.mp4') && !lower.endsWith('.mov')) {
        setUploadErrors((prev) => ({
          ...prev,
          video: `Invalid video "${file.name}". Only MP4 / MOV files are permitted.`,
        }));
        return;
      }

      // Inspect real video metadata via HTMLVideoElement
      const objectUrl = URL.createObjectURL(file);
      const vid = document.createElement('video');
      vid.preload = 'metadata';
      vid.onloadedmetadata = () => {
        const dur = vid.duration;
        URL.revokeObjectURL(objectUrl);
        runVideoUploadSequence(file.name, formatBytes(file.size), dur);
      };
      vid.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        setUploadErrors((prev) => ({
          ...prev,
          video: `Could not read duration metadata for "${file.name}". Ensure valid MP4/MOV encoding.`,
        }));
      };
      vid.src = objectUrl;
    }
  };

  const handleDrop = (e, category) => {
    e.preventDefault();
    setDragCategory(null);
    const file = e.dataTransfer?.files?.[0];
    processFile(category, file);
  };

  const groupedFiles = {
    image: (story.vaultFiles || []).filter((f) => f.category === 'image'),
    script: (story.vaultFiles || []).filter((f) => f.category === 'script'),
    video: (story.vaultFiles || []).filter((f) => f.category === 'video'),
  };

  return (
    <div className="space-y-5">
      {/* Assets Filed Banner */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-[#F5F6F8] p-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <FolderCheck
              className={`h-4 w-4 ${story.assetsFiled ? 'text-emerald-600' : 'text-amber-600'}`}
            />
            <span className="text-xs font-bold uppercase tracking-wider text-[#121212]">
              Reporter Asset Filing Status
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-600">
            Stories require Reporter assets filed + all Desk Sub-ID links published to turn{' '}
            <strong className="text-emerald-700">Green</strong>.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onToggleAssetsFiled(story.masterId)}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
            story.assetsFiled
              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
              : 'bg-[#121212] text-white hover:bg-[#E31E24]'
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          {story.assetsFiled ? 'Assets Filed ✓' : 'Mark Assets as Filed'}
        </button>
      </div>

      {/* Built-in Script Editor */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#121212]">
              Built-In Teleprompter &amp; Web Script Editor
            </h4>
            <p className="text-[11px] text-slate-500">
              Paced at 130 WPM broadcast reading speed
            </p>
          </div>
          <div className="flex items-center gap-3 font-mono text-xs text-slate-600 tabular-nums">
            <span>{wordCount} words</span>
            <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 font-semibold text-[#121212]">
              <Clock className="h-3 w-3 text-[#E31E24]" />
              Est. VO: {formatDurationMMSS(estReadSec)}
            </span>
          </div>
        </div>

        <textarea
          rows={6}
          value={scriptDraft}
          onChange={(e) => setScriptDraft(e.target.value)}
          placeholder="ANCHOR LEAD:&#10;Write broadcast VO, PTC cues, or structured digital copy here..."
          className="w-full rounded-lg border border-slate-300 bg-[#F5F6F8]/50 p-3 font-mono text-xs leading-relaxed text-[#121212] focus:border-[#E31E24] focus:bg-white focus:outline-none"
        />

        <div className="mt-2.5 flex items-center justify-between">
          <span className="text-xs font-medium text-emerald-600">
            {scriptSavedToast ? '✓ Script synced to Master Vault' : ''}
          </span>
          <button
            type="button"
            onClick={handleSaveScript}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#121212] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#E31E24]"
          >
            <Save className="h-3.5 w-3.5" />
            Save Script
          </button>
        </div>
      </div>

      {/* 3 Drag-and-Drop Vault Zones */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {/* Zone 1: Images (JPG/PNG) */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragCategory('image');
          }}
          onDragLeave={() => setDragCategory(null)}
          onDrop={(e) => handleDrop(e, 'image')}
          className={`flex flex-col justify-between rounded-xl border-2 border-dashed p-3.5 transition ${
            dragCategory === 'image'
              ? 'border-[#E31E24] bg-red-50/50'
              : 'border-slate-300 bg-white'
          }`}
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#121212]">
                <ImageIcon className="h-4 w-4 text-[#E31E24]" />
                Images
              </span>
              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600">
                JPG / PNG
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              Drag &amp; drop stills or 16:9 thumbnails
            </p>
            <input
              ref={imageInputRef}
              type="file"
              accept=".jpg,.jpeg,.png"
              className="hidden"
              onChange={(e) => processFile('image', e.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-[#F5F6F8] py-2 text-xs font-semibold text-[#121212] hover:border-[#121212]"
            >
              <UploadCloud className="h-3.5 w-3.5" />
              Browse Image
            </button>
            {uploadErrors.image && (
              <p className="mt-2 flex items-start gap-1 text-[11px] font-semibold text-red-600">
                <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
                {uploadErrors.image}
              </p>
            )}
          </div>
        </div>

        {/* Zone 2: Scripts (TXT/DOCX) */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragCategory('script');
          }}
          onDragLeave={() => setDragCategory(null)}
          onDrop={(e) => handleDrop(e, 'script')}
          className={`flex flex-col justify-between rounded-xl border-2 border-dashed p-3.5 transition ${
            dragCategory === 'script'
              ? 'border-[#E31E24] bg-red-50/50'
              : 'border-slate-300 bg-white'
          }`}
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#121212]">
                <FileText className="h-4 w-4 text-[#E31E24]" />
                Script Docs
              </span>
              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600">
                TXT / DOCX
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              Drag &amp; drop anchor sheets or research briefs
            </p>
            <input
              ref={scriptInputRef}
              type="file"
              accept=".txt,.docx"
              className="hidden"
              onChange={(e) => processFile('script', e.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => scriptInputRef.current?.click()}
              className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-[#F5F6F8] py-2 text-xs font-semibold text-[#121212] hover:border-[#121212]"
            >
              <UploadCloud className="h-3.5 w-3.5" />
              Browse Script
            </button>
            {uploadErrors.script && (
              <p className="mt-2 flex items-start gap-1 text-[11px] font-semibold text-red-600">
                <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
                {uploadErrors.script}
              </p>
            )}
          </div>
        </div>

        {/* Zone 3: Video (MP4/MOV <= 3:00) */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragCategory('video');
          }}
          onDragLeave={() => setDragCategory(null)}
          onDrop={(e) => handleDrop(e, 'video')}
          className={`flex flex-col justify-between rounded-xl border-2 border-dashed p-3.5 transition ${
            dragCategory === 'video'
              ? 'border-[#E31E24] bg-red-50/50'
              : 'border-slate-300 bg-white'
          }`}
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#121212]">
                <Film className="h-4 w-4 text-[#E31E24]" />
                Raw / Cut Video
              </span>
              <span className="rounded bg-red-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#E31E24]">
                MP4/MOV ≤ 3m
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              Strict 180s duration validation enforced
            </p>
            <input
              ref={videoInputRef}
              type="file"
              accept=".mp4,.mov"
              className="hidden"
              onChange={(e) => processFile('video', e.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => videoInputRef.current?.click()}
              className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-[#F5F6F8] py-2 text-xs font-semibold text-[#121212] hover:border-[#121212]"
            >
              <UploadCloud className="h-3.5 w-3.5" />
              Browse Video
            </button>

            {/* Quick simulator controls to demo 3-min rule without local media */}
            <div className="mt-2 flex gap-1.5">
              <button
                type="button"
                disabled={videoUploadState.active}
                onClick={() =>
                  runVideoUploadSequence(`${story.masterId}_field_ptc.mp4`, '36.4 MB', 134)
                }
                className="flex flex-1 items-center justify-center gap-1 rounded bg-emerald-50 px-1.5 py-1 text-[10px] font-bold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                title="Simulate valid 02:14 MP4 upload"
              >
                <Play className="h-2.5 w-2.5" />
                Test 02:14
              </button>
              <button
                type="button"
                disabled={videoUploadState.active}
                onClick={() =>
                  runVideoUploadSequence(`${story.masterId}_raw_uncut.mov`, '94.2 MB', 250)
                }
                className="flex flex-1 items-center justify-center gap-1 rounded bg-red-50 px-1.5 py-1 text-[10px] font-bold text-red-700 hover:bg-red-100 disabled:opacity-50"
                title="Simulate rejected 04:10 MOV upload (>3m)"
              >
                <AlertTriangle className="h-2.5 w-2.5" />
                Test 04:10
              </button>
            </div>

            {videoUploadState.active && (
              <div className="mt-2.5 space-y-1">
                <div className="flex items-center justify-between text-[10px] font-semibold text-slate-600">
                  <span className="truncate">{videoUploadState.fileName}</span>
                  <span className="font-mono">{videoUploadState.progress}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full bg-[#E31E24] transition-all duration-150"
                    style={{ width: `${videoUploadState.progress}%` }}
                  />
                </div>
                <p className="text-[10px] text-slate-500">{videoUploadState.statusText}</p>
              </div>
            )}

            {uploadErrors.video && (
              <p className="mt-2 flex items-start gap-1 text-[11px] font-semibold text-red-600">
                <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
                {uploadErrors.video}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Vault File Inventory */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
          Stored Vault Assets ({(story.vaultFiles || []).length})
        </h4>
        {(story.vaultFiles || []).length === 0 ? (
          <p className="py-4 text-center text-xs text-slate-400">
            No files uploaded to this story’s vault yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {[...groupedFiles.image, ...groupedFiles.script, ...groupedFiles.video].map((file) => {
              const Icon =
                file.category === 'image'
                  ? ImageIcon
                  : file.category === 'script'
                  ? FileText
                  : Film;
              return (
                <div key={file.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F5F6F8] text-[#E31E24]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-mono text-xs font-semibold text-[#121212]">
                        {file.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {file.sizeLabel} · {file.specNote} · Uploaded {file.uploadedAt}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveVaultFile(story.masterId, file.id)}
                    className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    title="Remove asset"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  LayoutDashboard,
  ShieldCheck,
  Layers,
  FolderLock,
  BarChart3,
  Plus,
  Radio,
  Menu,
  X,
  CheckCircle2,
  UserCheck,
} from 'lucide-react';
import { INITIAL_STORIES } from './data/newsroomData';
import {
  ROLES,
  createPlatformSubIds,
  createInitialMetrics,
  getTrafficLight,
} from './utils/workflow';
import NewsroomPipelineView from './components/NewsroomPipelineView';
import EditorialGatekeepingView from './components/EditorialGatekeepingView';
import DeskProductionView from './components/DeskProductionView';
import VaultOverviewView from './components/VaultOverviewView';
import AnalyticsLeaderboardView from './components/AnalyticsLeaderboardView';
import PitchSubmissionModal from './components/PitchSubmissionModal';
import StoryDetailDrawer from './components/StoryDetailDrawer';

export default function App() {
  const [stories, setStories] = useState(INITIAL_STORIES);
  const [activeRole, setActiveRole] = useState('reporter');
  const [activeNav, setActiveNav] = useState('pipeline');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [pitchModalOpen, setPitchModalOpen] = useState(false);
  const [drawerState, setDrawerState] = useState({
    masterId: null,
    tab: 'chat',
    chatTeam: 'WEB',
  });

  const [livePulseEnabled, setLivePulseEnabled] = useState(true);
  const [toast, setToast] = useState(null);
  const [istClock, setIstClock] = useState('');
  const toastTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Live IST Broadcast Clock
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setIstClock(
        now.toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }) + ' IST'
      );
    };
    updateClock();
    const id = setInterval(updateClock, 1000);
    return () => clearInterval(id);
  }, []);

  // Simulated Live Analytics Telemetry Tick
  useEffect(() => {
    if (!livePulseEnabled) return undefined;
    const id = setInterval(() => {
      setStories((prev) =>
        prev.map((story) => {
          const hasPublished = story.subIds.some((s) => s.status === 'Published');
          if (!hasPublished) return story;
          return {
            ...story,
            subIds: story.subIds.map((sub) => {
              if (sub.status !== 'Published') return sub;
              if (sub.platform === 'WEB') {
                return {
                  ...sub,
                  metrics: {
                    ...sub.metrics,
                    pageviews: (sub.metrics.pageviews || 0) + Math.floor(Math.random() * 45 + 12),
                  },
                };
              }
              if (sub.platform === 'TV') {
                return {
                  ...sub,
                  metrics: {
                    ...sub.metrics,
                    views: (sub.metrics.views || 0) + Math.floor(Math.random() * 65 + 18),
                  },
                };
              }
              return {
                ...sub,
                metrics: {
                  ...sub.metrics,
                  reach: (sub.metrics.reach || 0) + Math.floor(Math.random() * 110 + 30),
                  shares: (sub.metrics.shares || 0) + (Math.random() > 0.55 ? Math.floor(Math.random() * 5 + 1) : 0),
                },
              };
            }),
          };
        })
      );
    }, 3500);
    return () => clearInterval(id);
  }, [livePulseEnabled]);

  const showToast = (message) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3600);
  };

  // Auto-generate next sequential Master Pitch ID (e.g., NDTV-1045)
  const nextMasterId = useMemo(() => {
    const maxNum = stories.reduce((max, s) => {
      const n = parseInt((s.masterId || '').replace('NDTV-', ''), 10);
      return Number.isNaN(n) ? max : Math.max(max, n);
    }, 1044);
    return `NDTV-${maxNum + 1}`;
  }, [stories]);

  const pendingCount = useMemo(
    () =>
      stories.filter(
        (s) => s.editorialStatus === 'pending' || s.editorialStatus === 'revision_requested'
      ).length,
    [stories]
  );

  const activeSubCount = useMemo(
    () =>
      stories
        .filter((s) => s.editorialStatus === 'approved')
        .reduce(
          (sum, s) => sum + s.subIds.filter((sub) => sub.status !== 'Published').length,
          0
        ),
    [stories]
  );

  const selectedStory = useMemo(
    () => stories.find((s) => s.masterId === drawerState.masterId) || null,
    [stories, drawerState.masterId]
  );

  const handleRoleSwitch = (roleId) => {
    setActiveRole(roleId);
    if (roleId === 'editorial_head') {
      setActiveNav('gatekeeping');
    } else if (roleId === 'desk_editor') {
      setActiveNav('desk');
    } else {
      setActiveNav('pipeline');
    }
  };

  const handleOpenStory = (masterId, tab = 'chat', chatTeam) => {
    const target = stories.find((s) => s.masterId === masterId);
    const defaultTeam = chatTeam || target?.targetPlatforms?.[0] || 'WEB';
    setDrawerState({ masterId, tab, chatTeam: defaultTeam });
  };

  // Module 1: Pitch Submission
  const handleSubmitPitch = (payload) => {
    const newStory = {
      masterId: nextMasterId,
      headline: payload.headline,
      angle: payload.angle,
      beat: payload.beat,
      priority: payload.priority,
      reporter: payload.reporter,
      bureau: payload.bureau,
      targetPlatforms: payload.targetPlatforms,
      editorialStatus: 'pending',
      editorialNote: '',
      assetsFiled: false,
      createdAt: new Date().toISOString(),
      approvedAt: null,
      subIds: [],
      scriptContent: '',
      vaultFiles: [],
      breakingUpdates: [],
      deskChat: { WEB: [], TV: [], SOC: [] },
    };
    setStories((prev) => [newStory, ...prev]);
    setActiveNav('pipeline');
    showToast(`Submitted ${newStory.masterId} to Editorial Gatekeeping (Red light).`);
  };

  // Module 2: Editorial Gatekeeping Actions
  const handleApproveStory = (masterId) => {
    setStories((prev) =>
      prev.map((s) => {
        if (s.masterId !== masterId) return s;
        const subIds = createPlatformSubIds(s.masterId, s.targetPlatforms, s.subIds);
        return {
          ...s,
          editorialStatus: 'approved',
          approvedAt: new Date().toISOString(),
          editorialNote:
            s.editorialNote && s.editorialStatus === 'revision_requested'
              ? `Revision cleared · ${s.editorialNote}`
              : s.editorialNote || 'Cleared by Editorial Head for multi-desk production.',
          subIds,
        };
      })
    );
    showToast(`${masterId} approved! Platform Sub-IDs generated (Yellow light).`);
  };

  const handleRequestRevision = (masterId, note) => {
    setStories((prev) =>
      prev.map((s) =>
        s.masterId === masterId
          ? { ...s, editorialStatus: 'revision_requested', editorialNote: note }
          : s
      )
    );
    showToast(`Revision requested on ${masterId} with mandatory editorial note.`);
  };

  const handleRejectStory = (masterId, reason) => {
    setStories((prev) =>
      prev.map((s) =>
        s.masterId === masterId
          ? { ...s, editorialStatus: 'rejected', editorialNote: reason }
          : s
      )
    );
    showToast(`${masterId} marked Rejected.`);
  };

  const handleResubmitRevision = (masterId, headline, angle) => {
    setStories((prev) =>
      prev.map((s) =>
        s.masterId === masterId
          ? {
              ...s,
              headline: headline.trim() || s.headline,
              angle: angle.trim() || s.angle,
              editorialStatus: 'pending',
            }
          : s
      )
    );
    showToast(`${masterId} revised and resubmitted to Editorial Head.`);
  };

  // Module 4: Contextual Desk Chat
  const handleSendChatMessage = (masterId, teamCode, msg) => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')} IST`;
    setStories((prev) =>
      prev.map((s) => {
        if (s.masterId !== masterId) return s;
        const current = s.deskChat?.[teamCode] || [];
        return {
          ...s,
          deskChat: {
            ...s.deskChat,
            [teamCode]: [
              ...current,
              {
                id: `msg-${Date.now()}`,
                sender: msg.sender,
                role: msg.role,
                time: timeStr,
                text: msg.text,
              },
            ],
          },
        };
      })
    );
  };

  // Module 5: Media & Script Vault
  const handleSaveScript = (masterId, scriptContent) => {
    setStories((prev) =>
      prev.map((s) => (s.masterId === masterId ? { ...s, scriptContent } : s))
    );
    showToast(`Script saved to ${masterId} Vault.`);
  };

  const handleToggleAssetsFiled = (masterId) => {
    setStories((prev) =>
      prev.map((s) => {
        if (s.masterId !== masterId) return s;
        const nextFiled = !s.assetsFiled;
        const updated = { ...s, assetsFiled: nextFiled };
        if (getTrafficLight(updated).light === 'green') {
          showToast(`${masterId} is now GREEN — Assets filed & all Desk links live!`);
        } else {
          showToast(
            nextFiled
              ? `${masterId} assets marked Filed.`
              : `${masterId} assets marked Pending.`
          );
        }
        return updated;
      })
    );
  };

  const handleAddVaultFile = (masterId, fileObj) => {
    setStories((prev) =>
      prev.map((s) =>
        s.masterId === masterId
          ? { ...s, vaultFiles: [...(s.vaultFiles || []), fileObj] }
          : s
      )
    );
    showToast(`Uploaded ${fileObj.name} to ${masterId} Vault.`);
  };

  const handleRemoveVaultFile = (masterId, fileId) => {
    setStories((prev) =>
      prev.map((s) =>
        s.masterId === masterId
          ? {
              ...s,
              vaultFiles: (s.vaultFiles || []).filter((f) => f.id !== fileId),
            }
          : s
      )
    );
  };

  // Module 6: Desk Sub-ID Status & Link Drop
  const handleUpdateSubStatus = (masterId, subId, nextStatus) => {
    setStories((prev) =>
      prev.map((s) => {
        if (s.masterId !== masterId) return s;
        return {
          ...s,
          subIds: s.subIds.map((sub) => {
            if (sub.subId !== subId) return sub;
            const metrics =
              nextStatus === 'Published' && !sub.publishedUrl
                ? createInitialMetrics(sub.platform, true)
                : sub.metrics;
            return { ...sub, status: nextStatus, metrics };
          }),
        };
      })
    );
  };

  const handleDropSubLink = (masterId, subId, url) => {
    setStories((prev) =>
      prev.map((s) => {
        if (s.masterId !== masterId) return s;
        const nextSubs = s.subIds.map((sub) => {
          if (sub.subId !== subId) return sub;
          const hadMetrics =
            (sub.metrics?.pageviews || 0) +
              (sub.metrics?.views || 0) +
              (sub.metrics?.reach || 0) >
            0;
          return {
            ...sub,
            status: 'Published',
            publishedUrl: url,
            publishedAt: new Date().toISOString(),
            metrics: hadMetrics ? sub.metrics : createInitialMetrics(sub.platform, true),
          };
        });
        const updated = { ...s, subIds: nextSubs };
        if (getTrafficLight(updated).light === 'green') {
          showToast(`${subId} link live! ${masterId} has turned GREEN.`);
        } else {
          showToast(`Live URL dropped for ${subId}.`);
        }
        return updated;
      })
    );
  };

  // Breaking Update on Green Story (keeps Green status untouched)
  const handlePushBreakingUpdate = (masterId, { author, text }) => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')} IST`;
    setStories((prev) =>
      prev.map((s) =>
        s.masterId === masterId
          ? {
              ...s,
              breakingUpdates: [
                { id: `bu-${Date.now()}`, timestamp: timeStr, author, text },
                ...(s.breakingUpdates || []),
              ],
            }
          : s
      )
    );
    showToast(`Breaking update pushed to ${masterId} (Green status retained).`);
  };

  const activeRoleMeta = ROLES.find((r) => r.id === activeRole) || ROLES[0];

  const navItems = [
    { id: 'pipeline', label: 'Master Pipeline', icon: LayoutDashboard },
    {
      id: 'gatekeeping',
      label: 'Editorial Gatekeeping',
      icon: ShieldCheck,
      badge: pendingCount || null,
      badgeRed: true,
    },
    {
      id: 'desk',
      label: 'Desk Production & Links',
      icon: Layers,
      badge: activeSubCount || null,
    },
    { id: 'vault', label: 'Media & Script Vault', icon: FolderLock },
    { id: 'analytics', label: 'Live Analytics & ROI', icon: BarChart3 },
  ];

  return (
    <div className="flex min-h-screen bg-[#F5F6F8] text-[#121212]">
      {/* Mobile Sidebar Backdrop */}
      {mobileSidebarOpen && (
        <div
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
        />
      )}

      {/* Dark Charcoal Sidebar (#121212) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-neutral-800 bg-[#121212] text-white transition-transform lg:static lg:translate-x-0 ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Identity */}
        <div className="flex items-center justify-between border-b border-neutral-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 items-center justify-center rounded bg-[#E31E24] px-2.5 font-black tracking-tighter text-white">
              NDTV
            </div>
            <div>
              <div className="text-xs font-extrabold tracking-wider text-white">
                NRCS WORKFLOW
              </div>
              <div className="flex items-center gap-1 text-[10px] font-semibold text-neutral-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                NEW DELHI · CONVERGENCE
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            className="rounded p-1 text-neutral-400 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 px-3 py-4">
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-widest text-neutral-500">
            Newsroom Modules
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveNav(item.id);
                  setMobileSidebarOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-xs font-bold transition ${
                  active
                    ? 'bg-[#E31E24] text-white shadow-sm'
                    : 'text-neutral-300 hover:bg-neutral-800/80 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </span>
                {item.badge !== null && item.badge !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-extrabold ${
                      active
                        ? 'bg-white text-[#E31E24]'
                        : item.badgeRed
                        ? 'bg-[#E31E24] text-white'
                        : 'bg-neutral-700 text-neutral-200'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Active Role Profile Footer */}
        <div className="border-t border-neutral-800 p-4">
          <div className="rounded-lg bg-neutral-900 p-3">
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#E31E24]">
              <UserCheck className="h-3.5 w-3.5" />
              Active Desk Persona
            </div>
            <div className="mt-1 text-xs font-bold text-white">{activeRoleMeta.user}</div>
            <div className="text-[11px] text-neutral-400">{activeRoleMeta.title}</div>
            <div className="mt-1 font-mono text-[10px] text-neutral-500">
              {activeRoleMeta.bureau}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Broadcast Bar (#121212) */}
        <header className="sticky top-0 z-20 border-b border-neutral-800 bg-[#121212] px-4 py-3 text-white sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                className="rounded-lg p-1.5 text-neutral-300 hover:bg-neutral-800 lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="hidden items-center gap-2 sm:flex">
                <Radio className="h-4 w-4 text-[#E31E24] animate-pulse" />
                <span className="font-mono text-xs font-bold tracking-wider text-neutral-300 tabular-nums">
                  {istClock}
                </span>
              </div>
            </div>

            {/* Role-Switcher Toggle */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 rounded-lg border border-neutral-700 bg-neutral-900 p-1">
                <span className="hidden px-2 text-[10px] font-bold uppercase tracking-wider text-neutral-400 md:inline">
                  View As:
                </span>
                {ROLES.map((role) => {
                  const selected = activeRole === role.id;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => handleRoleSwitch(role.id)}
                      className={`rounded-md px-3 py-1 text-xs font-bold transition ${
                        selected
                          ? 'bg-[#E31E24] text-white shadow-sm'
                          : 'text-neutral-300 hover:bg-neutral-800 hover:text-white'
                      }`}
                    >
                      {role.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setPitchModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#E31E24] px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#B9161B]"
              >
                <Plus className="h-4 w-4" />
                <span>New Pitch</span>
              </button>
            </div>
          </div>
        </header>

        {/* Toast Notification */}
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-neutral-700 bg-[#121212] px-4 py-3 text-xs font-semibold text-white shadow-xl">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{toast}</span>
          </div>
        )}

        {/* Active Workspace View */}
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          {activeNav === 'pipeline' && (
            <NewsroomPipelineView
              stories={stories}
              activeRole={activeRole}
              onOpenPitchModal={() => setPitchModalOpen(true)}
              onOpenStory={handleOpenStory}
            />
          )}

          {activeNav === 'gatekeeping' && (
            <EditorialGatekeepingView
              stories={stories}
              activeRole={activeRole}
              onSwitchRole={handleRoleSwitch}
              onApprove={handleApproveStory}
              onRequestRevision={handleRequestRevision}
              onReject={handleRejectStory}
              onOpenStory={handleOpenStory}
            />
          )}

          {activeNav === 'desk' && (
            <DeskProductionView
              stories={stories}
              onUpdateSubStatus={handleUpdateSubStatus}
              onDropSubLink={handleDropSubLink}
              onOpenStory={handleOpenStory}
            />
          )}

          {activeNav === 'vault' && (
            <VaultOverviewView stories={stories} onOpenStory={handleOpenStory} />
          )}

          {activeNav === 'analytics' && (
            <AnalyticsLeaderboardView
              stories={stories}
              livePulseEnabled={livePulseEnabled}
              onToggleLivePulse={() => setLivePulseEnabled((v) => !v)}
              onOpenStory={handleOpenStory}
            />
          )}
        </main>
      </div>

      {/* Pitch Submission Modal */}
      <PitchSubmissionModal
        isOpen={pitchModalOpen}
        onClose={() => setPitchModalOpen(false)}
        nextMasterId={nextMasterId}
        onSubmitPitch={handleSubmitPitch}
      />

      {/* Slide-Over Master Story Drawer */}
      <StoryDetailDrawer
        story={selectedStory}
        initialTab={drawerState.tab}
        initialChatTeam={drawerState.chatTeam}
        activeRole={activeRole}
        onClose={() => setDrawerState((prev) => ({ ...prev, masterId: null }))}
        onSendChatMessage={handleSendChatMessage}
        onSaveScript={handleSaveScript}
        onToggleAssetsFiled={handleToggleAssetsFiled}
        onAddVaultFile={handleAddVaultFile}
        onRemoveVaultFile={handleRemoveVaultFile}
        onPushBreakingUpdate={handlePushBreakingUpdate}
        onResubmitRevision={handleResubmitRevision}
        onDropSubLink={handleDropSubLink}
      />
    </div>
  );
}

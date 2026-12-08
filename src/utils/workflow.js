export const BEATS = ['Politics', 'Business', 'Tech', 'Sports', 'Entertainment'];

export const PLATFORMS = {
  WEB: {
    code: 'WEB',
    label: 'Web',
    teamName: 'Web Team',
    deskName: 'NDTV.com Digital Desk',
    linkLabel: 'Web Article URL',
    linkPlaceholder: 'https://www.ndtv.com/india-news/...',
    formatSpec: 'SEO Headline <= 65 chars | Hero 16:9 (1200x675) | Structured Web Copy + Tags',
    metricsLabel: 'Pageviews & Avg. Time',
  },
  TV: {
    code: 'TV',
    label: 'TV',
    teamName: 'TV Team',
    deskName: 'Broadcast & YouTube Desk',
    linkLabel: 'YouTube / Broadcast URL',
    linkPlaceholder: 'https://www.youtube.com/watch?v=...',
    formatSpec: '16:9 Broadcast HD (1920x1080) | Anchor Intro + VO <= 3:00 | Lower-Third Astons',
    metricsLabel: 'YouTube Views & Retention',
  },
  SOC: {
    code: 'SOC',
    label: 'Social',
    teamName: 'Social Media Team',
    deskName: 'Reels & Social Desk',
    linkLabel: 'Instagram Reel / Post URL',
    linkPlaceholder: 'https://www.instagram.com/reel/...',
    formatSpec: '9:16 Vertical Video (1080x1920) | Reels Cut <= 90s | Hook Caption & Hashtags',
    metricsLabel: 'Instagram Reach & Shares',
  },
};

export const ROLES = [
  {
    id: 'reporter',
    label: 'Reporter',
    user: 'Aarav Sharma',
    title: 'Senior Political Correspondent',
    bureau: 'New Delhi Bureau',
  },
  {
    id: 'editorial_head',
    label: 'Editorial Head',
    user: 'Meera Deshmukh',
    title: 'Managing Editor — Gatekeeping',
    bureau: 'Central News Desk',
  },
  {
    id: 'desk_editor',
    label: 'Desk Editor',
    user: 'Rohan Verma',
    title: 'Multi-Platform Desk Lead',
    bureau: 'Convergence Hub',
  },
];

export const DESK_STATUS_ORDER = ['Queued', 'In Production', 'Ready', 'Published'];

/**
 * Compute Red / Yellow / Green traffic light for a Master Story.
 * - Red: Pending Editorial Approval, Needs Revision, or Rejected.
 * - Green: Approved, Reporter assets filed, and all assigned platform Sub-IDs published with links.
 *   (Breaking updates on a Green story append updates without resetting its Green light.)
 * - Yellow: Approved & In Production (awaiting assets or one/more desk links).
 */
export function getTrafficLight(story) {
  if (story.editorialStatus === 'pending') {
    return {
      light: 'red',
      code: 'PENDING',
      label: 'Pending Approval',
      detail: 'Awaiting Editorial Head review',
    };
  }
  if (story.editorialStatus === 'revision_requested') {
    return {
      light: 'red',
      code: 'REVISION',
      label: 'Needs Revision',
      detail: 'Editorial note requires reporter update',
    };
  }
  if (story.editorialStatus === 'rejected') {
    return {
      light: 'red',
      code: 'REJECTED',
      label: 'Rejected',
      detail: 'Closed by Editorial Head',
    };
  }

  const allPublished =
    story.subIds.length > 0 &&
    story.subIds.every((sub) => sub.status === 'Published' && Boolean(sub.publishedUrl));

  if (story.assetsFiled && allPublished) {
    return {
      light: 'green',
      code: 'LIVE',
      label: 'Live & Published',
      detail: 'Assets filed & all desk links live',
    };
  }

  return {
    light: 'yellow',
    code: 'PRODUCTION',
    label: 'In Production',
    detail: story.assetsFiled
      ? 'Assets filed — awaiting remaining desk links'
      : 'Approved — awaiting reporter vault assets & desk links',
  };
}

/**
 * Generate linked platform Sub-IDs (e.g., NDTV-1042-WEB) upon editorial approval.
 */
export function createPlatformSubIds(masterId, targetPlatforms, existingSubIds = []) {
  const existingByPlatform = new Map(existingSubIds.map((s) => [s.platform, s]));
  const deskEditors = {
    WEB: 'Ananya Iyer',
    TV: 'Rohan Verma',
    SOC: 'Zoya Khan',
  };

  return targetPlatforms.map((platform) => {
    const existing = existingByPlatform.get(platform);
    if (existing) return existing;
    return {
      subId: `${masterId}-${platform}`,
      platform,
      status: 'Queued',
      assignedEditor: deskEditors[platform] || 'Desk Editor',
      publishedUrl: '',
      publishedAt: null,
      metrics: createInitialMetrics(platform, false),
    };
  });
}

export function createInitialMetrics(platform, seeded = true) {
  if (!seeded) {
    if (platform === 'WEB') return { pageviews: 0, avgTimeSec: 0 };
    if (platform === 'TV') return { views: 0, retentionPct: 0 };
    return { reach: 0, shares: 0 };
  }
  if (platform === 'WEB') {
    return {
      pageviews: 18400 + Math.floor(Math.random() * 24000),
      avgTimeSec: 132 + Math.floor(Math.random() * 85),
    };
  }
  if (platform === 'TV') {
    return {
      views: 26500 + Math.floor(Math.random() * 42000),
      retentionPct: Number((54 + Math.random() * 21).toFixed(1)),
    };
  }
  return {
    reach: 34000 + Math.floor(Math.random() * 55000),
    shares: 820 + Math.floor(Math.random() * 2400),
  };
}

export function formatCompactNumber(num) {
  if (num === null || num === undefined || Number.isNaN(num)) return '0';
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(2)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return String(Math.round(num));
}

export function formatDurationMMSS(seconds) {
  const safe = Math.max(0, Math.round(seconds || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function validateDeskUrl(platform, url) {
  const trimmed = (url || '').trim();
  if (!trimmed) return 'Please paste a published URL before dropping the link.';
  try {
    const parsed = new URL(trimmed);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return 'URL must start with https:// or http://';
    }
    const host = parsed.hostname.toLowerCase();
    if (platform === 'WEB' && !host.includes('ndtv')) {
      return 'Web Sub-ID requires an ndtv.com article URL (e.g. https://www.ndtv.com/...).';
    }
    if (platform === 'TV' && !host.includes('youtube.com') && !host.includes('youtu.be') && !host.includes('ndtv')) {
      return 'TV Sub-ID requires a YouTube or NDTV broadcast stream URL.';
    }
    if (platform === 'SOC' && !host.includes('instagram.com') && !host.includes('instagr.am')) {
      return 'Social Sub-ID requires an Instagram post or Reel URL (instagram.com).';
    }
    return '';
  } catch {
    return 'Enter a valid full URL including https://';
  }
}

export function computeStoryROI(story) {
  let score = 0;
  story.subIds.forEach((sub) => {
    if (sub.platform === 'WEB') {
      score += (sub.metrics.pageviews || 0) * 0.002 + (sub.metrics.avgTimeSec || 0) * 0.4;
    } else if (sub.platform === 'TV') {
      score += (sub.metrics.views || 0) * 0.0025 + (sub.metrics.retentionPct || 0) * 1.2;
    } else if (sub.platform === 'SOC') {
      score += (sub.metrics.reach || 0) * 0.0016 + (sub.metrics.shares || 0) * 0.12;
    }
  });
  return Math.round(score);
}

export function formatTimeAgo(isoString) {
  if (!isoString) return 'Just now';
  const diffMs = Date.now() - new Date(isoString).getTime();
  const mins = Math.max(0, Math.floor(diffMs / 60000));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  Activity,
  Award,
  Globe,
  Tv,
  Smartphone,
  TrendingUp,
  ExternalLink,
  SlidersHorizontal,
} from 'lucide-react';
import {
  BEATS,
  formatCompactNumber,
  formatDurationMMSS,
  getTrafficLight,
  computeStoryROI,
} from '../utils/workflow';
import { REPORTERS } from '../data/newsroomData';

const TIMEFRAME_MULTIPLIERS = {
  today: { label: 'Live Today', factor: 1 },
  '7d': { label: 'Last 7 Days', factor: 4.6 },
  '30d': { label: 'Last 30 Days', factor: 16.2 },
};

export default function AnalyticsLeaderboardView({
  stories,
  livePulseEnabled,
  onToggleLivePulse,
  onOpenStory,
}) {
  const [beatFilter, setBeatFilter] = useState('ALL');
  const [timeframe, setTimeframe] = useState('today');
  const [sortBy, setSortBy] = useState('roi');

  const factor = TIMEFRAME_MULTIPLIERS[timeframe].factor;

  // Gather all published Sub-IDs filtered by beat
  const filteredStories = useMemo(() => {
    return stories.filter((s) => (beatFilter === 'ALL' ? true : s.beat === beatFilter));
  }, [stories, beatFilter]);

  const publishedSubRows = useMemo(() => {
    return filteredStories.flatMap((story) =>
      story.subIds
        .filter((sub) => sub.status === 'Published')
        .map((sub) => ({
          story,
          sub,
        }))
    );
  }, [filteredStories]);

  // Aggregate KPI totals
  const kpis = useMemo(() => {
    let webPageviews = 0;
    let webTimeSum = 0;
    let webCount = 0;
    let ytViews = 0;
    let ytRetentionSum = 0;
    let ytCount = 0;
    let igReach = 0;
    let igShares = 0;

    publishedSubRows.forEach(({ sub }) => {
      if (sub.platform === 'WEB') {
        webPageviews += Math.round((sub.metrics.pageviews || 0) * factor);
        webTimeSum += sub.metrics.avgTimeSec || 0;
        webCount += 1;
      } else if (sub.platform === 'TV') {
        ytViews += Math.round((sub.metrics.views || 0) * factor);
        ytRetentionSum += sub.metrics.retentionPct || 0;
        ytCount += 1;
      } else if (sub.platform === 'SOC') {
        igReach += Math.round((sub.metrics.reach || 0) * factor);
        igShares += Math.round((sub.metrics.shares || 0) * factor);
      }
    });

    return {
      webPageviews,
      avgTimeSec: webCount ? Math.round(webTimeSum / webCount) : 0,
      ytViews,
      avgRetention: ytCount ? (ytRetentionSum / ytCount).toFixed(1) : '0.0',
      igReach,
      igShares,
      publishedCount: publishedSubRows.length,
    };
  }, [publishedSubRows, factor]);

  // Chart 1: Multi-Platform Output by Master Story
  const storyChartData = useMemo(() => {
    return filteredStories
      .filter((s) => s.subIds.some((sub) => sub.status === 'Published'))
      .map((s) => {
        const web = s.subIds.find((x) => x.platform === 'WEB');
        const tv = s.subIds.find((x) => x.platform === 'TV');
        const soc = s.subIds.find((x) => x.platform === 'SOC');
        return {
          id: s.masterId,
          headline: s.headline.slice(0, 32) + '...',
          Web: Math.round(((web?.metrics?.pageviews || 0) * factor) / 1000),
          YouTube: Math.round(((tv?.metrics?.views || 0) * factor) / 1000),
          Instagram: Math.round(((soc?.metrics?.reach || 0) * factor) / 1000),
        };
      });
  }, [filteredStories, factor]);

  // Chart 2: Beat Performance Area/Bar Trend
  const beatChartData = useMemo(() => {
    return BEATS.map((beat) => {
      const beatStories = stories.filter((s) => s.beat === beat);
      let webK = 0;
      let tvK = 0;
      let socK = 0;
      beatStories.forEach((s) => {
        s.subIds.forEach((sub) => {
          if (sub.status !== 'Published') return;
          if (sub.platform === 'WEB') webK += ((sub.metrics.pageviews || 0) * factor) / 1000;
          if (sub.platform === 'TV') tvK += ((sub.metrics.views || 0) * factor) / 1000;
          if (sub.platform === 'SOC') socK += ((sub.metrics.reach || 0) * factor) / 1000;
        });
      });
      return {
        beat,
        Web: Math.round(webK),
        YouTube: Math.round(tvK),
        Instagram: Math.round(socK),
      };
    });
  }, [stories, factor]);

  // Reporter Performance Leaderboard
  const leaderboard = useMemo(() => {
    const rows = REPORTERS.filter((r) => (beatFilter === 'ALL' ? true : r.beat === beatFilter)).map(
      (rep) => {
        const repStories = stories.filter((s) => s.reporter === rep.name);
        const liveGreenCount = repStories.filter(
          (s) => getTrafficLight(s).light === 'green'
        ).length;

        let webPv = 0;
        let webTimeSum = 0;
        let webN = 0;
        let ytViews = 0;
        let ytRetSum = 0;
        let ytN = 0;
        let igReach = 0;
        let igShares = 0;
        let baseRoi = 0;

        repStories.forEach((s) => {
          baseRoi += computeStoryROI(s);
          s.subIds.forEach((sub) => {
            if (sub.status !== 'Published') return;
            if (sub.platform === 'WEB') {
              webPv += Math.round((sub.metrics.pageviews || 0) * factor);
              webTimeSum += sub.metrics.avgTimeSec || 0;
              webN += 1;
            } else if (sub.platform === 'TV') {
              ytViews += Math.round((sub.metrics.views || 0) * factor);
              ytRetSum += sub.metrics.retentionPct || 0;
              ytN += 1;
            } else if (sub.platform === 'SOC') {
              igReach += Math.round((sub.metrics.reach || 0) * factor);
              igShares += Math.round((sub.metrics.shares || 0) * factor);
            }
          });
        });

        const roiScore = Math.round(baseRoi * (timeframe === 'today' ? 1 : factor * 0.65));

        return {
          ...rep,
          totalStories: repStories.length,
          liveGreenCount,
          webPv,
          avgTimeSec: webN ? Math.round(webTimeSum / webN) : 0,
          ytViews,
          avgRetention: ytN ? Number((ytRetSum / ytN).toFixed(1)) : 0,
          igReach,
          igShares,
          roiScore,
        };
      }
    );

    return rows.sort((a, b) => {
      if (sortBy === 'web') return b.webPv - a.webPv;
      if (sortBy === 'youtube') return b.ytViews - a.ytViews;
      if (sortBy === 'instagram') return b.igReach - a.igReach;
      if (sortBy === 'live') return b.liveGreenCount - a.liveGreenCount;
      return b.roiScore - a.roiScore;
    });
  }, [stories, beatFilter, factor, timeframe, sortBy]);

  return (
    <div className="space-y-6">
      {/* Header + Live Monitor Controls */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#E31E24] text-white">
              <TrendingUp className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-[#121212]">
                Reporter Scorecard &amp; Live Sub-ID Analytics
              </h2>
              <p className="text-xs text-slate-500">
                Real-time telemetry across Web (-WEB), YouTube (-TV), and Instagram (-SOC) rolled up to Reporter ROI.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleLivePulse}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
              livePulseEnabled
                ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                : 'border-slate-300 bg-white text-slate-600'
            }`}
          >
            <Activity className={`h-3.5 w-3.5 ${livePulseEnabled ? 'animate-pulse' : ''}`} />
            Live Pulse: {livePulseEnabled ? 'ON' : 'PAUSED'}
          </button>

          <select
            value={beatFilter}
            onChange={(e) => setBeatFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#121212] focus:border-[#E31E24] focus:outline-none"
          >
            <option value="ALL">All Beats</option>
            {BEATS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <div className="flex rounded-lg border border-slate-200 bg-[#F5F6F8] p-0.5">
            {Object.entries(TIMEFRAME_MULTIPLIERS).map(([key, cfg]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTimeframe(key)}
                className={`rounded-md px-2.5 py-1 text-xs font-bold transition ${
                  timeframe === key
                    ? 'bg-[#121212] text-white'
                    : 'text-slate-600 hover:text-[#121212]'
                }`}
              >
                {cfg.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3 Platform KPI Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Globe className="h-4 w-4 text-[#E31E24]" />
              Web Output (-WEB)
            </span>
            <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600">
              ndtv.com
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div>
              <div className="font-mono text-2xl font-extrabold text-[#121212] tabular-nums">
                {formatCompactNumber(kpis.webPageviews)}
              </div>
              <div className="text-xs text-slate-500">Total Pageviews</div>
            </div>
            <div className="text-right">
              <div className="font-mono text-lg font-bold text-emerald-600 tabular-nums">
                {formatDurationMMSS(kpis.avgTimeSec)}
              </div>
              <div className="text-xs text-slate-500">Avg. Time on Page</div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Tv className="h-4 w-4 text-[#E31E24]" />
              YouTube / TV (-TV)
            </span>
            <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600">
              NDTV 24x7 YT
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div>
              <div className="font-mono text-2xl font-extrabold text-[#121212] tabular-nums">
                {formatCompactNumber(kpis.ytViews)}
              </div>
              <div className="text-xs text-slate-500">Video Views</div>
            </div>
            <div className="text-right">
              <div className="font-mono text-lg font-bold text-emerald-600 tabular-nums">
                {kpis.avgRetention}%
              </div>
              <div className="text-xs text-slate-500">Avg. Retention</div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Smartphone className="h-4 w-4 text-[#E31E24]" />
              Instagram (-SOC)
            </span>
            <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600">
              Reels &amp; Social
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div>
              <div className="font-mono text-2xl font-extrabold text-[#121212] tabular-nums">
                {formatCompactNumber(kpis.igReach)}
              </div>
              <div className="text-xs text-slate-500">Total Reach</div>
            </div>
            <div className="text-right">
              <div className="font-mono text-lg font-bold text-emerald-600 tabular-nums">
                {formatCompactNumber(kpis.igShares)}
              </div>
              <div className="text-xs text-slate-500">Reels Shares</div>
            </div>
          </div>
        </div>
      </div>

      {/* Recharts Visualizations */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Story Sub-ID Output Chart */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#121212]">
                Cross-Platform Output by Master Pitch ID (in K)
              </h3>
              <p className="text-xs text-slate-500">
                Web Pageviews vs. YouTube Views vs. Instagram Reach
              </p>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={storyChartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="id" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Web" fill="#121212" radius={[4, 4, 0, 0]} />
                <Bar dataKey="YouTube" fill="#E31E24" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Instagram" fill="#F59E0B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Beat Performance Area Chart */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#121212]">
                Beat-Wise Audience Volume Comparison (in K)
              </h3>
              <p className="text-xs text-slate-500">
                Combined platform reach across Politics, Business, Tech, Sports &amp; Entertainment
              </p>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={beatChartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="beat" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="Instagram"
                  stackId="1"
                  stroke="#F59E0B"
                  fill="#FDE68A"
                />
                <Area
                  type="monotone"
                  dataKey="YouTube"
                  stackId="1"
                  stroke="#E31E24"
                  fill="#FCA5A5"
                />
                <Area
                  type="monotone"
                  dataKey="Web"
                  stackId="1"
                  stroke="#121212"
                  fill="#CBD5E1"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Filterable Reporter Performance Leaderboard */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-[#E31E24]" />
            <div>
              <h3 className="text-sm font-bold text-[#121212]">
                Reporter Performance Leaderboard (ROI Roll-Up)
              </h3>
              <p className="text-xs text-slate-500">
                Composite score weighted by Web dwell time, YouTube retention, and Reels shares
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
            <span className="text-xs font-semibold text-slate-500">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-[#121212] focus:border-[#E31E24] focus:outline-none"
            >
              <option value="roi">Composite ROI Score</option>
              <option value="web">Web Pageviews</option>
              <option value="youtube">YouTube Views</option>
              <option value="instagram">Instagram Reach</option>
              <option value="live">Stories Live (Green)</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-[#F5F6F8] text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Rank &amp; Reporter</th>
                <th className="px-4 py-3">Beat / Bureau</th>
                <th className="px-4 py-3 text-right">Stories (Live)</th>
                <th className="px-4 py-3 text-right">Web PVs / Avg Time</th>
                <th className="px-4 py-3 text-right">YouTube Views / Ret.</th>
                <th className="px-4 py-3 text-right">IG Reach / Shares</th>
                <th className="px-5 py-3 text-right">ROI Index</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {leaderboard.map((row, idx) => (
                <tr key={row.id} className="hover:bg-slate-50/80">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-extrabold ${
                          idx === 0
                            ? 'bg-[#E31E24] text-white'
                            : idx === 1
                            ? 'bg-[#121212] text-white'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <div>
                        <div className="font-bold text-[#121212]">{row.name}</div>
                        <div className="text-[11px] text-slate-500">{row.role}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                      {row.beat}
                    </span>
                    <div className="mt-0.5 text-[11px] text-slate-400">{row.bureau}</div>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono tabular-nums">
                    <span className="font-bold text-[#121212]">{row.totalStories}</span>{' '}
                    <span className="text-emerald-600">({row.liveGreenCount} Green)</span>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono tabular-nums">
                    <div className="font-bold text-[#121212]">
                      {formatCompactNumber(row.webPv)}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {formatDurationMMSS(row.avgTimeSec)} avg
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono tabular-nums">
                    <div className="font-bold text-[#121212]">
                      {formatCompactNumber(row.ytViews)}
                    </div>
                    <div className="text-[11px] text-slate-500">{row.avgRetention}% ret.</div>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono tabular-nums">
                    <div className="font-bold text-[#121212]">
                      {formatCompactNumber(row.igReach)}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {formatCompactNumber(row.igShares)} shares
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <span className="inline-flex items-center rounded-md bg-red-50 px-2.5 py-1 font-mono text-xs font-extrabold text-[#E31E24] tabular-nums">
                      {row.roiScore.toLocaleString('en-IN')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sub-ID Granular Live Monitor Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h3 className="text-sm font-bold text-[#121212]">
            Live Published Sub-ID Monitor ({publishedSubRows.length})
          </h3>
          <p className="text-xs text-slate-500">
            Click any Master Pitch ID or live link to inspect desk chat, assets, or push breaking updates.
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          {publishedSubRows.map(({ story, sub }) => (
            <div
              key={sub.subId}
              className="flex flex-col justify-between gap-2 px-5 py-3 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenStory(story.masterId, 'subids')}
                    className="rounded bg-[#121212] px-2 py-0.5 font-mono text-[11px] font-bold text-white hover:bg-[#E31E24]"
                  >
                    {sub.subId}
                  </button>
                  <span className="text-xs font-semibold text-[#121212] truncate">
                    {story.headline}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-3 text-[11px] text-slate-500">
                  <span>Reporter: {story.reporter}</span>
                  <span>Desk Lead: {sub.assignedEditor}</span>
                  <a
                    href={sub.publishedUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-emerald-700 hover:underline"
                  >
                    <ExternalLink className="h-3 w-3" />
                    Published URL
                  </a>
                </div>
              </div>

              <div className="shrink-0 font-mono text-xs font-bold text-[#121212] tabular-nums">
                {sub.platform === 'WEB' &&
                  `${formatCompactNumber(Math.round(sub.metrics.pageviews * factor))} PVs · ${formatDurationMMSS(
                    sub.metrics.avgTimeSec
                  )}`}
                {sub.platform === 'TV' &&
                  `${formatCompactNumber(Math.round(sub.metrics.views * factor))} Views · ${
                    sub.metrics.retentionPct
                  }% Ret`}
                {sub.platform === 'SOC' &&
                  `${formatCompactNumber(Math.round(sub.metrics.reach * factor))} Reach · ${formatCompactNumber(
                    Math.round(sub.metrics.shares * factor)
                  )} Shares`}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

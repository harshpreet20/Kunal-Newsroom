import React from 'react';
import { Flame, CheckCircle2, Clock, AlertTriangle, XCircle } from 'lucide-react';
import { getTrafficLight } from '../utils/workflow';

export function TrafficLightBadge({ story, compact = false }) {
  const status = getTrafficLight(story);

  const styles = {
    red: {
      wrapper: 'bg-red-50 text-red-700 border-red-200',
      dot: 'bg-red-600',
      icon: status.code === 'REJECTED' ? XCircle : AlertTriangle,
    },
    yellow: {
      wrapper: 'bg-amber-50 text-amber-800 border-amber-200',
      dot: 'bg-amber-500',
      icon: Clock,
    },
    green: {
      wrapper: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      dot: 'bg-emerald-600',
      icon: CheckCircle2,
    },
  }[status.light];

  const Icon = styles.icon;

  return (
    <span
      title={status.detail}
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      } ${styles.wrapper}`}
    >
      <span className={`h-2 w-2 rounded-full ${styles.dot} ${status.light === 'green' ? 'animate-pulse' : ''}`} />
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{status.label}</span>
    </span>
  );
}

export function PriorityBadge({ priority }) {
  if (priority === 'Breaking') {
    return (
      <span className="inline-flex items-center gap-1 rounded bg-[#E31E24] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
        <Flame className="h-3 w-3" />
        Breaking
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
      Regular
    </span>
  );
}

export function DeskProgressPills({ subIds }) {
  if (!subIds || subIds.length === 0) {
    return (
      <span className="text-xs italic text-slate-400">
        No platform Sub-IDs assigned yet
      </span>
    );
  }

  const statusColor = (status) => {
    switch (status) {
      case 'Published':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Ready':
        return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'In Production':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      default:
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  const dotColor = (status) => {
    switch (status) {
      case 'Published':
        return 'bg-emerald-500';
      case 'Ready':
        return 'bg-sky-500';
      case 'In Production':
        return 'bg-amber-500';
      default:
        return 'bg-slate-400';
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {subIds.map((sub) => (
        <span
          key={sub.subId}
          className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium ${statusColor(
            sub.status
          )}`}
          title={`${sub.subId} • ${sub.assignedEditor}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${dotColor(sub.status)}`} />
          <span className="font-mono font-semibold">{sub.platform}</span>
          <span className="opacity-75">· {sub.status}</span>
        </span>
      ))}
    </div>
  );
}

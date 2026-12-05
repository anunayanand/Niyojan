'use client';

import React from 'react';
import { Calendar, CheckCircle2, Clock, XCircle, Coffee } from 'lucide-react';
import { useDemoStore } from '@/lib/demo-store';
import { DEMO_SAMPLE_DATES } from '@/data/demo-attendance';
import { formatDateDisplay, formatINRCompact } from '@/lib/formatters';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import type { AttendanceStatus } from '@/types/attendance';

const STATUS_OPTIONS: {
  value: AttendanceStatus;
  label: string;
  shortLabel: string;
  activeClass: string;
  dotClass: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    value: 'present',
    label: 'Present',
    shortLabel: 'P',
    activeClass: 'bg-[#16A36A] text-white border-[#16A36A] shadow-sm',
    dotClass: 'bg-[#16A36A]',
    icon: CheckCircle2,
  },
  {
    value: 'half_day',
    label: 'Half-Day',
    shortLabel: 'H',
    activeClass: 'bg-[#E99A27] text-white border-[#E99A27] shadow-sm',
    dotClass: 'bg-[#E99A27]',
    icon: Clock,
  },
  {
    value: 'absent',
    label: 'Absent',
    shortLabel: 'A',
    activeClass: 'bg-[#DC5252] text-white border-[#DC5252] shadow-sm',
    dotClass: 'bg-[#DC5252]',
    icon: XCircle,
  },
  {
    value: 'weekly_off',
    label: 'Weekly Off',
    shortLabel: 'WO',
    activeClass: 'bg-[#7B8496] text-white border-[#7B8496] shadow-sm',
    dotClass: 'bg-[#7B8496]',
    icon: Coffee,
  },
];

export function AttendanceCalendar() {
  const { workers, projects, attendance, selectedDate, setSelectedDate, markAttendance } =
    useDemoStore();

  const projectMap = new Map(projects.map((p) => [p.id, p]));

  const getWorkerStatus = (workerId: string): AttendanceStatus | undefined => {
    return attendance.find((a) => a.workerId === workerId && a.date === selectedDate)?.status;
  };

  const counts = workers.reduce(
    (acc, w) => {
      const status = getWorkerStatus(w.id);
      if (status === 'present') acc.present += 1;
      else if (status === 'half_day') acc.half_day += 1;
      else if (status === 'absent') acc.absent += 1;
      else if (status === 'weekly_off') acc.weekly_off += 1;
      else acc.unmarked += 1;
      return acc;
    },
    { present: 0, half_day: 0, absent: 0, weekly_off: 0, unmarked: 0 }
  );

  return (
    <div className="space-y-5">
      {/* Date Selector & Legend */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              <Calendar className="h-3.5 w-3.5" />
              <span>Select Attendance Date</span>
            </div>
            <p className="mt-1 text-sm text-[#7B8496]">
              Viewing <span className="font-semibold text-[#172033]">{formatDateDisplay(selectedDate)}</span>.
              Click any status pill to update live wage calculations.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {DEMO_SAMPLE_DATES.map((date) => {
              const isSelected = date === selectedDate;
              const d = new Date(date);
              const dayNum = d.toLocaleDateString('en-IN', { day: '2-digit' });
              const monthShort = d.toLocaleDateString('en-IN', { month: 'short' });
              const weekday = d.toLocaleDateString('en-IN', { weekday: 'short' });
              return (
                <button
                  key={date}
                  type="button"
                  onClick={() => setSelectedDate(date)}
                  className={`flex flex-col items-center rounded-xl border px-3.5 py-2 text-center transition-all ${
                    isSelected
                      ? 'border-[#2563EB] bg-[#2563EB] text-white shadow-sm'
                      : 'border-[#E8EDF5] bg-white text-[#172033] hover:border-[#4F83E9] hover:bg-[#F2F7FF]'
                  }`}
                >
                  <span
                    className={`text-[10px] font-medium uppercase ${
                      isSelected ? 'text-white/80' : 'text-[#7B8496]'
                    }`}
                  >
                    {weekday}
                  </span>
                  <span className="text-sm font-bold">
                    {dayNum} {monthShort}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Status Legend & Daily Summary */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E8EDF5] pt-4">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#7B8496]">
            {STATUS_OPTIONS.map((opt) => (
              <div key={opt.value} className="flex items-center gap-1.5">
                <span className={`h-2.5 w-2.5 rounded-full ${opt.dotClass}`} />
                <span className="font-medium text-[#172033]">{opt.label}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Badge variant="success">{counts.present} Present</Badge>
            <Badge variant="warning">{counts.half_day} Half-Day</Badge>
            <Badge variant="danger">{counts.absent} Absent</Badge>
            <Badge variant="neutral">{counts.weekly_off} Weekly Off</Badge>
          </div>
        </div>
      </Card>

      {/* Worker Attendance Rows */}
      <Card className="overflow-hidden">
        <div className="divide-y divide-[#E8EDF5]">
          {workers.map((worker) => {
            const currentStatus = getWorkerStatus(worker.id);
            const project = projectMap.get(worker.projectId);
            const dayEarning =
              currentStatus === 'present'
                ? worker.perDayWage
                : currentStatus === 'half_day'
                  ? worker.perDayWage * 0.5
                  : 0;

            return (
              <div
                key={worker.id}
                className="flex flex-col gap-3 p-4 transition-colors hover:bg-[#F7F9FD] sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-[#172033]">{worker.name}</span>
                    <span className="rounded bg-[#F2F7FF] px-1.5 py-0.5 text-[11px] font-medium text-[#2563EB]">
                      {worker.code}
                    </span>
                    {project && (
                      <span className="text-xs text-[#7B8496]">· {project.name}</span>
                    )}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#7B8496]">
                    <span>{worker.designation}</span>
                    <span>Rate: {formatINRCompact(worker.perDayWage)}/day</span>
                    <span className="font-medium text-[#173B70]">
                      Day Wage: {formatINRCompact(dayEarning)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {STATUS_OPTIONS.map((opt) => {
                    const isActive = currentStatus === opt.value;
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => markAttendance(worker.id, selectedDate, opt.value)}
                        aria-pressed={isActive}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-all ${
                          isActive
                            ? opt.activeClass
                            : 'border-[#E8EDF5] bg-white text-[#7B8496] hover:border-[#4F83E9] hover:text-[#172033]'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">{opt.label}</span>
                        <span className="sm:hidden">{opt.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

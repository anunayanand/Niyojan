'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface ConcentricBackdropProps {
  variant?: 'light' | 'dark';
  className?: string;
}

/**
 * Architectural concentric orbital rings used behind hero, finance, and CTA compositions.
 */
export function ConcentricBackdrop({ variant = 'light', className }: ConcentricBackdropProps) {
  const strokeColor = variant === 'dark' ? 'rgba(255,255,255,0.09)' : 'rgba(37,99,235,0.10)';
  const accentStroke = variant === 'dark' ? 'rgba(79,131,233,0.22)' : 'rgba(37,99,235,0.18)';

  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}
    >
      <svg
        viewBox="0 0 900 900"
        fill="none"
        className="absolute left-1/2 top-1/2 h-[760px] w-[760px] -translate-x-1/2 -translate-y-1/2 sm:h-[960px] sm:w-[960px]"
      >
        <circle cx="450" cy="450" r="140" stroke={accentStroke} strokeWidth="1" />
        <circle
          cx="450"
          cy="450"
          r="225"
          stroke={strokeColor}
          strokeWidth="1"
          strokeDasharray="4 8"
        />
        <circle cx="450" cy="450" r="310" stroke={strokeColor} strokeWidth="1" />
        <circle
          cx="450"
          cy="450"
          r="400"
          stroke={accentStroke}
          strokeWidth="1"
          strokeDasharray="2 10"
        />
        {/* Subtle orbital node dots */}
        <circle cx="450" cy="225" r="3.5" fill={accentStroke} />
        <circle cx="670" cy="540" r="3" fill={accentStroke} />
        <circle cx="215" cy="360" r="3" fill={accentStroke} />
      </svg>
    </div>
  );
}

interface AttendanceRingProps {
  present: number;
  halfDay: number;
  absent: number;
  size?: number;
  label?: string;
  className?: string;
}

/**
 * Precision concentric SVG ring showing daily attendance breakdown.
 */
export function AttendanceRing({
  present,
  halfDay,
  absent,
  size = 160,
  label = 'Present',
  className,
}: AttendanceRingProps) {
  const total = Math.max(present + halfDay + absent, 1);
  const presentPct = Math.round(((present + halfDay * 0.5) / total) * 100);

  const r1 = 62;
  const c1 = 2 * Math.PI * r1;
  const presentLen = (present / total) * c1;
  const halfLen = (halfDay / total) * c1;

  const r2 = 47;
  const c2 = 2 * Math.PI * r2;
  const absentLen = (absent / total) * c2;

  return (
    <div
      className={cn('relative inline-flex items-center justify-center', className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox="0 0 160 160" className="-rotate-90">
        {/* Outer track */}
        <circle cx="80" cy="80" r={r1} fill="none" stroke="#E8EDF5" strokeWidth="10" />
        {/* Present arc */}
        <motion.circle
          cx="80"
          cy="80"
          r={r1}
          fill="none"
          stroke="#16A36A"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${presentLen} ${c1}`}
          initial={{ strokeDashoffset: c1 }}
          whileInView={{ strokeDashoffset: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
        />
        {/* Half-day arc */}
        {halfDay > 0 && (
          <circle
            cx="80"
            cy="80"
            r={r1}
            fill="none"
            stroke="#E99A27"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={`${halfLen} ${c1}`}
            strokeDashoffset={-presentLen}
          />
        )}

        {/* Inner track */}
        <circle cx="80" cy="80" r={r2} fill="none" stroke="#F2F7FF" strokeWidth="7" />
        {/* Absent inner arc */}
        {absent > 0 && (
          <circle
            cx="80"
            cy="80"
            r={r2}
            fill="none"
            stroke="#DC5252"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={`${absentLen} ${c2}`}
          />
        )}
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-2xl font-bold tracking-tight text-navy">{presentPct}%</span>
        <span className="text-[11px] font-medium uppercase tracking-wider text-secondary-text">
          {label}
        </span>
      </div>
    </div>
  );
}

interface FinancialFlowRingsProps {
  billed: number;
  received: number;
  outstanding: number;
  size?: number;
  dark?: boolean;
}

/**
 * Nested concentric rings visualizing Company Billing -> Receipts -> Outstanding Receivables.
 */
export function FinancialFlowRings({
  billed,
  received,
  outstanding,
  size = 220,
  dark = true,
}: FinancialFlowRingsProps) {
  const safeBilled = Math.max(billed, 1);
  const receivedRatio = Math.min(received / safeBilled, 1);
  const outstandingRatio = Math.min(outstanding / safeBilled, 1);

  const trackColor = dark ? 'rgba(255,255,255,0.12)' : '#E8EDF5';

  const rings = [
    { r: 88, ratio: 1, color: '#4F83E9', label: 'Billed' },
    { r: 68, ratio: receivedRatio, color: '#16A36A', label: 'Received' },
    { r: 48, ratio: outstandingRatio, color: '#E99A27', label: 'Due' },
  ];

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox="0 0 220 220" className="-rotate-90">
        {rings.map((ring, idx) => {
          const circumference = 2 * Math.PI * ring.r;
          const dash = ring.ratio * circumference;
          return (
            <React.Fragment key={ring.label}>
              <circle
                cx="110"
                cy="110"
                r={ring.r}
                fill="none"
                stroke={trackColor}
                strokeWidth="10"
              />
              <motion.circle
                cx="110"
                cy="110"
                r={ring.r}
                fill="none"
                stroke={ring.color}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={`${dash} ${circumference}`}
                initial={{ strokeDashoffset: circumference }}
                whileInView={{ strokeDashoffset: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, delay: idx * 0.12, ease: 'easeOut' }}
              />
            </React.Fragment>
          );
        })}
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span
          className={cn(
            'text-xl font-bold tracking-tight',
            dark ? 'text-white' : 'text-navy'
          )}
        >
          {Math.round(receivedRatio * 100)}%
        </span>
        <span
          className={cn(
            'text-[10px] font-semibold uppercase tracking-wider',
            dark ? 'text-white/70' : 'text-secondary-text'
          )}
        >
          Collected
        </span>
      </div>
    </div>
  );
}

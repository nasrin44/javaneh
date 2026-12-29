import { toPersianDigits } from '../utils/dateUtils';

interface ProgressRingProps {
  completed: number;
  total: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  label?: string;
}

export function ProgressRing({
  completed,
  total,
  size = 84,
  strokeWidth = 7,
  color = 'var(--accent-primary)',
  trackColor = 'var(--bg-surface-soft)',
  label,
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = total > 0 ? Math.min(1, completed / total) : 0;
  const dashOffset = circumference * (1 - ratio);

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 0.4s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span
          className="text-lg font-bold leading-none tabular-nums"
          style={{ color: 'var(--text-primary)' }}
        >
          {toPersianDigits(completed)}/{toPersianDigits(total)}
        </span>
        {label && (
          <span
            className="mt-1 text-[10px] font-medium leading-none"
            style={{ color: 'var(--text-muted)' }}
          >
            {label}
          </span>
        )}
      </div>
    </div>
  );
}

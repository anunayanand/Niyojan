import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, {
  Path,
  Circle,
  Defs,
  LinearGradient,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { THEME } from '../src/constants/theme';
import { Card } from './Card';

// ========================
// 1. Donut Progress Chart
// ========================
interface DonutChartProps {
  percentage: number; // 0 to 100
  presentCount?: number;
  absentCount?: number;
  halfDayCount?: number;
  subtitle?: string;
  size?: number;
}

export const AttendanceDonutChart: React.FC<DonutChartProps> = ({
  percentage = 0,
  presentCount = 0,
  absentCount = 0,
  halfDayCount = 0,
  subtitle = 'This Month',
  size = 130,
}) => {
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (circumference * Math.min(percentage, 100)) / 100;

  return (
    <View style={styles.donutContainer}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size}>
          <Defs>
            <LinearGradient id="donutGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#2563EB" />
              <Stop offset="100%" stopColor="#16A36A" />
            </LinearGradient>
          </Defs>

          {/* Background Ring */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke="#EEF2F6"
            strokeWidth={strokeWidth}
            fill="transparent"
          />

          {/* Progress Arc */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke="url(#donutGradient)"
            strokeWidth={strokeWidth}
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            transform={`rotate(-90 ${center} ${center})`}
          />
        </Svg>

        {/* Center Label */}
        <View style={styles.donutCenter}>
          <Text style={styles.donutPercentage}>{Math.round(percentage)}%</Text>
          <Text style={styles.donutSub}>{subtitle}</Text>
        </View>
      </View>

      {/* Legend Breakdown */}
      <View style={styles.legendColumn}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: THEME.colors.success }]} />
          <Text style={styles.legendLabel}>Present</Text>
          <Text style={styles.legendValue}>{presentCount}</Text>
        </View>

        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: THEME.colors.warning }]} />
          <Text style={styles.legendLabel}>Half Day</Text>
          <Text style={styles.legendValue}>{halfDayCount}</Text>
        </View>

        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: THEME.colors.danger }]} />
          <Text style={styles.legendLabel}>Absent</Text>
          <Text style={styles.legendValue}>{absentCount}</Text>
        </View>
      </View>
    </View>
  );
};

// ========================
// 2. Smooth Line Chart
// ========================
interface DataPoint {
  label: string;
  value: number;
}

interface LineChartProps {
  data: DataPoint[];
  height?: number;
  lineColor?: string;
  gradientStart?: string;
  gradientEnd?: string;
}

export const SmoothLineTrendChart: React.FC<LineChartProps> = ({
  data = [],
  height = 140,
  lineColor = '#2563EB',
  gradientStart = 'rgba(37, 99, 235, 0.28)',
  gradientEnd = 'rgba(37, 99, 235, 0.00)',
}) => {
  if (!data || data.length === 0) {
    return (
      <View style={[styles.emptyChart, { height }]}>
        <Text style={styles.emptyChartText}>No trend data available yet</Text>
      </View>
    );
  }

  const chartWidth = 300;
  const paddingBottom = 26;
  const paddingTop = 12;
  const availableHeight = height - paddingBottom - paddingTop;

  const values = data.map((d) => d.value);
  const maxVal = Math.max(...values, 1);
  const minVal = Math.min(...values, 0);
  const range = maxVal - minVal || 1;

  const points = data.map((d, i) => {
    const x = (i / (data.length - 1 || 1)) * (chartWidth - 24) + 12;
    const y = paddingTop + availableHeight - ((d.value - minVal) / range) * availableHeight;
    return { x, y };
  });

  // Build smooth bezier curve path
  let pathD = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const curr = points[i];
    const next = points[i + 1];
    const cpX = (curr.x + next.x) / 2;
    pathD += ` C ${cpX} ${curr.y}, ${cpX} ${next.y}, ${next.x} ${next.y}`;
  }

  // Area fill path closed at bottom
  const areaD = `${pathD} L ${points[points.length - 1].x} ${height - paddingBottom} L ${points[0].x} ${height - paddingBottom} Z`;

  return (
    <View style={styles.chartWrapper}>
      <Svg width="100%" height={height} viewBox={`0 0 ${chartWidth} ${height}`}>
        <Defs>
          <LinearGradient id="chartAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={gradientStart} />
            <Stop offset="100%" stopColor={gradientEnd} />
          </LinearGradient>
        </Defs>

        {/* Shaded Area */}
        <Path d={areaD} fill="url(#chartAreaGrad)" />

        {/* Line Curve */}
        <Path d={pathD} fill="none" stroke={lineColor} strokeWidth={2.5} strokeLinecap="round" />

        {/* Data Points */}
        {points.map((pt, idx) => (
          <Circle
            key={idx}
            cx={pt.x}
            cy={pt.y}
            r={3.5}
            fill={THEME.colors.white}
            stroke={lineColor}
            strokeWidth={2}
          />
        ))}

        {/* X-Axis Labels */}
        {data.map((d, idx) => {
          const pt = points[idx];
          return (
            <SvgText
              key={idx}
              x={pt.x}
              y={height - 6}
              fontSize={10}
              fill="#94A3B8"
              fontWeight="600"
              textAnchor="middle"
            >
              {d.label}
            </SvgText>
          );
        })}
      </Svg>
    </View>
  );
};

// ========================
// 3. Chart Card Container
// ========================
interface ChartCardProps {
  title: string;
  subtitle?: string;
  badge?: string;
  children: React.ReactNode;
}

export const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  badge,
  children,
}) => {
  return (
    <Card style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.titleColumn}>
          <Text style={styles.cardTitle}>{title}</Text>
          {subtitle ? <Text style={styles.cardSubtitle}>{subtitle}</Text> : null}
        </View>
        {badge ? (
          <View style={styles.rangeBadge}>
            <Text style={styles.rangeBadgeText}>{badge}</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.content}>{children}</View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 16,
    marginVertical: 6,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  titleColumn: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  cardSubtitle: {
    fontSize: 11,
    color: THEME.colors.secondaryText,
    marginTop: 2,
  },
  rangeBadge: {
    backgroundColor: THEME.colors.lightBlue,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  rangeBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: THEME.colors.primaryBlue,
  },
  content: {
    width: '100%',
  },
  donutContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 4,
  },
  donutCenter: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutPercentage: {
    fontSize: 22,
    fontWeight: '800',
    color: THEME.colors.primaryNavy,
  },
  donutSub: {
    fontSize: 10,
    color: THEME.colors.secondaryText,
    fontWeight: '600',
    marginTop: 1,
  },
  legendColumn: {
    justifyContent: 'center',
    gap: 8,
    paddingLeft: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 100,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  legendLabel: {
    fontSize: 12,
    color: THEME.colors.secondaryText,
    fontWeight: '500',
    flex: 1,
  },
  legendValue: {
    fontSize: 12,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
    marginLeft: 6,
  },
  chartWrapper: {
    width: '100%',
    overflow: 'hidden',
  },
  emptyChart: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyChartText: {
    fontSize: 12,
    color: THEME.colors.secondaryText,
  },
});

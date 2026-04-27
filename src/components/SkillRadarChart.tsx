import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

interface SkillRadarChartProps {
  skills: { name: string; level: number }[];
  size?: number;
  className?: string;
}

const SkillRadarChart: React.FC<SkillRadarChartProps> = ({ skills, size = 350, className = '' }) => {
  const center = size / 2;
  const maxRadius = size * 0.28; // Reduced from 0.38 to leave more room for text
  const levels = [20, 40, 60, 80, 100];
  const angleStep = (2 * Math.PI) / skills.length;
  const startAngle = -Math.PI / 2; // Start from top

  const getPoint = (index: number, value: number) => {
    const angle = startAngle + index * angleStep;
    const radius = (value / 100) * maxRadius;
    return {
      x: center + radius * Math.cos(angle),
      y: center + radius * Math.sin(angle),
    };
  };

  const svgPath = useMemo(() => {
    return skills
      .map((skill, i) => {
        const point = getPoint(i, skill.level);
        return `${i === 0 ? 'M' : 'L'} ${point.x},${point.y}`;
      })
      .join(' ') + ' Z';
  }, [skills]);

  const gridPolygons = useMemo(() => {
    return levels.map((level) => {
      const points = skills
        .map((_, i) => {
          const point = getPoint(i, level);
          return `${point.x},${point.y}`;
        })
        .join(' ');
      return points;
    });
  }, [skills]);

  return (
    <div className={`relative overflow-visible ${className}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible" style={{ overflow: 'visible' }}>
        <defs>
          <linearGradient id="radarGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366F1" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id="radarStroke" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Grid lines */}
        {gridPolygons.map((points, levelIndex) => (
          <polygon
            key={levelIndex}
            points={points}
            fill="none"
            stroke="rgba(148, 163, 184, 0.2)"
            strokeWidth="1"
          />
        ))}

        {/* Axis lines */}
        {skills.map((_, i) => {
          const point = getPoint(i, 100);
          return (
            <line
              key={`axis-${i}`}
              x1={center}
              y1={center}
              x2={point.x}
              y2={point.y}
              stroke="rgba(148, 163, 184, 0.15)"
              strokeWidth="1"
            />
          );
        })}

        {/* Animated Data Group (Path + Dots) */}
        <motion.g
          animate={{ scale: [1, 1.02, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 2.2 }}
          style={{ transformOrigin: `${center}px ${center}px` }}
        >
          {/* Data path drawing and filling */}
          <motion.path
            d={svgPath}
            fill="url(#radarGradient)"
            stroke="url(#radarStroke)"
            strokeWidth="2.5"
            strokeLinejoin="round"
            filter="url(#glow)"
            initial={{ pathLength: 0, fillOpacity: 0 }}
            animate={{ pathLength: 1, fillOpacity: [0, 0, 1] }}
            transition={{
              pathLength: { duration: 1.6, ease: "linear" },
              fillOpacity: { duration: 2.2, times: [0, 0.7, 1], ease: "easeIn" }
            }}
          />

          {/* Data points popping in sync with the path drawing */}
          {skills.map((skill, i) => {
            const point = getPoint(i, skill.level);
            // Time when the line reaches this dot: total duration (1.6s) / total segments (skills.length) * index.
            const popTime = i * (1.6 / skills.length);

            return (
              <motion.circle
                key={`point-${i}`}
                cx={point.x}
                cy={point.y}
                r="5"
                fill="#6366F1"
                stroke="white"
                strokeWidth="2"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: [1, 1.25, 1] }}
                transition={{
                  opacity: { delay: popTime, duration: 0.2 },
                  scale: {
                    delay: 2.2 + (i * 0.2), // start ambient breathing after entrance finishes
                    duration: 2.5 + (i % 2),
                    repeat: Infinity,
                    ease: "easeInOut"
                  }
                }}
                filter="url(#glow)"
              />
            );
          })}
        </motion.g>

        {/* Labels */}
        {skills.map((skill, i) => {
          const labelPoint = getPoint(i, 118);
          const angle = startAngle + i * angleStep;
          const isLeft = Math.cos(angle) < -0.1;
          const isRight = Math.cos(angle) > 0.1;
          const isTop = Math.sin(angle) < -0.1;

          return (
            <motion.g
              key={`label-${i}`}
              initial={{ opacity: 0, y: isTop ? -15 : 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.1, duration: 0.6, type: 'spring' }}
            >
              <text
                x={labelPoint.x}
                y={labelPoint.y}
                textAnchor={isLeft ? 'end' : isRight ? 'start' : 'middle'}
                dominantBaseline={isTop ? 'auto' : 'hanging'}
                className="fill-gray-600 text-[11px] font-medium"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                {skill.name.split('(')[0].trim()}
              </text>
              <text
                x={labelPoint.x}
                y={labelPoint.y + (isTop ? -14 : 14)}
                textAnchor={isLeft ? 'end' : isRight ? 'start' : 'middle'}
                dominantBaseline={isTop ? 'auto' : 'hanging'}
                className="fill-primary-500 text-[10px] font-bold"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                {skill.level}%
              </text>
            </motion.g>
          );
        })}

        {/* Level labels */}
        {levels.map((level) => (
          <text
            key={`level-${level}`}
            x={center + 4}
            y={center - (level / 100) * maxRadius + 3}
            className="fill-gray-400 text-[9px]"
            style={{ fontFamily: 'Inter, sans-serif' }}
          >
            {level}
          </text>
        ))}
      </svg>
    </div>
  );
};

export default SkillRadarChart;

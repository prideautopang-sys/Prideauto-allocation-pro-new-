import React from 'react';
import { UiThemeType, getStoredUiTheme } from '../lib/uiTheme';

export type LoadingAnimationType =
  | 'three-dots'
  | 'bouncing-dots'
  | 'car-drive'
  | 'square-grid'
  | 'ring-spinner'
  | 'arc-spinner'
  | 'radial-rays'
  | 'sunburst-spinner'
  | 'pac-man'
  | 'chasing-dots'
  | 'wave'
  | 'equalizer'
  | 'bar-loader'
  | 'orbiting-dots'
  | 'orbital-spinner';

export interface LoadingAnimationOption {
  id: LoadingAnimationType;
  name: string;
}

export const DEFAULT_LOADING_ANIMATION: LoadingAnimationType = 'ring-spinner';

export const LOADING_ANIMATIONS: LoadingAnimationOption[] = [
  { id: 'three-dots', name: 'Three Dots' },
  { id: 'bouncing-dots', name: 'Bouncing Dots' },
  { id: 'car-drive', name: 'Car Drive' },
  { id: 'square-grid', name: 'Square Grid' },
  { id: 'ring-spinner', name: 'Ring Spinner' },
  { id: 'arc-spinner', name: 'Arc Spinner' },
  { id: 'radial-rays', name: 'Radial Rays' },
  { id: 'sunburst-spinner', name: 'Sunburst Spinner' },
  { id: 'pac-man', name: 'Pac-Man' },
  { id: 'chasing-dots', name: 'Chasing Dots Loader' },
  { id: 'wave', name: 'Wave' },
  { id: 'equalizer', name: 'Equalizer' },
  { id: 'bar-loader', name: 'Bar Loader' },
  { id: 'orbiting-dots', name: 'Orbiting Dots' },
  { id: 'orbital-spinner', name: 'Orbital Spinner' },
];

const STORAGE_KEY = 'app_loading_animation';

export const isValidLoadingAnimation = (val: unknown): val is LoadingAnimationType => {
  return typeof val === 'string' && LOADING_ANIMATIONS.some((item) => item.id === val);
};

export const getStoredLoadingAnimation = (): LoadingAnimationType => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isValidLoadingAnimation(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_LOADING_ANIMATION;
};

export const saveLocalLoadingAnimation = (animation: LoadingAnimationType) => {
  try {
    localStorage.setItem(STORAGE_KEY, animation);
  } catch {
    // Ignore storage write errors
  }
};

interface LoadingAnimationProps {
  type?: LoadingAnimationType;
  size?: 'sm' | 'md' | 'lg';
  uiTheme?: UiThemeType;
  className?: string;
}

const SCALE_MAP = {
  sm: 0.85,
  md: 1,
  lg: 1.35,
};

const LoadingAnimation: React.FC<LoadingAnimationProps> = ({
  type = DEFAULT_LOADING_ANIMATION,
  size = 'md',
  uiTheme,
  className,
}) => {
  const activeUiTheme = uiTheme || getStoredUiTheme();
  const themeColorClass =
    activeUiTheme === 'neumorphism'
      ? 'text-[#5588e2]'
      : 'text-sky-600 dark:text-sky-400';
  const resolvedClassName = className ?? themeColorClass;
  const scale = SCALE_MAP[size];

  const renderAnimation = () => {
    switch (type) {
      case 'three-dots':
        return (
          <div className="flex items-center justify-center gap-1.5">
            {[0, 0.16, 0.32].map((delay, i) => (
              <span
                key={i}
                className="w-3 h-3 rounded-full bg-current"
                style={{ animation: `la-three-dots 1.2s ease-in-out ${delay}s infinite` }}
              />
            ))}
          </div>
        );

      case 'bouncing-dots':
        return (
          <div className="flex items-center justify-center gap-1.5 pt-1">
            {[0, 0.15, 0.3].map((delay, i) => (
              <span
                key={i}
                className="w-3 h-3 rounded-full bg-current"
                style={{ animation: `la-bounce 0.9s ease-in-out ${delay}s infinite` }}
              />
            ))}
          </div>
        );

      case 'car-drive':
        return (
          <div className="w-16 flex flex-col items-start justify-end overflow-hidden py-0.5">
            <div
              className="w-9 h-[19px]"
              style={{ animation: 'la-car-drive 1.65s linear infinite' }}
            >
              <svg
                className="w-full h-full"
                viewBox="0 0 64 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Car silhouette matching SUV profile */}
                <path
                  d="M21 24H42M55 24H58.5C60.2 24 61 22.8 61 20.6V17.4C61 15.3 59.5 14.3 57 13.8L46.2 12L37.8 5.5C36 4.2 33.8 3.8 31 3.8H14.5C11.2 3.8 9 5.5 7.4 8.2L5 12.2C4.2 13.6 3.8 15.2 3.8 17.2V21.2C3.8 23 5 24 7 24H8"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Wheel arches */}
                <path
                  d="M8 24A6.5 6.5 0 0 1 21 24"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d="M42 24A6.5 6.5 0 0 1 55 24"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                {/* Side windows & B-pillar */}
                <path
                  d="M12 7.2H33L42.5 12.2H13.5C11.5 12.2 10.8 11 11.4 9.2L12 7.2Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M25.5 7.2V12.2"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                {/* Door handles & headlight */}
                <path
                  d="M16 15H20M28 15H32"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M55.5 15.4H60.2C59.8 17.5 58.4 18 56.4 17.6C55.8 17.4 55.5 16.5 55.5 15.4Z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                {/* Rear & Front wheels */}
                <circle
                  cx="14.5"
                  cy="24.2"
                  r="4.7"
                  stroke="currentColor"
                  strokeWidth="2.3"
                />
                <circle
                  cx="14.5"
                  cy="24.2"
                  r="1.9"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
                <circle
                  cx="48.5"
                  cy="24.2"
                  r="4.7"
                  stroke="currentColor"
                  strokeWidth="2.3"
                />
                <circle
                  cx="48.5"
                  cy="24.2"
                  r="1.9"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
              </svg>
            </div>
            <div className="w-full h-[3.5px] rounded-full bg-current mt-0.5" />
          </div>
        );

      case 'square-grid': {
        const delays = [0, 0.15, 0.3, 0.15, 0.3, 0.45, 0.3, 0.45, 0.6];
        return (
          <div className="grid grid-cols-3 gap-1 w-9 h-9 place-items-center">
            {delays.map((delay, i) => (
              <span
                key={i}
                className="w-2.5 h-2.5 rounded-full bg-current"
                style={{ animation: `la-square-grid 1.2s ease-in-out ${delay}s infinite` }}
              />
            ))}
          </div>
        );
      }

      case 'ring-spinner':
        return (
          <div className="w-10 h-10 rounded-full border-[3.5px] border-current/20 border-t-current"
               style={{ animation: 'la-spin 0.85s linear infinite' }} />
        );

      case 'arc-spinner':
        return (
          <svg
            className="w-10 h-10"
            viewBox="0 0 40 40"
            fill="none"
            style={{ animation: 'la-spin 0.9s linear infinite' }}
          >
            <circle
              cx="20"
              cy="20"
              r="15"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="68 28"
            />
          </svg>
        );

      case 'radial-rays':
        return (
          <div className="relative w-10 h-10">
            {Array.from({ length: 8 }).map((_, i) => (
              <span
                key={i}
                className="absolute left-1/2 top-0 w-1 h-2.5 -ml-0.5 rounded-full bg-current origin-[50%_20px]"
                style={{
                  transform: `rotate(${i * 45}deg)`,
                  animation: `la-ray-fade 0.8s linear ${i * 0.1}s infinite`,
                }}
              />
            ))}
          </div>
        );

      case 'sunburst-spinner':
        return (
          <div
            className="relative w-11 h-11 flex items-center justify-center"
            style={{ animation: 'la-sunburst-pulse 2s ease-in-out infinite' }}
          >
            <span className="w-4 h-4 rounded-full bg-current opacity-90" />
            {Array.from({ length: 12 }).map((_, i) => (
              <span
                key={i}
                className="absolute left-1/2 top-0.5 w-1 h-2.5 -ml-0.5 rounded-full bg-current origin-[50%_20px]"
                style={{
                  transform: `rotate(${i * 30}deg)`,
                  opacity: i % 2 === 0 ? 0.9 : 0.45,
                }}
              />
            ))}
          </div>
        );

      case 'pac-man':
        return (
          <div className="relative flex items-center justify-center w-16 h-10">
            <div className="relative w-7 h-7 shrink-0 z-10">
              <div
                className="absolute top-0 left-0 w-7 h-3.5 rounded-t-full bg-current origin-bottom"
                style={{ animation: 'la-pacman-top 0.45s ease-in-out infinite' }}
              />
              <div
                className="absolute bottom-0 left-0 w-7 h-3.5 rounded-b-full bg-current origin-top"
                style={{ animation: 'la-pacman-bottom 0.45s ease-in-out infinite' }}
              />
            </div>
            <div className="relative flex items-center gap-2 -ml-1 overflow-hidden w-10 h-4">
              {[0, 0.25, 0.5].map((delay, i) => (
                <span
                  key={i}
                  className="w-1.5 h-1.5 rounded-full bg-current shrink-0"
                  style={{ animation: `la-pacman-dots 0.9s linear ${delay}s infinite` }}
                />
              ))}
            </div>
          </div>
        );

      case 'chasing-dots':
        return (
          <div
            className="relative w-10 h-10"
            style={{ animation: 'la-spin 1.8s linear infinite' }}
          >
            <span
              className="absolute top-0 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-current"
              style={{ animation: 'la-chasing-dot 1.8s ease-in-out infinite' }}
            />
            <span
              className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-current"
              style={{ animation: 'la-chasing-dot 1.8s ease-in-out -0.9s infinite' }}
            />
          </div>
        );

      case 'wave':
        return (
          <div className="flex items-center justify-center gap-1.5 pt-1">
            {[0, 0.1, 0.2, 0.3, 0.4].map((delay, i) => (
              <span
                key={i}
                className="w-2 h-2 rounded-full bg-current"
                style={{ animation: `la-wave 1.1s ease-in-out ${delay}s infinite` }}
              />
            ))}
          </div>
        );

      case 'equalizer':
        return (
          <div className="flex items-center justify-center gap-1 h-8">
            {[0, 0.12, 0.24, 0.36, 0.48].map((delay, i) => (
              <span
                key={i}
                className="w-1.5 h-7 rounded-full bg-current"
                style={{ animation: `la-equalizer 0.9s ease-in-out ${delay}s infinite` }}
              />
            ))}
          </div>
        );

      case 'bar-loader':
        return (
          <div className="w-16 h-2.5 rounded-full bg-current/20 overflow-hidden relative">
            <div
              className="h-full w-7 rounded-full bg-current"
              style={{ animation: 'la-bar-slide 1.3s ease-in-out infinite' }}
            />
          </div>
        );

      case 'orbiting-dots':
        return (
          <div className="relative w-10 h-10 rounded-full border-2 border-current/20">
            <div
              className="absolute inset-0"
              style={{ animation: 'la-spin 1.1s linear infinite' }}
            >
              <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-current shadow-sm" />
            </div>
          </div>
        );

      case 'orbital-spinner': {
        const orbitPath = 'M 4,22 A 18,6.5 0 1,0 40,22 A 18,6.5 0 1,0 4,22';
        const orbits = [
          { angle: 0, dur: '1.5s', begin: '0s', delay: '0s' },
          { angle: 60, dur: '1.5s', begin: '-0.5s', delay: '-0.5s' },
          { angle: -60, dur: '1.5s', begin: '-1s', delay: '-1s' },
        ];
        return (
          <div className="relative w-12 h-12 flex items-center justify-center">
            <svg className="w-12 h-12 overflow-visible" viewBox="0 0 44 44" fill="none">
              {orbits.map((orbit, idx) => (
                <g key={idx} transform={`rotate(${orbit.angle} 22 22)`}>
                  <path
                    d={orbitPath}
                    stroke="currentColor"
                    strokeOpacity="0.22"
                    strokeWidth="1.4"
                  />
                  <path
                    d={orbitPath}
                    pathLength={100}
                    stroke="currentColor"
                    strokeOpacity="0.65"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeDasharray="18 82"
                    style={{
                      animation: `la-orbit-arc ${orbit.dur} linear ${orbit.delay} infinite`,
                    }}
                  />
                  <circle r="2.3" fill="currentColor">
                    <animateMotion
                      dur={orbit.dur}
                      begin={orbit.begin}
                      repeatCount="indefinite"
                      path={orbitPath}
                    />
                  </circle>
                </g>
              ))}
              <circle cx="22" cy="22" r="3.2" fill="currentColor" />
            </svg>
          </div>
        );
      }

      default:
        return (
          <div className="w-10 h-10 rounded-full border-[3.5px] border-current/20 border-t-current"
               style={{ animation: 'la-spin 0.85s linear infinite' }} />
        );
    }
  };

  return (
    <div
      className={`inline-flex items-center justify-center ${resolvedClassName}`}
      style={{ transform: `scale(${scale})` }}
      aria-label={`Loading (${type})`}
    >
      {renderAnimation()}
    </div>
  );
};

export default LoadingAnimation;

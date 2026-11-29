import React, { useMemo } from 'react';
import {
  CustomThemeRecord,
  DEFAULT_DIY_STYLE,
  LandscapeThemeConfig,
  LANDSCAPE_THEMES,
} from '../types/themeLandscape';
import { AtmosphericOverlay } from './AtmosphericOverlay';

interface WallpaperBackgroundProps {
  config: LandscapeThemeConfig;
  customThemes?: CustomThemeRecord[];
  currentTrackCover?: string;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return `rgba(7, 11, 20, ${alpha})`;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
}

export const WallpaperBackground: React.FC<WallpaperBackgroundProps> = React.memo(({
  config,
  customThemes = [],
  currentTrackCover,
}) => {
  const diy = useMemo(() => ({ ...DEFAULT_DIY_STYLE, ...(config.diyStyle || {}) }), [config.diyStyle]);

  const currentTheme = useMemo(() => {
    const allThemes = [...customThemes, ...LANDSCAPE_THEMES];
    return allThemes.find((t) => t.id === config.activeThemeId) || LANDSCAPE_THEMES[0];
  }, [customThemes, config.activeThemeId]);

  const mediaInfo = useMemo(() => {
    if (config.useAlbumArtFallback && currentTrackCover) {
      return {
        mediaType: 'image' as const,
        url: currentTrackCover,
      };
    }

    const customOverride = config.themeWallpapers[config.activeThemeId];
    if (customOverride && customOverride.url) {
      return customOverride;
    }

    return {
      mediaType: 'image' as const,
      url: currentTheme.defaultWallpaper || '',
    };
  }, [
    config.useAlbumArtFallback,
    currentTrackCover,
    config.themeWallpapers,
    config.activeThemeId,
    currentTheme.defaultWallpaper,
  ]);

  const effectivePrimaryHex = diy.customPrimaryHex || currentTheme.accentHex;
  const effectiveSecondaryHex = diy.customSecondaryHex || '#8b5cf6';
  const surfaceBaseHex =
    diy.customSurfaceHex || (diy.screenStyle === 'amoled-black' ? '#000000' : '#070b14');

  const resolvedOverlayEffect =
    diy.overlayEffectOverride && diy.overlayEffectOverride !== 'theme-default'
      ? diy.overlayEffectOverride
      : currentTheme.overlayEffect;

  const glowOpacity = Math.max(0, Math.min(0.65, diy.glowIntensity * 0.55));
  const fallbackGradient =
    currentTheme.gradientCss ||
    `radial-gradient(circle at 25% 20%, ${hexToRgba(effectivePrimaryHex, 0.22)}, transparent 55%), linear-gradient(160deg, ${surfaceBaseHex} 0%, #05070d 100%)`;

  return (
    <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden select-none">
      {mediaInfo.url ? (
        mediaInfo.mediaType === 'video' ? (
          <video
            key={mediaInfo.url}
            src={mediaInfo.url}
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover"
            style={
              config.blur > 0
                ? { filter: `blur(${config.blur}px)`, transform: 'scale(1.04)' }
                : undefined
            }
          />
        ) : (
          <img
            key={mediaInfo.url}
            src={mediaInfo.url}
            alt={currentTheme.name}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
            style={
              config.blur > 0
                ? { filter: `blur(${config.blur}px)`, transform: 'scale(1.04)' }
                : undefined
            }
          />
        )
      ) : (
        <div
          className="absolute inset-0 w-full h-full"
          style={{
            background: fallbackGradient,
            filter: config.blur > 0 ? `blur(${config.blur}px)` : undefined,
          }}
        >
          {currentTheme.id === 'knightly-sanctuary' && (
            <>
              {/* Portrait / Mobile 2:3 Sanctuary Citadel SVG */}
              <svg
                viewBox="0 0 800 1200"
                preserveAspectRatio="xMidYMid slice"
                className="lg:hidden absolute inset-0 w-full h-full opacity-55 pointer-events-none"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id="castleMoon" cx="76%" cy="18%" r="28%">
                    <stop offset="0%" stopColor="#e9dec4" stopOpacity="0.48" />
                    <stop offset="30%" stopColor="#9d8d78" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#09080c" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="crimsonBanner" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#7c161e" stopOpacity="0.62" />
                    <stop offset="100%" stopColor="#26070a" stopOpacity="0.18" />
                  </linearGradient>
                </defs>

                <rect width="800" height="1200" fill="url(#castleMoon)" />
                <circle cx="608" cy="212" r="56" fill="#e5d7b8" opacity="0.22" />

                <path d="M18 175 L108 175 L108 510 L82 470 L62 528 L38 468 L18 505 Z" fill="url(#crimsonBanner)" />
                <path d="M692 240 L784 240 L784 560 L758 515 L736 582 L714 520 L692 555 Z" fill="url(#crimsonBanner)" />

                <path
                  d="M0 980 L110 830 L175 860 L235 660 L260 560 L272 650 L315 620 L345 480 L362 390 L378 480 L412 455 L430 340 L448 455 L488 495 L515 415 L532 515 L595 570 L640 735 L720 695 L800 845 L800 1200 L0 1200 Z"
                  fill="#0b090e"
                  opacity="0.88"
                />
                <rect x="427" y="472" width="5" height="12" rx="2" fill="#e5a94c" opacity="0.65" />
                <rect x="359" y="518" width="4" height="10" rx="2" fill="#e5a94c" opacity="0.5" />
                <rect x="518" y="552" width="4" height="10" rx="2" fill="#e5a94c" opacity="0.45" />
              </svg>

              {/* Native 16:9 Full-HD 1920x1080 Widescreen Sanctuary Citadel SVG */}
              <svg
                viewBox="0 0 1920 1080"
                preserveAspectRatio="xMidYMid slice"
                className="hidden lg:block absolute inset-0 w-full h-full opacity-60 pointer-events-none"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id="castleMoonPC" cx="80%" cy="22%" r="24%">
                    <stop offset="0%" stopColor="#efe4ca" stopOpacity="0.5" />
                    <stop offset="35%" stopColor="#9d8d78" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#09080c" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="crimsonBannerPC" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#7c161e" stopOpacity="0.65" />
                    <stop offset="100%" stopColor="#26070a" stopOpacity="0.16" />
                  </linearGradient>
                </defs>

                <rect width="1920" height="1080" fill="url(#castleMoonPC)" />
                <circle cx="1536" cy="235" r="78" fill="#e5d7b8" opacity="0.22" />

                {/* Wide flanking crimson knight war banners */}
                <path d="M44 120 L156 120 L156 490 L122 444 L98 512 L72 442 L44 486 Z" fill="url(#crimsonBannerPC)" />
                <path d="M1764 140 L1876 140 L1876 510 L1842 464 L1818 532 L1792 462 L1764 506 Z" fill="url(#crimsonBannerPC)" />

                {/* Panoramic 1920px Mountain Crag & Citadel Horizon */}
                <path
                  d="M0 940 L180 820 L340 870 L520 710 L690 770 L810 560 L840 430 L868 555 L920 510 L960 350 L1000 510 L1055 470 L1090 315 L1125 470 L1185 525 L1235 415 L1270 535 L1380 620 L1490 760 L1660 695 L1810 810 L1920 760 L1920 1080 L0 1080 Z"
                  fill="#0b090e"
                  opacity="0.9"
                />
                <rect x="1086" y="455" width="7" height="16" rx="2" fill="#e5a94c" opacity="0.68" />
                <rect x="957" y="490" width="6" height="14" rx="2" fill="#e5a94c" opacity="0.58" />
                <rect x="1236" y="535" width="6" height="14" rx="2" fill="#e5a94c" opacity="0.5" />
                <rect x="838" y="575" width="5" height="12" rx="2" fill="#e5a94c" opacity="0.45" />
              </svg>
            </>
          )}
        </div>
      )}

      {/* Dim Overlay with optional DIY Surface Tint */}
      <div
        className="absolute inset-0 transition-colors duration-300"
        style={{
          backgroundColor: hexToRgba(surfaceBaseHex, config.dim),
        }}
      />

      {/* Animated Atmospheric Effects with DIY Override & Intensity */}
      <AtmosphericOverlay
        effect={resolvedOverlayEffect}
        enabled={config.enableAtmosphericEffects}
        intensity={diy.effectIntensity}
        accentHex={effectivePrimaryHex}
        secondaryHex={effectiveSecondaryHex}
      />

      {/* Extra Top & Bottom Dark Vignette */}
      {config.extraVignette && (
        <>
          <div
            className="absolute top-0 left-0 right-0 h-44 pointer-events-none"
            style={{
              background: `linear-gradient(to bottom, ${hexToRgba(surfaceBaseHex, 0.92)}, ${hexToRgba(surfaceBaseHex, 0.4)} 55%, transparent)`,
            }}
          />
          <div
            className="absolute bottom-0 left-0 right-0 h-64 pointer-events-none"
            style={{
              background: `linear-gradient(to top, ${hexToRgba(surfaceBaseHex, 0.95)}, ${hexToRgba(surfaceBaseHex, 0.5)} 55%, transparent)`,
            }}
          />
        </>
      )}

      {/* Ambient radial glow controlled by DIY Glow Bloom + Primary/Secondary Hex */}
      {glowOpacity > 0.01 && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            opacity: glowOpacity,
            background: `radial-gradient(circle at 50% 28%, ${effectivePrimaryHex}, transparent 58%), radial-gradient(circle at 80% 78%, ${effectiveSecondaryHex}, transparent 55%)`,
          }}
        />
      )}
    </div>
  );
});

WallpaperBackground.displayName = 'WallpaperBackground';

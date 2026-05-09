import { useState, useEffect, useMemo } from 'react';
import { getAllSettings } from '../lib/settingsStorage';

// Module-level singleton promise so ALL hook instances share one Supabase call
let _fetchPromise: Promise<Record<string, string> | null> | null = null;

// ─── Device Capability Scoring ───────────────────────────────────
// Scores the device on a 0–100 scale using available browser APIs.
// Higher = more powerful device = can handle more animations.

interface DeviceScore {
  score: number;        // 0-100
  tier: 'high' | 'mid' | 'low';
  cpuCores: number;
  memoryGB: number | null;
  gpu: string;
}

// Module-level cache so WebGL canvas is only created once across all hook instances
let _cachedDeviceScore: DeviceScore | null = null;

const getDeviceScore = (): DeviceScore => {
  if (_cachedDeviceScore) return _cachedDeviceScore;

  let score = 50; // start neutral

  // 1. CPU cores (2-4 = low, 4-6 = mid, 8+ = high)
  const cores = navigator.hardwareConcurrency || 4;
  if (cores >= 8) score += 20;
  else if (cores >= 6) score += 10;
  else if (cores >= 4) score += 0;
  else score -= 15;

  // 2. Device memory (Chrome only: navigator.deviceMemory)
  const memoryGB = (navigator as any).deviceMemory || null;
  if (memoryGB !== null) {
    if (memoryGB >= 8) score += 20;
    else if (memoryGB >= 4) score += 10;
    else if (memoryGB >= 2) score -= 5;
    else score -= 20;
  }

  // 3. GPU renderer string via WebGL
  let gpu = 'unknown';
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (gl) {
      const ext = (gl as WebGLRenderingContext).getExtension('WEBGL_debug_renderer_info');
      if (ext) {
        gpu = (gl as WebGLRenderingContext).getParameter(ext.UNMASKED_RENDERER_WEBGL) || 'unknown';
      }
    }
  } catch {
    // silently fail
  }

  // Penalize known weak GPUs heavily
  const gpuLower = gpu.toLowerCase();
  const weakGPUs = ['mali-4', 'mali-t', 'powervr', 'adreno 3', 'adreno 4', 'adreno 5', 'adreno 61', 'mali-g5', 'sgx', 'vivante'];
  // Only the absolute best flagship GPUs
  const strongGPUs = ['adreno 7', 'adreno 8', 'apple gpu', 'metal'];
  
  if (weakGPUs.some(g => gpuLower.includes(g))) score -= 15;
  if (strongGPUs.some(g => gpuLower.includes(g))) score += 20;

  // 4. Touch device penalty (mobile inherently less powerful for rendering heavy DOM filters than desktop)
  if ('ontouchstart' in window && window.innerWidth < 1024) score -= 25;

  // 5. Reduced motion preference — treat as "lite" user preference
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) score -= 30;

  // 6. Connection quality (slow connection = probably entry-level device)
  const conn = (navigator as any).connection;
  if (conn) {
    const effectiveType = conn.effectiveType;
    if (effectiveType === '2g' || effectiveType === 'slow-2g') score -= 15;
    else if (effectiveType === '3g') score -= 5;
  }

  // Clamp
  score = Math.max(0, Math.min(100, score));

  // Tier
  let tier: 'high' | 'mid' | 'low';
  // Stricter thresholds: reserved for true flagships (e.g., iPhone 15 Pro, Galaxy S24)
  if (score >= 75) tier = 'high'; 
  // Mid-range spans typical modern phones (e.g., Moto Edge, standard modern iPhones, solid mid-rangers)
  else if (score >= 65) tier = 'mid';
  else tier = 'low';

  _cachedDeviceScore = { score, tier, cpuCores: cores, memoryGB, gpu };
  return _cachedDeviceScore;
};

// ─── Public API ──────────────────────────────────────────────────
export interface MobilePerformanceConfig {
  isMobile: boolean;
  deviceTier: 'high' | 'mid' | 'low';
  deviceScore: number;

  // Per-feature flags (true = feature is DISABLED for performance)
  disableParticles: boolean;
  disableParallax: boolean;
  disableHeavyBlur: boolean;
  reducedMotion: boolean;
  disableConfetti: boolean;
  disableAudioReactive: boolean;
  disableFloatingDots: boolean;
  disableGradientAnimations: boolean;
  disableGlitchTransition: boolean;
  simplifiedLoadingScreen: boolean;
  disableShineEffects: boolean;

  // Numeric controls
  maxParticleCount: number;        // cap on particle spawn
  animationDurationScale: number;  // 1 = normal, 0.5 = half speed, 0 = instant
  blurIntensityScale: number;      // 1 = full, 0.5 = half, 0 = none

  // Audio reactive scaling (0 = off, 0.5 = subtle, 1 = full)
  audioReactiveScale: number;
}

// Tier → default feature flags mapping
const TIER_DEFAULTS: Record<string, Partial<MobilePerformanceConfig>> = {
  high: {
    disableParticles: false,
    disableParallax: true,
    disableHeavyBlur: false,
    reducedMotion: false,
    disableConfetti: false,
    disableAudioReactive: false,
    disableFloatingDots: false,
    disableGradientAnimations: false,
    disableGlitchTransition: false,
    simplifiedLoadingScreen: false,
    disableShineEffects: false,
    maxParticleCount: 25,
    animationDurationScale: 1,
    blurIntensityScale: 0.7,
    audioReactiveScale: 0.7,
  },
  mid: {
    disableParticles: true,
    disableParallax: true,
    disableHeavyBlur: false,
    reducedMotion: false,
    disableConfetti: false,
    disableAudioReactive: false,
    disableFloatingDots: true,
    disableGradientAnimations: false,
    disableGlitchTransition: true,
    simplifiedLoadingScreen: false,
    disableShineEffects: true,
    maxParticleCount: 10,
    animationDurationScale: 0.7,
    blurIntensityScale: 0.5,
    audioReactiveScale: 0.4,
  },
  low: {
    disableParticles: true,
    disableParallax: true,
    disableHeavyBlur: true,
    reducedMotion: true,
    disableConfetti: true,
    disableAudioReactive: true,
    disableFloatingDots: true,
    disableGradientAnimations: true,
    disableGlitchTransition: true,
    simplifiedLoadingScreen: true,
    disableShineEffects: true,
    maxParticleCount: 0,
    animationDurationScale: 0,
    blurIntensityScale: 0,
    audioReactiveScale: 0,
  },
};

// Desktop — everything enabled, no restrictions
const DESKTOP_CONFIG: MobilePerformanceConfig = {
  isMobile: false,
  deviceTier: 'high',
  deviceScore: 100,
  disableParticles: false,
  disableParallax: false,
  disableHeavyBlur: false,
  reducedMotion: false,
  disableConfetti: false,
  disableAudioReactive: false,
  disableFloatingDots: false,
  disableGradientAnimations: false,
  disableGlitchTransition: false,
  simplifiedLoadingScreen: false,
  disableShineEffects: false,
  maxParticleCount: 80,
  animationDurationScale: 1,
  blurIntensityScale: 1,
  audioReactiveScale: 1,
};

// Cache key for localStorage
const CACHE_KEY = 'mobilePerf_adminOverrides';

export const useMobileOptimizations = (): MobilePerformanceConfig => {
  const [adminOverrides, setAdminOverrides] = useState<Record<string, string>>({});
  const [isMobile] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 768 || ('ontouchstart' in window && window.innerWidth < 1024);
  });

  // Get device score once (memoized)
  const device = useMemo(() => getDeviceScore(), []);

  // Load admin overrides — uses module-level cache to prevent duplicate Supabase calls
  useEffect(() => {
    if (!isMobile) return;

    // 1. Load from localStorage cache first (instant)
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && parsed._ts && Date.now() - parsed._ts < 3600000) {
          // Cache is fresh (< 1 hour) — use it and skip Supabase entirely
          setAdminOverrides(parsed);
          return;
        }
      }
    } catch { /* ignore parse errors */ }

    // 2. Module-level dedup: only one Supabase fetch across ALL hook instances
    if (_fetchPromise) {
      _fetchPromise.then(data => data && setAdminOverrides(data));
      return;
    }

    _fetchPromise = (async () => {
      try {
        const allSettings = await getAllSettings();
        const mobileKeys = [
          'mobile_perf_mode', 'mobile_disable_particles', 'mobile_disable_parallax',
          'mobile_disable_blur', 'mobile_disable_audio_reactive', 'mobile_disable_confetti',
          'mobile_max_animated', 'mobile_simplified_loading', 'mobile_disable_floating',
          'mobile_disable_gradient_anim', 'mobile_disable_glitch', 'mobile_disable_shine',
          'mobile_audio_reactive_scale',
        ];

        const overrides: Record<string, string> & { _ts?: number } = {};
        for (const key of mobileKeys) {
          if (allSettings[key]) overrides[key] = allSettings[key];
        }

        overrides._ts = Date.now(); // timestamp for cache expiry

        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(overrides));
        } catch { /* quota exceeded */ }

        setAdminOverrides(overrides);
        return overrides;
      } catch {
        // Supabase unavailable — that's fine, use tier defaults
        return null;
      } finally {
        // Clear the promise after a delay so future navigations can retry
        setTimeout(() => { _fetchPromise = null; }, 60000);
      }
    })();

    _fetchPromise.then(data => data && setAdminOverrides(data));
  }, [isMobile]);

  // Build the final config
  return useMemo<MobilePerformanceConfig>(() => {
    // Desktop? Return full-power config
    if (!isMobile) return DESKTOP_CONFIG;

    // Check if admin forced a specific tier
    const forcedMode = adminOverrides['mobile_perf_mode'];
    let effectiveTier = device.tier;
    if (forcedMode === 'full') effectiveTier = 'high';
    else if (forcedMode === 'balanced') effectiveTier = 'mid';
    else if (forcedMode === 'lite') effectiveTier = 'low';
    // else 'auto' — use detected tier

    const defaults = TIER_DEFAULTS[effectiveTier] || TIER_DEFAULTS['mid'];

    // Helper to read admin override as boolean (true = feature disabled)
    const boolOverride = (key: string, fallback: boolean): boolean => {
      const val = adminOverrides[key];
      if (val === 'true') return true;
      if (val === 'false') return false;
      return fallback;
    };

    const numOverride = (key: string, fallback: number): number => {
      const val = adminOverrides[key];
      if (val !== undefined) {
        const n = parseFloat(val);
        if (!isNaN(n)) return n;
      }
      return fallback;
    };

    // Set data attribute on <html> for CSS-level optimizations
    const root = document.documentElement;
    root.dataset.mobileTier = effectiveTier;
    root.dataset.isMobileDevice = 'true';

    return {
      isMobile: true,
      deviceTier: effectiveTier,
      deviceScore: device.score,
      disableParticles: boolOverride('mobile_disable_particles', defaults.disableParticles!),
      disableParallax: boolOverride('mobile_disable_parallax', defaults.disableParallax!),
      disableHeavyBlur: boolOverride('mobile_disable_blur', defaults.disableHeavyBlur!),
      reducedMotion: defaults.reducedMotion!,
      disableConfetti: boolOverride('mobile_disable_confetti', defaults.disableConfetti!),
      disableAudioReactive: boolOverride('mobile_disable_audio_reactive', defaults.disableAudioReactive!),
      disableFloatingDots: boolOverride('mobile_disable_floating', defaults.disableFloatingDots!),
      disableGradientAnimations: boolOverride('mobile_disable_gradient_anim', defaults.disableGradientAnimations!),
      disableGlitchTransition: boolOverride('mobile_disable_glitch', defaults.disableGlitchTransition!),
      simplifiedLoadingScreen: boolOverride('mobile_simplified_loading', defaults.simplifiedLoadingScreen!),
      disableShineEffects: boolOverride('mobile_disable_shine', defaults.disableShineEffects!),
      maxParticleCount: numOverride('mobile_max_animated', defaults.maxParticleCount!),
      animationDurationScale: defaults.animationDurationScale!,
      blurIntensityScale: defaults.blurIntensityScale!,
      audioReactiveScale: numOverride('mobile_audio_reactive_scale', defaults.audioReactiveScale!),
    };
  }, [isMobile, device, adminOverrides]);
};

// Export device scoring for admin panel display
export { getDeviceScore };
export type { DeviceScore };

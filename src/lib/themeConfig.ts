export interface ThemeColors {
    50: string;
    100: string;
    200: string;
    300: string;
    400: string;
    500: string;
    600: string;
    700: string;
    800: string;
    900: string;
}

// Convert HEX to "R G B" format for Tailwind CSS variables
export const themes: Record<string, ThemeColors> = {
    indigo: {
        50: "238 242 255",
        100: "224 231 255",
        200: "199 210 254",
        300: "165 180 252",
        400: "129 140 248",
        500: "99 102 241",
        600: "79 70 229",
        700: "67 56 202",
        800: "55 48 163",
        900: "49 46 129",
    },
    rose: {
        50: "255 241 242",
        100: "255 228 230",
        200: "254 205 211",
        300: "253 164 175",
        400: "251 113 133",
        500: "244 63 94",
        600: "225 29 72",
        700: "190 18 60",
        800: "159 18 57",
        900: "136 19 55",
    },
    teal: {
        50: "240 253 250",
        100: "204 251 241",
        200: "153 246 228",
        300: "94 234 212",
        400: "45 212 191",
        500: "20 184 166",
        600: "13 148 136",
        700: "15 118 110",
        800: "17 94 89",
        900: "19 78 74",
    },
    coral: {
        50: "253 245 246",
        100: "251 236 238",
        200: "248 217 220",
        300: "243 196 200",
        400: "239 187 190",
        500: "237 178 181",
        600: "211 138 142",
        700: "179 104 108",
        800: "149 83 87",
        900: "125 68 71",
    },
    purple: {
        50: "250 245 255",
        100: "243 232 255",
        200: "233 213 255",
        300: "216 180 254",
        400: "192 132 252",
        500: "168 85 247",
        600: "147 51 234",
        700: "126 34 206",
        800: "107 33 168",
        900: "88 28 135",
    },
    lavender: {
        50: "245 243 255",
        100: "237 233 254",
        200: "221 214 254",
        300: "196 181 253",
        400: "167 139 250",
        500: "139 92 246",
        600: "124 58 237",
        700: "109 40 217",
        800: "91 33 182",
        900: "76 29 149",
    },
    mint: {
        50: "236 253 245",
        100: "209 250 229",
        200: "167 243 208",
        300: "110 231 183",
        400: "52 211 153",
        500: "16 185 129",
        600: "5 150 105",
        700: "4 120 87",
        800: "6 95 70",
        900: "6 77 62",
    },
    peach: {
        50: "255 247 237",
        100: "255 237 213",
        200: "254 215 170",
        300: "253 186 116",
        400: "251 146 60",
        500: "249 115 22",
        600: "234 88 12",
        700: "194 65 12",
        800: "154 52 18",
        900: "124 45 18",
    },
    sage: {
        50: "244 247 244",
        100: "229 235 229",
        200: "204 216 204",
        300: "172 189 172",
        400: "135 158 135",
        500: "107 130 107",
        600: "84 104 84",
        700: "68 83 68",
        800: "55 67 55",
        900: "45 56 45",
    },
    lilac: {
        50: "250 245 252",
        100: "242 232 248",
        200: "230 212 240",
        300: "213 183 227",
        400: "194 149 212",
        500: "171 114 194",
        600: "148 84 172",
        700: "123 66 142",
        800: "102 54 117",
        900: "86 48 97",
    },
    sky: {
        50: "242 249 253",
        100: "228 243 250",
        200: "199 230 244",
        300: "159 211 234",
        400: "116 189 221",
        500: "84 167 204",
        600: "61 136 172",
        700: "49 110 141",
        800: "43 92 116",
        900: "38 77 96",
    },
    blush: {
        50: "255 245 247",
        100: "255 233 238",
        200: "255 212 221",
        300: "255 180 197",
        400: "250 142 168",
        500: "238 107 139",
        600: "212 75 106",
        700: "179 55 83",
        800: "150 47 71",
        900: "125 43 61",
    }
};

export const typography: Record<string, { sans: string; serif: string }> = {
    modern: {
        sans: "'Inter', sans-serif",
        serif: "'Playfair Display', serif"
    },
    classic: {
        sans: "'Roboto', sans-serif",
        serif: "'Merriweather', serif"
    },
    geometric: {
        sans: "'Outfit', sans-serif",
        serif: "'Space Grotesk', sans-serif"
    },
    minimal: {
        sans: "'Manrope', sans-serif",
        serif: "'Instrument Serif', serif"
    },
    playful: {
        sans: "'Fredoka', sans-serif",
        serif: "'Quicksand', sans-serif"
    },
    mono: {
        sans: "'Space Mono', monospace",
        serif: "'Fira Code', monospace"
    },
    elegant: {
        sans: "'Lora', serif",
        serif: "'Cinzel', serif"
    },
    futuristic: {
        sans: "'Chakra Petch', sans-serif",
        serif: "'Syncopate', sans-serif"
    }
};

export const radius = {
    sharp: "0px",
    rounded: "12px",
    full: "24px",
    liquid: "40px"
};

export const glassPresets = {
    none: {
        blur: "0px",
        opacity: "1",
        border: "1px solid rgba(0,0,0,0.1)",
        glow: "none"
    },
    subtle: {
        blur: "4px",
        opacity: "0.8",
        border: "1px solid rgba(255,255,255,0.2)",
        glow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)"
    },
    heavy: {
        blur: "12px",
        opacity: "0.6",
        border: "1px solid rgba(255,255,255,0.3)",
        glow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)"
    },
    liquid: {
        blur: "40px",
        opacity: "0.25",
        border: "1px solid rgba(255,255,255,0.5)",
        glow: "0 20px 25px -5px rgba(var(--primary-500) / 0.3)"
    }
};

export const animationPresets = {
    static: "0s",
    subtle: "0.3s",
    dynamic: "0.6s",
    liquid: "1s"
};

export const backgroundStyles: Record<string, { name: string; isDark: boolean; pattern: string | null; bgSize: string }> = {
    light: { name: 'Light Pattern', isDark: false, pattern: 'radial-gradient(rgb(var(--primary-500) / 0.25) 2px, transparent 2px)', bgSize: '24px 24px' },
    dark: { name: 'Dark Pattern', isDark: true, pattern: 'radial-gradient(rgb(var(--primary-500) / 0.3) 2px, transparent 2px)', bgSize: '24px 24px' },
};

export const backgroundColors: Record<'light' | 'dark', Record<string, { name: string; value: string; text: string }>> = {
    light: {
        white: { name: 'White', value: '#ffffff', text: '#000000' },
        pearl: { name: 'Pearl', value: '#fdfbf7', text: '#1c1917' },
        mint: { name: 'Mint', value: '#f0fdf4', text: '#064e3b' },
        sky: { name: 'Sky', value: '#f0f9ff', text: '#082f49' },
        lavender: { name: 'Purple', value: '#faf5ff', text: '#3b0764' },
        rose: { name: 'Rose', value: '#fff1f2', text: '#881337' },
        honey: { name: 'Honey', value: '#fefce8', text: '#713f12' },
        slate: { name: 'Slate', value: '#f8fafc', text: '#0f172a' }
    },
    dark: {
        void: { name: 'Void', value: '#000000', text: '#ffffff' },
        midnight: { name: 'Midnight', value: '#020617', text: '#f8fafc' },
        forest: { name: 'Forest', value: '#052e16', text: '#f0fdf4' },
        plum: { name: 'Plum', value: '#2e1065', text: '#faf5ff' },
        crimson: { name: 'Crimson', value: '#450a0a', text: '#fff1f2' },
        cocoa: { name: 'Cocoa', value: '#451a03', text: '#fefce8' },
        slate: { name: 'Slate', value: '#0f172a', text: '#f8fafc' },
        charcoal: { name: 'Charcoal', value: '#18181b', text: '#fafafa' }
    }
};

export const backgroundPatterns: Record<string, { name: string; pattern: string | null; bgSize: string }> = {
    none: { name: 'None', pattern: null, bgSize: 'auto' },
    dots: { name: 'Dots', pattern: 'radial-gradient(rgb(var(--primary-500) / 0.08) 2px, transparent 2px)', bgSize: '24px 24px' },
    grid: { name: 'Grid', pattern: 'linear-gradient(rgb(var(--primary-500) / 0.05) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--primary-500) / 0.05) 1px, transparent 1px)', bgSize: '40px 40px' },
    diagonal: { name: 'Diagonal', pattern: 'repeating-linear-gradient(45deg, transparent, transparent 20px, rgb(var(--primary-500) / 0.03) 20px, rgb(var(--primary-500) / 0.03) 21px)', bgSize: 'auto' },
    crosshatch: { name: 'Cross-Hatch', pattern: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgb(var(--primary-500) / 0.03) 10px, rgb(var(--primary-500) / 0.03) 11px), repeating-linear-gradient(-45deg, transparent, transparent 10px, rgb(var(--primary-500) / 0.03) 10px, rgb(var(--primary-500) / 0.03) 11px)', bgSize: 'auto' },
    animated_grid: { name: 'Anim Grid \u2728', pattern: 'linear-gradient(rgb(var(--primary-500) / 0.12) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--primary-500) / 0.12) 1px, transparent 1px)', bgSize: '40px 40px' },
    stardust: { name: 'Stardust \u2728', pattern: 'radial-gradient(rgb(var(--primary-500) / 0.2) 1px, transparent 1px)', bgSize: '16px 16px' },
    pulse: { name: 'Pulse \u2728', pattern: 'radial-gradient(circle at 50% 50%, rgb(var(--primary-500) / 0.1) 0%, transparent 50%)', bgSize: '100vw 100vh' }
};

export const sectionSpacing: Record<string, { name: string; value: string }> = {
    compact: { name: 'Compact', value: '3rem' },
    default: { name: 'Default', value: '5rem' },
    spacious: { name: 'Spacious', value: '7rem' }
};

export const navbarStyles: Record<string, { name: string; description: string }> = {
    floating: { name: 'Floating', description: 'Glass blur on scroll' },
    solid: { name: 'Solid', description: 'Opaque background always' },
    minimal: { name: 'Minimal', description: 'Transparent, no background' }
};

export const dividerStyles = ['wave', 'curve', 'tilt', 'zigzag', 'clouds', 'animated_wave', 'animated_wave_reverse', 'none'] as const;
export type DividerStyle = typeof dividerStyles[number];

// ──── NEW CUSTOMIZATION OPTIONS ────

export const buttonStyles: Record<string, { name: string; description: string }> = {
    pill: { name: 'Pill', description: 'Fully rounded corners' },
    square: { name: 'Square', description: 'Sharp corners with shadow' },
    ghost: { name: 'Ghost', description: 'Transparent, text only' },
    gradient: { name: 'Gradient', description: 'Accent gradient fill' },
    threed: { name: '3D', description: 'Push-button depth effect' },
};

export const shadowPresets: Record<string, { name: string; value: string }> = {
    flat: { name: 'Flat', value: 'none' },
    subtle: { name: 'Subtle', value: '0 1px 3px rgba(0,0,0,0.08)' },
    elevated: { name: 'Elevated', value: '0 4px 12px rgba(0,0,0,0.12)' },
    dramatic: { name: 'Dramatic', value: '0 8px 30px rgba(0,0,0,0.18)' },
};

export const scrollBarColors: Record<string, { name: string; gradient: string }> = {
    accent: { name: 'Accent', gradient: 'linear-gradient(90deg, rgb(var(--primary-500)), rgb(var(--primary-300)))' },
    rainbow: { name: 'Rainbow', gradient: 'linear-gradient(90deg, #ef4444, #f59e0b, #22c55e, #3b82f6, #8b5cf6, #ec4899)' },
    neon: { name: 'Neon', gradient: 'linear-gradient(90deg, #06b6d4, #8b5cf6, #ec4899)' },
    monochrome: { name: 'Mono', gradient: 'linear-gradient(90deg, #94a3b8, #cbd5e1, #f1f5f9)' },
};

export const footerStyles: Record<string, { name: string; description: string }> = {
    dark: { name: 'Dark', description: 'Classic dark background' },
    light: { name: 'Light', description: 'Clean white background' },
    glass: { name: 'Glass', description: 'Transparent glassmorphism' },
    minimal: { name: 'Minimal', description: 'Simple line + copyright' },
    accent: { name: 'Accent', description: 'Primary color background' },
};

export const titleStyles: Record<string, { name: string; description: string }> = {
    underline: { name: 'Underline', description: 'Animated accent underline' },
    badge: { name: 'Badge', description: 'Pill badge above title' },
    gradient: { name: 'Gradient', description: 'Gradient text color' },
    boxed: { name: 'Boxed', description: 'Bordered accent box' },
    plain: { name: 'Plain', description: 'No decoration' },
};

export const heroLayouts: Record<string, { name: string; description: string }> = {
    default: { name: 'Split', description: 'Text left, photo right' },
    reversed: { name: 'Reversed', description: 'Photo left, text right' },
    centered: { name: 'Centered', description: 'Centered with photo on top' },
    minimal: { name: 'Minimal', description: 'Text only, no photo' },
};

export const glitchIntensityPresets: Record<string, { name: string; description: string; shakeAmplitude: number; flashOpacity: number }> = {
    subtle: { name: 'Subtle', description: 'Gentle flicker, barely noticeable', shakeAmplitude: 2, flashOpacity: 0.15 },
    medium: { name: 'Medium', description: 'Noticeable CRT-style glitch', shakeAmplitude: 4, flashOpacity: 0.25 },
    intense: { name: 'Intense', description: 'Full retro monitor meltdown', shakeAmplitude: 8, flashOpacity: 0.4 },
};

export const transitionEffects: Record<string, { name: string; description: string; icon: string }> = {
    none: { name: 'None', description: 'Instant theme switch, no animation', icon: '⚡' },
    glitch: { name: 'CRT Glitch', description: 'RGB flash with CRT scanlines & shake', icon: '📺' },
    page_peel: { name: 'Page Peel', description: 'Corner curls back like turning a page', icon: '📄' },
    shutter_burst: { name: 'Shutter Burst', description: 'Venetian blind strips reveal new theme', icon: '🎬' },
};

export const loadingStyles: Record<string, { name: string; description: string }> = {
    default: { name: 'Cinematic', description: 'Time Stone letter reveal' },
    minimal: { name: 'Minimal', description: 'Simple progress bar' },
    none: { name: 'None', description: 'Skip loading screen' },
};

// Default theme values for reset functionality
export const THEME_DEFAULTS: Record<string, string> = {
    theme_color: 'indigo',
    theme_color_dark: 'indigo',
    theme_font: 'modern',
    theme_radius: 'rounded',
    theme_glass: 'subtle',
    theme_animations: 'subtle',
    theme_bg_style: 'light',
    theme_bg_color: 'slate',
    theme_bg_color_dark: 'slate',
    theme_bg_pattern: 'dots',
    theme_bg_pattern_dark: 'dots',
    theme_bg_linked: 'true',
    theme_section_spacing: 'default',
    theme_navbar_style: 'floating',
    theme_divider_style: 'wave',
    theme_scroll_progress: 'true',
    theme_custom_cursor: 'true',
    theme_button_style: 'pill',
    theme_shadow: 'subtle',
    theme_scroll_color: 'accent',
    theme_footer_style: 'dark',
    theme_title_style: 'underline',
    theme_hero_layout: 'default',
    theme_loading_style: 'default',
    theme_transition_effect: 'glitch',
    theme_glitch_intensity: 'medium',
};

// ──── MOBILE PERFORMANCE ────

export const mobilePerformanceModes: Record<string, { name: string; description: string; icon: string }> = {
    auto: { name: 'Auto-Detect', description: 'Automatically adapts based on device capability', icon: '🔍' },
    full: { name: 'Full', description: 'All animations enabled (may lag on older phones)', icon: '🚀' },
    balanced: { name: 'Balanced', description: 'Key animations kept, heavy ones simplified', icon: '⚖️' },
    lite: { name: 'Lite', description: 'Minimal animations for smooth 60 FPS scrolling', icon: '⚡' },
};

export const MOBILE_PERF_DEFAULTS: Record<string, string> = {
    mobile_perf_mode: 'auto',
    mobile_disable_particles: 'auto',
    mobile_disable_parallax: 'true',
    mobile_disable_blur: 'auto',
    mobile_disable_audio_reactive: 'auto',
    mobile_disable_confetti: 'auto',
    mobile_max_animated: '15',
    mobile_simplified_loading: 'auto',
    mobile_disable_floating: 'auto',
    mobile_disable_gradient_anim: 'auto',
    mobile_disable_glitch: 'auto',
    mobile_disable_shine: 'auto',
    mobile_audio_reactive_scale: 'auto',
};

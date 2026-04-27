import React, { useEffect } from 'react';
import { getSetting } from '../lib/settingsStorage';
import { themes, typography, radius, glassPresets, animationPresets, backgroundStyles, backgroundColors, backgroundPatterns, sectionSpacing, shadowPresets, scrollBarColors, glitchIntensityPresets } from '../lib/themeConfig';

interface ThemeProviderProps {
    children: React.ReactNode;
}

export const applyTheme = (colorKey: string, fontKey: string, radiusKey: string, glassKey: string, animKey: string, bgStyleKey: string, bgColorKey: string, darkColorKey?: string) => {
    const root = document.documentElement;

    // Apply background first to determine isDark state
    const styleConfig = (backgroundStyles as any)[bgStyleKey] || backgroundStyles.light;
    const isDark = styleConfig.isDark;
    
    // Apply colors (switch to darkColorKey if in dark mode and provided)
    const activeColorKey = (isDark && darkColorKey) ? darkColorKey : colorKey;
    const colors = themes[activeColorKey as keyof typeof themes] || themes.indigo;
    
    Object.entries(colors).forEach(([shade, rgbVal]) => {
        root.style.setProperty(`--primary-${shade}`, rgbVal);
    });

    // Apply fonts
    const fonts = typography[fontKey as keyof typeof typography] || typography.modern;
    root.style.setProperty('--font-sans', fonts.sans);
    root.style.setProperty('--font-serif', fonts.serif);

    // Apply radius
    const cornerRadius = (radius as any)[radiusKey] || radius.rounded;
    root.style.setProperty('--radius', cornerRadius);

    // Apply glass
    const glass = (glassPresets as any)[glassKey] || glassPresets.subtle;
    root.style.setProperty('--glass-blur', glass.blur);
    root.style.setProperty('--glass-opacity', glass.opacity);
    root.style.setProperty('--glass-border', glass.border || 'none');
    root.style.setProperty('--glass-glow', glass.glow || 'none');

    // Apply animations
    const anim = (animationPresets as any)[animKey] || animationPresets.subtle;
    root.style.setProperty('--animation-duration', anim);

    // Apply background
    const modeParams = isDark ? backgroundColors.dark : backgroundColors.light;
    const activeBgColorKey = isDark ? (bgColorKey.split('|')[1] || bgColorKey.split('|')[0]) : bgColorKey.split('|')[0];
    const colorConfig = modeParams[activeBgColorKey] || modeParams.slate || Object.values(modeParams)[0];

    const baseColor = colorConfig.value;

    // Set separated background properties so CSS animations on background-position work
    root.style.setProperty('--page-bg-color', baseColor);
    root.style.setProperty('--page-bg-image', 'none');
    root.style.setProperty('--page-bg-size', 'auto');
    root.style.setProperty('--text-main', colorConfig.text);
    // Store the base color for use by applyExtendedTheme
    root.dataset.pageBgBase = baseColor;

    if (styleConfig.isDark) {
        root.classList.add('dark');
        root.dataset.isDark = 'true';
    } else {
        root.classList.remove('dark');
        root.dataset.isDark = 'false';
    }
};

export const applyExtendedTheme = (
    bgPatternKey: string, spacingKey: string, navbarStyle: string, dividerStyle: string,
    scrollProgress: boolean, customCursor: boolean,
    buttonStyle?: string, shadowKey?: string, scrollColor?: string,
    footerStyle?: string, titleStyle?: string, heroLayout?: string, loadingStyle?: string,
    transitionEffect?: string, glitchIntensity?: string
) => {
    const root = document.documentElement;

    // Background pattern — set data attribute for CSS animation selectors
    // Background pattern — set data attribute for CSS animation selectors
    const isDark = root.dataset.isDark === 'true';
    const activePatternKey = isDark ? (bgPatternKey.split('|')[1] || bgPatternKey.split('|')[0]) : bgPatternKey.split('|')[0];
    root.dataset.bgPattern = activePatternKey;

    const patternConfig = backgroundPatterns[activePatternKey] || backgroundPatterns.dots;
    const baseColor = root.dataset.pageBgBase || '#f8fafc';
    if (patternConfig.pattern) {
        root.style.setProperty('--page-bg', `${patternConfig.pattern}, ${baseColor}`);
        root.style.setProperty('--page-bg-image', patternConfig.pattern);
        root.style.setProperty('--page-bg-color', baseColor);
        root.style.setProperty('--page-bg-size', patternConfig.bgSize);
    } else {
        root.style.setProperty('--page-bg', baseColor);
        root.style.setProperty('--page-bg-image', 'none');
        root.style.setProperty('--page-bg-color', baseColor);
        root.style.setProperty('--page-bg-size', 'auto');
    }

    // Section spacing
    const spacing = sectionSpacing[spacingKey] || sectionSpacing.default;
    root.style.setProperty('--section-padding', spacing.value);

    // Navbar style
    root.dataset.navbarStyle = navbarStyle;

    // Divider style
    root.dataset.dividerStyle = dividerStyle;

    // Scroll progress
    root.dataset.scrollProgress = String(scrollProgress);

    // Custom cursor
    root.dataset.customCursor = String(customCursor);

    // ── New: Button style ──
    const btnStyle = buttonStyle || 'pill';
    root.dataset.btnStyle = btnStyle;
    // Set button radius based on style
    const btnRadiusMap: Record<string, string> = { pill: '9999px', square: '4px', ghost: '8px', gradient: '12px', threed: '12px' };
    root.style.setProperty('--btn-radius', btnRadiusMap[btnStyle] || '9999px');

    // ── New: Shadow intensity ──
    const shadow = shadowPresets[shadowKey || 'subtle'] || shadowPresets.subtle;
    root.style.setProperty('--shadow-base', shadow.value);

    // ── New: Scroll bar color ──
    const scrollGrad = scrollBarColors[scrollColor || 'accent'] || scrollBarColors.accent;
    root.style.setProperty('--scroll-gradient', scrollGrad.gradient);
    root.dataset.scrollColor = scrollColor || 'accent';

    // ── New: Footer style ──
    root.dataset.footerStyle = footerStyle || 'dark';

    // ── New: Title style ──
    root.dataset.titleStyle = titleStyle || 'underline';

    // ── New: Hero layout ──
    root.dataset.heroLayout = heroLayout || 'default';

    // ── New: Loading style ──
    root.dataset.loadingStyle = loadingStyle || 'default';

    // ── New: Theme transition effect ──
    const effectKey = transitionEffect || 'glitch';
    root.dataset.transitionEffect = effectKey;
    if (effectKey === 'glitch') {
        const glitchPreset = glitchIntensityPresets[glitchIntensity || 'medium'] || glitchIntensityPresets.medium;
        root.style.setProperty('--glitch-shake', `${glitchPreset.shakeAmplitude}px`);
        root.style.setProperty('--glitch-flash-opacity', String(glitchPreset.flashOpacity));
        root.dataset.glitchIntensity = glitchIntensity || 'medium';
    }
};

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
    useEffect(() => {
        const loadTheme = async () => {
            try {
                // Helper: use Supabase value, else localStorage, else default
                const getVal = async (key: string, fallback: string) => {
                    const supaVal = await getSetting(key);
                    if (supaVal) return supaVal;
                    return localStorage.getItem(key) || fallback;
                };

                // Fetch settings with proper fallback chain: Supabase → localStorage → hardcoded default
                const colorThemeKey = await getVal('theme_color', 'indigo');
                const fontThemeKey = await getVal('theme_font', 'modern');
                const radiusKey = await getVal('theme_radius', 'rounded');
                const glassKey = await getVal('theme_glass', 'subtle');
                const animKey = await getVal('theme_animations', 'subtle');
                let bgStyleKey = await getVal('theme_bg_style', 'light');
                const bgColorKey = await getVal('theme_bg_color', 'slate');
                const bgPatternKey = await getVal('theme_bg_pattern', 'dots');
                const spacingKey = await getVal('theme_section_spacing', 'default');
                const navbarStyle = await getVal('theme_navbar_style', 'floating');
                const dividerStyle = await getVal('theme_divider_style', 'wave');
                const scrollProgress = await getVal('theme_scroll_progress', 'true');
                const customCursor = await getVal('theme_custom_cursor', 'true');
                const buttonStyle = await getVal('theme_button_style', 'pill');
                const shadowKey = await getVal('theme_shadow', 'subtle');
                const scrollColor = await getVal('theme_scroll_color', 'accent');
                const footerStyle = await getVal('theme_footer_style', 'dark');
                const titleStyle = await getVal('theme_title_style', 'underline');
                const heroLayout = await getVal('theme_hero_layout', 'default');
                const loadingStyle = await getVal('theme_loading_style', 'default');
                const transitionEffect = await getVal('theme_transition_effect', 'glitch');
                const glitchIntensity = await getVal('theme_glitch_intensity', 'medium');
                const darkColorKey = await getVal('theme_color_dark', colorThemeKey);
                const bgColorDark = await getVal('theme_bg_color_dark', bgColorKey);
                const bgPatternDark = await getVal('theme_bg_pattern_dark', bgPatternKey);

                // Clear legacy local storage preference to ensure time-awareness works immediately
                localStorage.removeItem('user_theme_preference');
                
                // Respect visitor's dark mode preference override for the session, otherwise use time-aware default
                const userPref = sessionStorage.getItem('user_theme_preference');
                if (userPref === 'light' || userPref === 'dark') {
                    bgStyleKey = userPref;
                } else {
                    const hour = new Date().getHours();
                    bgStyleKey = (hour < 6 || hour >= 18) ? 'dark' : 'light';
                }

                // Combine keys for single-pass application
                const combinedBgColor = `${bgColorKey}|${bgColorDark}`;
                const combinedPattern = `${bgPatternKey}|${bgPatternDark}`;

                // Apply them to document root
                applyTheme(colorThemeKey, fontThemeKey, radiusKey, glassKey, animKey, bgStyleKey, combinedBgColor, darkColorKey);
                applyExtendedTheme(combinedPattern, spacingKey, navbarStyle, dividerStyle, scrollProgress !== 'false', customCursor !== 'false', buttonStyle, shadowKey, scrollColor, footerStyle, titleStyle, heroLayout, loadingStyle, transitionEffect, glitchIntensity);
            } catch (err) {
                console.error("Failed to load custom theme:", err);
            }
        };

        // Apply cached theme immediately to avoid FOUC
        const cache = {
            color: localStorage.getItem('theme_color') || 'indigo',
            darkColor: localStorage.getItem('theme_color_dark') || localStorage.getItem('theme_color') || 'indigo',
            font: localStorage.getItem('theme_font') || 'modern',
            radius: localStorage.getItem('theme_radius') || 'rounded',
            glass: localStorage.getItem('theme_glass') || 'subtle',
            anim: localStorage.getItem('theme_animations') || 'subtle',
            bgStyle: (() => {
                const pref = sessionStorage.getItem('user_theme_preference');
                if (pref === 'light' || pref === 'dark') return pref;
                const hour = new Date().getHours();
                return (hour < 6 || hour >= 18) ? 'dark' : 'light';
            })(),
            bgColor: localStorage.getItem('theme_bg_color') || 'slate',
            bgColorDark: localStorage.getItem('theme_bg_color_dark') || localStorage.getItem('theme_bg_color') || 'slate',
            bgPatternDark: localStorage.getItem('theme_bg_pattern_dark') || localStorage.getItem('theme_bg_pattern') || 'dots'
        };

        const combinedBgColorCache = `${cache.bgColor}|${cache.bgColorDark}`;
        const combinedBgPatternCache = `${localStorage.getItem('theme_bg_pattern') || 'dots'}|${cache.bgPatternDark}`;

        applyTheme(cache.color, cache.font, cache.radius, cache.glass, cache.anim, cache.bgStyle, combinedBgColorCache, cache.darkColor);

        applyExtendedTheme(
            combinedBgPatternCache,
            localStorage.getItem('theme_section_spacing') || 'default',
            localStorage.getItem('theme_navbar_style') || 'floating',
            localStorage.getItem('theme_divider_style') || 'wave',
            localStorage.getItem('theme_scroll_progress') !== 'false',
            localStorage.getItem('theme_custom_cursor') !== 'false',
            localStorage.getItem('theme_button_style') || 'pill',
            localStorage.getItem('theme_shadow') || 'subtle',
            localStorage.getItem('theme_scroll_color') || 'accent',
            localStorage.getItem('theme_footer_style') || 'dark',
            localStorage.getItem('theme_title_style') || 'underline',
            localStorage.getItem('theme_hero_layout') || 'default',
            localStorage.getItem('theme_loading_style') || 'default',
            localStorage.getItem('theme_transition_effect') || 'glitch',
            localStorage.getItem('theme_glitch_intensity') || 'medium'
        );

        loadTheme().then(() => {
            // Re-fetch and update cache for next time
            const keys = ['theme_color', 'theme_color_dark', 'theme_font', 'theme_radius', 'theme_glass', 'theme_animations', 'theme_bg_style', 'theme_bg_color', 'theme_bg_color_dark', 'theme_bg_pattern', 'theme_bg_pattern_dark', 'theme_section_spacing', 'theme_navbar_style', 'theme_divider_style', 'theme_scroll_progress', 'theme_custom_cursor', 'theme_button_style', 'theme_shadow', 'theme_scroll_color', 'theme_footer_style', 'theme_title_style', 'theme_hero_layout', 'theme_loading_style', 'theme_transition_effect', 'theme_glitch_intensity'];
            keys.forEach(key => {
                getSetting(key).then(val => {
                    if (val) localStorage.setItem(key, val);
                });
            });
        });
    }, []);

    return (
        <>
            {children}
        </>
    );
};

export default ThemeProvider;

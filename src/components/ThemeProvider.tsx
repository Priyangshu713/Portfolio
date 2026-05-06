import React, { useEffect } from 'react';
import { getAllSettings } from '../lib/settingsStorage';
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

    // Update Favicon dynamically
    const updateFavicon = (colorStr: string) => {
        // colorStr from themes is space-separated like "99 102 241", we need "rgb(99, 102, 241)"
        let color = colorStr;
        if (!color.startsWith('rgb') && !color.startsWith('#')) {
            color = `rgb(${color.split(' ').join(', ')})`;
        }
        
        const svgContent = `<svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 528 496"><path fill="${color}" d="M53.440262,93.558548 C72.365677,108.426918 93.578453,117.119827 116.950111,120.388245 C123.506531,121.305138 130.258209,120.961922 136.920425,120.965195 C203.247910,120.997757 269.575409,120.978485 335.902924,120.980598 C381.788605,120.982063 421.189941,147.947113 436.491730,191.045624 C446.618561,219.568619 444.311798,247.702591 429.951019,274.587189 C415.126648,302.339691 392.039001,319.530426 361.866669,327.523438 C353.772736,329.667603 345.393524,330.070343 337.097137,330.111420 C300.767883,330.291473 264.437286,330.211304 228.107208,330.169250 C226.230713,330.167084 223.749725,331.086456 222.686874,328.829590 C221.793060,326.931702 223.670151,325.459320 224.648560,323.996948 C233.631195,310.570740 242.774277,297.250122 251.607437,283.726868 C253.637680,280.618652 255.971512,279.719482 259.440216,279.730560 C285.604309,279.814178 311.769226,279.665802 337.933044,279.780212 C364.550568,279.896576 388.811584,260.627625 392.232300,232.139633 C395.932709,201.322220 374.331665,176.111404 345.433655,172.074036 C341.491943,171.523331 337.459900,171.413345 333.471527,171.434921 C302.646301,171.601624 271.822876,171.308014 240.993790,171.742813 C211.843826,172.153900 182.652603,172.184784 153.526215,171.113724 C112.036835,169.588058 78.798843,151.473663 53.919827,118.195129 C45.565636,107.020432 39.568802,94.606438 35.203068,81.394035 C34.731518,79.966942 33.433823,78.446915 35.201187,76.291931 C41.116512,82.148079 46.663006,88.268791 53.440262,93.558548 z" /><path fill="${color}" d="M65.150696,170.706238 C63.042236,165.886978 61.108868,161.398926 59.184387,156.931488 C61.762978,155.667786 62.598549,157.307007 63.644333,158.176147 C83.664307,174.814514 106.558235,185.481201 132.047028,190.300064 C143.327881,192.432800 154.897659,192.653717 166.380966,192.659851 C204.867218,192.680374 243.353622,192.515823 281.839905,192.406631 C283.327240,192.402405 284.996094,191.956894 285.808289,193.661423 C286.496246,195.105270 285.316406,196.131836 284.587280,197.222610 C265.897858,225.181961 247.165329,253.112610 228.539688,281.114380 C202.810928,319.794891 177.162476,358.528809 151.482056,397.241425 C147.340240,403.485138 143.205322,409.733368 139.079376,415.987579 C137.850433,417.850464 136.529083,419.380829 133.963654,419.375824 C114.801643,419.338593 95.639496,419.373779 76.477448,419.349243 C75.892876,419.348480 75.308823,418.942505 74.171318,418.519958 C76.423988,415.101227 78.459648,411.974579 80.531944,408.872406 C116.058594,355.689362 151.590225,302.509705 187.115646,249.325836 C187.670212,248.495621 188.162186,247.623428 188.679550,246.768509 C190.593231,243.606155 189.589691,242.080307 186.005173,242.113647 C178.335663,242.184967 170.680618,242.023514 163.086029,240.815720 C118.913200,233.790680 86.454414,210.349854 65.150696,170.706238 z" /></svg>`;
        const encodedData = `data:image/svg+xml;base64,${btoa(svgContent)}`;
        let link = document.querySelector("link[rel*='icon']") as HTMLLinkElement;
        if (!link) {
            link = document.createElement('link');
            link.type = 'image/svg+xml';
            link.rel = 'icon';
            document.head.appendChild(link);
        }
        link.href = encodedData;
    };

    // Update favicon with the 500 shade of the active color
    const activeColor500 = colors['500'];
    if (activeColor500) {
        updateFavicon(activeColor500);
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
                // Fetch all settings at once to prevent connection pool blocking
                const allSettings = await getAllSettings();

                // Persist DB values to localStorage immediately so that
                // Navbar toggles and other components read the correct values
                // (critical for incognito where localStorage starts empty)
                const cacheKeys = ['theme_color', 'theme_color_dark', 'theme_font', 'theme_radius', 'theme_glass', 'theme_animations', 'theme_bg_style', 'theme_bg_color', 'theme_bg_color_dark', 'theme_bg_pattern', 'theme_bg_pattern_dark', 'theme_section_spacing', 'theme_navbar_style', 'theme_divider_style', 'theme_scroll_progress', 'theme_custom_cursor', 'theme_button_style', 'theme_shadow', 'theme_scroll_color', 'theme_footer_style', 'theme_title_style', 'theme_hero_layout', 'theme_loading_style', 'theme_transition_effect', 'theme_glitch_intensity'];
                cacheKeys.forEach(key => {
                    const val = allSettings[key];
                    if (val) localStorage.setItem(key, val);
                });

                // Helper: use Supabase value, else localStorage, else default
                const getVal = (key: string, fallback: string) => {
                    const supaVal = allSettings[key];
                    if (supaVal) return supaVal;
                    return localStorage.getItem(key) || fallback;
                };

                // Fetch settings with proper fallback chain: Supabase → localStorage → hardcoded default
                const colorThemeKey = getVal('theme_color', 'indigo');
                const fontThemeKey = getVal('theme_font', 'modern');
                const radiusKey = getVal('theme_radius', 'rounded');
                const glassKey = getVal('theme_glass', 'subtle');
                const animKey = getVal('theme_animations', 'subtle');
                let bgStyleKey = getVal('theme_bg_style', 'light');
                const bgColorKey = getVal('theme_bg_color', 'slate');
                const bgPatternKey = getVal('theme_bg_pattern', 'dots');
                const spacingKey = getVal('theme_section_spacing', 'default');
                const navbarStyle = getVal('theme_navbar_style', 'floating');
                const dividerStyle = getVal('theme_divider_style', 'wave');
                const scrollProgress = getVal('theme_scroll_progress', 'true');
                const customCursor = getVal('theme_custom_cursor', 'true');
                const buttonStyle = getVal('theme_button_style', 'pill');
                const shadowKey = getVal('theme_shadow', 'subtle');
                const scrollColor = getVal('theme_scroll_color', 'accent');
                const footerStyle = getVal('theme_footer_style', 'dark');
                const titleStyle = getVal('theme_title_style', 'underline');
                const heroLayout = getVal('theme_hero_layout', 'default');
                const loadingStyle = getVal('theme_loading_style', 'default');
                const transitionEffect = getVal('theme_transition_effect', 'glitch');
                const glitchIntensity = getVal('theme_glitch_intensity', 'medium');
                const darkColorKey = getVal('theme_color_dark', colorThemeKey);
                const bgColorDark = getVal('theme_bg_color_dark', bgColorKey);
                const bgPatternDark = getVal('theme_bg_pattern_dark', bgPatternKey);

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

        // Fetch from DB and apply — this also populates localStorage for the Navbar and other components
        loadTheme();
    }, []);

    return (
        <>
            {children}
        </>
    );
};

export default ThemeProvider;

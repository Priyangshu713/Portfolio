import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Palette, Type, Save, Check, RefreshCcw, Box, Layers, Zap, Image, LayoutGrid, Navigation, SplitSquareVertical, MousePointer2, ArrowUpDown, RotateCcw, Sparkles, Footprints, Heading, Layout, Loader, Smartphone } from 'lucide-react';
import { getSetting, setSetting, getAllSettings, updateMultipleSettings } from '../../lib/settingsStorage';
import { themes, ThemeColors, typography, radius, glassPresets, animationPresets, backgroundStyles, backgroundColors, backgroundPatterns, sectionSpacing, navbarStyles, dividerStyles, THEME_DEFAULTS, buttonStyles, shadowPresets, scrollBarColors, footerStyles, titleStyles, heroLayouts, loadingStyles, glitchIntensityPresets, transitionEffects, mobilePerformanceModes, MOBILE_PERF_DEFAULTS } from '../../lib/themeConfig';
import { applyTheme, applyExtendedTheme } from '../../components/ThemeProvider';


const ThemeCustomizer: React.FC = () => {
    const [currentColor, setCurrentColor] = useState('indigo');
    const [currentDarkColor, setCurrentDarkColor] = useState('indigo');
    const [currentFont, setCurrentFont] = useState('modern');
    const [currentRadius, setCurrentRadius] = useState('rounded');
    const [currentGlass, setCurrentGlass] = useState('subtle');
    const [currentAnim, setCurrentAnim] = useState('subtle');
    const [currentBgStyle, setCurrentBgStyle] = useState('light');
    const [currentBgColor, setCurrentBgColor] = useState('slate');
    const [currentBgColorDark, setCurrentBgColorDark] = useState('slate');
    const [currentBgPattern, setCurrentBgPattern] = useState('dots');
    const [currentBgPatternDark, setCurrentBgPatternDark] = useState('dots');
    const [currentSpacing, setCurrentSpacing] = useState('default');
    const [currentNavbar, setCurrentNavbar] = useState('floating');
    const [currentDivider, setCurrentDivider] = useState('wave');
    const [showScrollProgress, setShowScrollProgress] = useState(true);
    const [showCustomCursor, setShowCustomCursor] = useState(true);
    const [currentBtnStyle, setCurrentBtnStyle] = useState('pill');
    const [currentShadow, setCurrentShadow] = useState('subtle');
    const [currentScrollColor, setCurrentScrollColor] = useState('accent');
    const [currentFooterStyle, setCurrentFooterStyle] = useState('dark');
    const [currentTitleStyle, setCurrentTitleStyle] = useState('underline');
    const [currentHeroLayout, setCurrentHeroLayout] = useState('default');
    const [currentLoadingStyle, setCurrentLoadingStyle] = useState('default');
    const [currentTransitionEffect, setCurrentTransitionEffect] = useState('glitch');
    const [currentGlitchIntensity, setCurrentGlitchIntensity] = useState('medium');

    // Mobile Performance settings
    const [mobilePerfMode, setMobilePerfMode] = useState('auto');
    const [mobileDisableParticles, setMobileDisableParticles] = useState('auto');
    const [mobileDisableBlur, setMobileDisableBlur] = useState('auto');
    const [mobileDisableAudioReactive, setMobileDisableAudioReactive] = useState('auto');
    const [mobileDisableConfetti, setMobileDisableConfetti] = useState('auto');
    const [mobileDisableFloating, setMobileDisableFloating] = useState('auto');
    const [mobileDisableGradientAnim, setMobileDisableGradientAnim] = useState('auto');
    const [mobileDisableGlitch, setMobileDisableGlitch] = useState('auto');
    const [mobileDisableShine, setMobileDisableShine] = useState('auto');
    const [mobileSimplifiedLoading, setMobileSimplifiedLoading] = useState('auto');
    const [mobileMaxAnimated, setMobileMaxAnimated] = useState('15');
    const [mobileAudioScale, setMobileAudioScale] = useState('auto');

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    const [activeTab, setActiveTab] = useState('palette'); // 'palette', 'typography', 'materials', 'motion'

    const TABS = [
        { id: 'palette', label: 'Palette', icon: <Palette size={18} /> },
        { id: 'typography', label: 'Typography', icon: <Type size={18} /> },
        { id: 'materials', label: 'Materials', icon: <Box size={18} /> },
        { id: 'background', label: 'Background', icon: <Image size={18} /> },
        { id: 'layout', label: 'Layout', icon: <LayoutGrid size={18} /> },
        { id: 'motion', label: 'Motion', icon: <Zap size={18} /> },
        { id: 'mobile', label: 'Mobile', icon: <Smartphone size={18} /> }
    ];

    useEffect(() => {
        const loadSettings = async () => {
            try {
                const allSettings = await getAllSettings();
                
                const color = allSettings['theme_color'];
                const colorDark = allSettings['theme_color_dark'];
                const font = allSettings['theme_font'];
                const rad = allSettings['theme_radius'];
                const glass = allSettings['theme_glass'];
                const anim = allSettings['theme_animations'];
                const bgStyle = allSettings['theme_bg_style'];
                const bgColor = allSettings['theme_bg_color'];
                const bgColorDark = allSettings['theme_bg_color_dark'];
                const bgPattern = allSettings['theme_bg_pattern'];
                const bgPatternDark = allSettings['theme_bg_pattern_dark'];
                const spacing = allSettings['theme_section_spacing'];
                const navbar = allSettings['theme_navbar_style'];
                const divider = allSettings['theme_divider_style'];
                const scrollProg = allSettings['theme_scroll_progress'];
                const cursor = allSettings['theme_custom_cursor'];
                const btnStyle = allSettings['theme_button_style'];
                const shadow = allSettings['theme_shadow'];
                const scrollColor = allSettings['theme_scroll_color'];
                const footerStyle = allSettings['theme_footer_style'];
                const titleStyle = allSettings['theme_title_style'];
                const heroLayout = allSettings['theme_hero_layout'];
                const loadingStyle = allSettings['theme_loading_style'];
                const glitchEn = allSettings['theme_transition_effect'];
                const glitchInt = allSettings['theme_glitch_intensity'];

                setCurrentColor(color || 'indigo');
                setCurrentDarkColor(colorDark || color || 'indigo');
                setCurrentFont(font || 'modern');
                setCurrentRadius(rad || 'rounded');
                setCurrentGlass(glass || 'subtle');
                setCurrentAnim(anim || 'subtle');
                setCurrentBgStyle(bgStyle && backgroundStyles[bgStyle] ? bgStyle : 'light');
                setCurrentBgColor(bgColor || 'slate');
                setCurrentBgColorDark(bgColorDark || bgColor || 'slate');
                setCurrentBgPattern(bgPattern || 'dots');
                setCurrentBgPatternDark(bgPatternDark || bgPattern || 'dots');
                setCurrentSpacing(spacing || 'default');
                setCurrentNavbar(navbar || 'floating');
                setCurrentDivider(divider || 'wave');
                setShowScrollProgress(scrollProg !== 'false');
                setShowCustomCursor(cursor !== 'false');
                setCurrentBtnStyle(btnStyle || 'pill');
                setCurrentShadow(shadow || 'subtle');
                setCurrentScrollColor(scrollColor || 'accent');
                setCurrentFooterStyle(footerStyle || 'dark');
                setCurrentTitleStyle(titleStyle || 'underline');
                setCurrentHeroLayout(heroLayout || 'default');
                setCurrentLoadingStyle(loadingStyle || 'default');
                setCurrentTransitionEffect(glitchEn || 'glitch');
                setCurrentGlitchIntensity(glitchInt || 'medium');

                // Load mobile perf settings
                const mobileKeys = Object.keys(MOBILE_PERF_DEFAULTS);
                mobileKeys.forEach((key) => {
                    const val = allSettings[key] || MOBILE_PERF_DEFAULTS[key as keyof typeof MOBILE_PERF_DEFAULTS];
                    switch (key) {
                        case 'mobile_perf_mode': setMobilePerfMode(val); break;
                        case 'mobile_disable_particles': setMobileDisableParticles(val); break;
                        case 'mobile_disable_blur': setMobileDisableBlur(val); break;
                        case 'mobile_disable_audio_reactive': setMobileDisableAudioReactive(val); break;
                        case 'mobile_disable_confetti': setMobileDisableConfetti(val); break;
                        case 'mobile_disable_floating': setMobileDisableFloating(val); break;
                        case 'mobile_disable_gradient_anim': setMobileDisableGradientAnim(val); break;
                        case 'mobile_disable_glitch': setMobileDisableGlitch(val); break;
                        case 'mobile_disable_shine': setMobileDisableShine(val); break;
                        case 'mobile_simplified_loading': setMobileSimplifiedLoading(val); break;
                        case 'mobile_max_animated': setMobileMaxAnimated(val); break;
                        case 'mobile_audio_reactive_scale': setMobileAudioScale(val); break;
                    }
                });
            } catch (err) {
                console.error("Error loading theme settings:", err);
            } finally {
                setLoading(false);
            }
        };
        loadSettings();
    }, []);

    const handleSave = async () => {
        setSaving(true);
        setMessage(null);
        try {
            const settings = {
                theme_color: currentColor,
                theme_color_dark: currentDarkColor,
                theme_font: currentFont,
                theme_radius: currentRadius,
                theme_glass: currentGlass,
                theme_animations: currentAnim,
                theme_bg_style: currentBgStyle,
                theme_bg_color: currentBgColor,
                theme_bg_color_dark: currentBgColorDark,
                theme_bg_pattern: currentBgPattern,
                theme_bg_pattern_dark: currentBgPatternDark,
                theme_section_spacing: currentSpacing,
                theme_navbar_style: currentNavbar,
                theme_divider_style: currentDivider,
                theme_scroll_progress: String(showScrollProgress),
                theme_custom_cursor: String(showCustomCursor),
                theme_button_style: currentBtnStyle,
                theme_shadow: currentShadow,
                theme_scroll_color: currentScrollColor,
                theme_footer_style: currentFooterStyle,
                theme_title_style: currentTitleStyle,
                theme_hero_layout: currentHeroLayout,
                theme_loading_style: currentLoadingStyle,
                theme_transition_effect: currentTransitionEffect,
                theme_glitch_intensity: currentGlitchIntensity,
                // Mobile performance settings
                mobile_perf_mode: mobilePerfMode,
                mobile_disable_particles: mobileDisableParticles,
                mobile_disable_blur: mobileDisableBlur,
                mobile_disable_audio_reactive: mobileDisableAudioReactive,
                mobile_disable_confetti: mobileDisableConfetti,
                mobile_disable_floating: mobileDisableFloating,
                mobile_disable_gradient_anim: mobileDisableGradientAnim,
                mobile_disable_glitch: mobileDisableGlitch,
                mobile_disable_shine: mobileDisableShine,
                mobile_simplified_loading: mobileSimplifiedLoading,
                mobile_max_animated: mobileMaxAnimated,
                mobile_audio_reactive_scale: mobileAudioScale,
            };

            // Use a single batch upsert instead of 37 parallel individual requests
            // (parallel requests overwhelm the proxy and silently fail, leaving no data in Supabase)
            const saved = await updateMultipleSettings(settings);
            if (!saved) throw new Error('Batch upsert failed');

            // Update localStorage for immediate reflection on reload
            Object.entries(settings).forEach(([key, val]) => localStorage.setItem(key, val));

            // Live-apply to the actual document without a reload
            const combinedBgColor = `${currentBgColor}|${currentBgColorDark}`;
            const combinedPattern = `${currentBgPattern}|${currentBgPatternDark}`;

            applyTheme(currentColor, currentFont, currentRadius, currentGlass, currentAnim, currentBgStyle, combinedBgColor, currentDarkColor);
            applyExtendedTheme(combinedPattern, currentSpacing, currentNavbar, currentDivider, showScrollProgress, showCustomCursor, currentBtnStyle, currentShadow, currentScrollColor, currentFooterStyle, currentTitleStyle, currentHeroLayout, currentLoadingStyle, currentTransitionEffect, currentGlitchIntensity);

            setMessage({ type: 'success', text: 'Theme published live! Changes are now visible.' });
        } catch (err) {
            setMessage({ type: 'error', text: 'Failed to save settings. Please try again.' });
        } finally {
            setSaving(false);
        }
    };

    const handleReset = async () => {
        // Reset all state to defaults
        setCurrentColor(THEME_DEFAULTS.theme_color);
        setCurrentDarkColor(THEME_DEFAULTS.theme_color_dark);
        setCurrentFont(THEME_DEFAULTS.theme_font);
        setCurrentRadius(THEME_DEFAULTS.theme_radius);
        setCurrentGlass(THEME_DEFAULTS.theme_glass);
        setCurrentAnim(THEME_DEFAULTS.theme_animations);
        setCurrentBgStyle(THEME_DEFAULTS.theme_bg_style);
        setCurrentBgColor(THEME_DEFAULTS.theme_bg_color);
        setCurrentBgColorDark(THEME_DEFAULTS.theme_bg_color_dark);
        setCurrentBgPattern(THEME_DEFAULTS.theme_bg_pattern);
        setCurrentBgPatternDark(THEME_DEFAULTS.theme_bg_pattern_dark);
        setCurrentSpacing(THEME_DEFAULTS.theme_section_spacing);
        setCurrentNavbar(THEME_DEFAULTS.theme_navbar_style);
        setCurrentDivider(THEME_DEFAULTS.theme_divider_style);
        setShowScrollProgress(THEME_DEFAULTS.theme_scroll_progress === 'true');
        setShowCustomCursor(THEME_DEFAULTS.theme_custom_cursor === 'true');
        setCurrentBtnStyle(THEME_DEFAULTS.theme_button_style);
        setCurrentShadow(THEME_DEFAULTS.theme_shadow);
        setCurrentScrollColor(THEME_DEFAULTS.theme_scroll_color);
        setCurrentFooterStyle(THEME_DEFAULTS.theme_footer_style);
        setCurrentTitleStyle(THEME_DEFAULTS.theme_title_style);
        setCurrentHeroLayout(THEME_DEFAULTS.theme_hero_layout);
        setCurrentLoadingStyle(THEME_DEFAULTS.theme_loading_style);
        setCurrentTransitionEffect(THEME_DEFAULTS.theme_transition_effect);
        setCurrentGlitchIntensity(THEME_DEFAULTS.theme_glitch_intensity);
        setMessage({ type: 'success', text: 'Reset to defaults. Click Publish to save.' });
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
                <RefreshCcw className="w-10 h-10 animate-spin text-primary-500" />
                <p className="text-gray-500 font-medium animate-pulse">Initializing Theme Engine...</p>
            </div>
        );
    }

    return (
        <div className="max-w-[1400px] mx-auto pb-32"> {/* pb-32 protects against fixed footer */}
            {/* Header */}
            <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4 px-4 lg:px-0">
                <div>
                    <h1 className="text-4xl lg:text-5xl font-bold font-serif mb-3 text-gray-900">Theme Engine</h1>
                    <p className="text-gray-500 lg:text-lg">Design your portfolio's identity with instant visual feedback.</p>
                </div>
            </div>

            {/* Dual Pane Layout */}
            <div className="flex flex-col lg:flex-row gap-8 items-start relative px-4 lg:px-0">

                {/* Left Pane: Controls */}
                <div className="w-full lg:w-[450px] shrink-0 space-y-6">
                    {/* Tabs Navigation */}
                    <div className="flex flex-wrap gap-2 pb-2 -mx-4 px-4 lg:mx-0 lg:px-0">
                        {TABS.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-5 py-3 rounded-full font-bold transition-all whitespace-nowrap ${activeTab === tab.id
                                    ? 'bg-gray-900 text-white shadow-xl scale-105'
                                    : 'bg-white text-gray-600 hover:bg-gray-100 hover:text-gray-900 border border-gray-200 shadow-sm'
                                    }`}
                            >
                                {tab.icon}
                                <span>{tab.label}</span>
                            </button>
                        ))}
                    </div>

                    {/* Tab Content Box */}
                    <div className="bg-white rounded-[2.5rem] p-6 lg:p-8 border border-gray-100 shadow-xl relative min-h-[500px] overflow-hidden">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, x: -20, filter: 'blur(10px)' }}
                            animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                            transition={{ duration: 0.3, ease: 'easeInOut' }}
                            className="space-y-6"
                        >


                                {/* Palette Tab */}
                                {activeTab === 'palette' && (
                                    <div className="space-y-4">
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900 mb-1">Primary Accents</h3>
                                            <p className="text-gray-500 text-sm mb-6">Select the main color tone for buttons and highlights.</p>
                                        </div>
                                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
                                            {Object.entries(themes).map(([key, colors]) => (
                                                <button
                                                    key={key}
                                                    onClick={() => setCurrentColor(key)}
                                                    className={`group flex flex-col items-center justify-center gap-3 p-4 rounded-[1.5rem] transition-all duration-300 ${currentColor === key
                                                        ? 'bg-gray-900 text-white shadow-xl scale-110 z-10'
                                                        : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200/60'
                                                        }`}
                                                >
                                                    <div
                                                        className="w-10 h-10 rounded-full shadow-inner relative flex items-center justify-center transition-transform group-hover:scale-110"
                                                        style={{ backgroundColor: `rgb(${colors[500]})` }}
                                                    >
                                                        {currentColor === key && <Check size={16} className="text-white drop-shadow-md" />}
                                                    </div>
                                                    <span className="capitalize font-bold text-xs">
                                                        {key === 'rose' ? 'Crimson' : key}
                                                    </span>
                                                </button>
                                            ))}
                                        </div>

                                        <div className="h-px w-full bg-gray-100 my-4"></div>

                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900 mb-1">Dark Mode Accents</h3>
                                            <p className="text-gray-500 text-sm mb-6">Select a separate accent color tone specifically for Dark Mode.</p>
                                        </div>
                                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
                                            {Object.entries(themes).map(([key, colors]) => (
                                                <button
                                                    key={key}
                                                    onClick={() => setCurrentDarkColor(key)}
                                                    className={`group flex flex-col items-center justify-center gap-3 p-4 rounded-[1.5rem] transition-all duration-300 ${currentDarkColor === key
                                                        ? 'bg-gray-900 text-white shadow-xl scale-110 z-10'
                                                        : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200/60'
                                                        }`}
                                                >
                                                    <div
                                                        className="w-10 h-10 rounded-full shadow-inner relative flex items-center justify-center transition-transform group-hover:scale-110"
                                                        style={{ backgroundColor: `rgb(${colors[500]})` }}
                                                    >
                                                        {currentDarkColor === key && <Check size={16} className="text-white drop-shadow-md" />}
                                                    </div>
                                                    <span className="capitalize font-bold text-xs">
                                                        {key === 'rose' ? 'Crimson' : key}
                                                    </span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Typography Tab */}
                                {activeTab === 'typography' && (
                                    <div className="space-y-4">
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900 mb-1">Font Pairings</h3>
                                            <p className="text-gray-500 text-sm mb-6">Choose a combination of heading and body fonts.</p>
                                        </div>
                                        <div className="grid grid-cols-1 gap-4">
                                            {Object.entries(typography).map(([key, fonts]) => (
                                                <button
                                                    key={key}
                                                    onClick={() => setCurrentFont(key)}
                                                    className={`w-full text-left p-6 rounded-[2rem] transition-all relative overflow-hidden group ${currentFont === key
                                                        ? 'bg-primary-50 border-2 border-primary-500 shadow-md scale-[1.02]'
                                                        : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent hover:scale-105'
                                                        }`}
                                                >
                                                    <div className="flex items-center justify-between mb-4">
                                                        <span className={`capitalize font-bold ${currentFont === key ? 'text-primary-700' : 'text-gray-500'} tracking-wide text-xs uppercase`}>{key}</span>
                                                        {currentFont === key && <Check size={18} className="text-primary-600" />}
                                                    </div>
                                                    <div className="space-y-2">
                                                        <h3 style={{ fontFamily: fonts.serif }} className="text-4xl text-gray-900 leading-none group-hover:text-primary-600 transition-colors">Ag</h3>
                                                        <p style={{ fontFamily: fonts.sans }} className="text-sm text-gray-600 line-clamp-1">The quick brown fox jumps over the lazy dog.</p>
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Materials Tab */}
                                {activeTab === 'materials' && (
                                    <div className="space-y-8">
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900 mb-1">Corners (Radius)</h3>
                                            <p className="text-gray-500 text-sm mb-6">How sharp or rounded should interface elements be?</p>
                                            <div className="grid grid-cols-2 gap-4">
                                                {Object.entries(radius).map(([key, val]) => (
                                                    <button
                                                        key={key}
                                                        onClick={() => setCurrentRadius(key)}
                                                        className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all ${currentRadius === key
                                                            ? 'bg-primary-50 text-primary-700 font-bold outline outline-2 outline-offset-2 outline-primary-500 shadow-md'
                                                            : 'text-gray-600 bg-gray-50 hover:bg-gray-100 border border-gray-200'
                                                            }`}
                                                    >
                                                        <span className="capitalize text-sm font-bold">{key}</span>
                                                        <div className="w-6 h-6 border-2 border-current opacity-40 bg-white" style={{ borderRadius: val }} />
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="h-px bg-gray-100 w-full" />

                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900 mb-1">Glass Effect</h3>
                                            <p className="text-gray-500 text-sm mb-6">Intensity of blur and transparency on cards and navbars.</p>
                                            <div className="grid grid-cols-2 gap-4">
                                                {Object.entries(glassPresets).map(([key, val]) => (
                                                    <button
                                                        key={key}
                                                        onClick={() => setCurrentGlass(key)}
                                                        className={`w-full flex flex-col gap-3 p-4 rounded-[1.5rem] transition-all relative overflow-hidden ${currentGlass === key
                                                            ? 'bg-primary-50 text-primary-700 font-bold outline outline-2 outline-offset-2 outline-primary-500 shadow-md'
                                                            : 'text-gray-600 bg-gray-50 hover:bg-gray-100 border border-gray-200'
                                                            }`}
                                                    >
                                                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 opacity-10" />
                                                        <span className="capitalize text-sm font-bold relative z-10">{key}</span>
                                                        <div
                                                            className="w-full h-12 bg-white/20 border relative z-10 transition-all"
                                                            style={{
                                                                borderRadius: (radius as any)[currentRadius] || '12px',
                                                                backdropFilter: `blur(${val.blur})`,
                                                                opacity: val.opacity,
                                                                borderColor: val.border.split(' ')[2] || 'rgba(0,0,0,0.1)'
                                                            }}
                                                        />
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="h-px bg-gray-100 w-full" />

                                        {/* Button Style */}
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900 mb-1">Button Style</h3>
                                            <p className="text-gray-500 text-sm mb-6">How CTA buttons look across the site.</p>
                                            <div className="flex flex-col gap-3">
                                                {Object.entries(buttonStyles).map(([key, style]) => (
                                                    <button
                                                        key={key}
                                                        onClick={() => setCurrentBtnStyle(key)}
                                                        className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all ${currentBtnStyle === key
                                                            ? 'bg-primary-50 text-primary-700 font-bold outline outline-2 outline-offset-2 outline-primary-500 shadow-md'
                                                            : 'text-gray-600 bg-gray-50 hover:bg-gray-100 border border-gray-200'
                                                            }`}
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <Sparkles size={16} />
                                                            <span className="text-sm font-bold">{style.name}</span>
                                                        </div>
                                                        <span className="text-xs opacity-60">{style.description}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="h-px bg-gray-100 w-full" />

                                        {/* Shadow Intensity */}
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900 mb-1">Shadow Depth</h3>
                                            <p className="text-gray-500 text-sm mb-6">Global shadow intensity for cards and elements.</p>
                                            <div className="grid grid-cols-2 gap-3">
                                                {Object.entries(shadowPresets).map(([key, preset]) => (
                                                    <button
                                                        key={key}
                                                        onClick={() => setCurrentShadow(key)}
                                                        className={`w-full flex flex-col items-center gap-3 p-4 rounded-2xl transition-all ${currentShadow === key
                                                            ? 'bg-primary-50 text-primary-700 font-bold outline outline-2 outline-offset-2 outline-primary-500 shadow-md'
                                                            : 'text-gray-600 bg-gray-50 hover:bg-gray-100 border border-gray-200'
                                                            }`}
                                                    >
                                                        <div className="w-12 h-8 bg-white rounded-lg" style={{ boxShadow: preset.value }} />
                                                        <span className="text-sm font-bold">{preset.name}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Background Tab */}
                                {activeTab === 'background' && (
                                    <div className="space-y-8">
                                        {/* Background Mode */}
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900 mb-1">Mode</h3>
                                            <p className="text-gray-500 text-sm mb-6">Light or dark background for the portfolio.</p>
                                            <div className="grid grid-cols-2 gap-4">
                                                {Object.entries(backgroundStyles).map(([key, style]) => (
                                                    <button
                                                        key={key}
                                                        onClick={() => setCurrentBgStyle(key)}
                                                        className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all ${currentBgStyle === key
                                                            ? 'bg-primary-50 text-primary-700 font-bold outline outline-2 outline-offset-2 outline-primary-500 shadow-md'
                                                            : 'text-gray-600 bg-gray-50 hover:bg-gray-100 border border-gray-200'
                                                            }`}
                                                    >
                                                        <span className="capitalize text-sm font-bold">{style.name}</span>
                                                        <div className={`w-6 h-6 rounded-full border-2 ${key === 'dark' ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-300'}`} />
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="h-px bg-gray-100 w-full" />

                                        {/* Background Color */}
                                        <div>
                                            <div className="flex items-start justify-between mb-6">
                                                <div>
                                                    <h3 className="text-xl font-bold text-gray-900 mb-1">
                                                        Base Color {currentBgStyle === 'dark' ? '(Dark Mode)' : '(Light Mode)'}
                                                    </h3>
                                                    <p className="text-gray-500 text-sm">Select the base background color for {currentBgStyle} mode.</p>
                                                </div>
                                            </div>
                                            
                                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                                {Object.entries(backgroundStyles[currentBgStyle]?.isDark ? backgroundColors.dark : backgroundColors.light).map(([key, color]) => {
                                                    const isActive = currentBgStyle === 'dark' ? currentBgColorDark === key : currentBgColor === key;

                                                    return (
                                                        <button
                                                            key={key}
                                                            onClick={() => {
                                                                if (currentBgStyle === 'dark') {
                                                                    setCurrentBgColorDark(key);
                                                                } else {
                                                                    setCurrentBgColor(key);
                                                                }
                                                            }}
                                                            className={`flex flex-col items-center gap-2 p-3 rounded-xl transition-all ${isActive
                                                                ? 'outline outline-2 outline-offset-2 outline-primary-500 shadow-md scale-105'
                                                                : 'hover:scale-105 border border-gray-200'
                                                                }`}
                                                        >
                                                            <div className="w-8 h-8 rounded-lg border border-gray-200 shadow-inner" style={{ backgroundColor: color.value }} />
                                                            <span className="text-xs font-bold text-gray-600">{color.name}</span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        <div className="h-px bg-gray-100 w-full" />

                                        {/* Background Pattern */}
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900 mb-1">
                                                Pattern Overlay {currentBgStyle === 'dark' ? '(Dark Mode)' : '(Light Mode)'}
                                            </h3>
                                            <p className="text-gray-500 text-sm mb-6">Add a subtle pattern on top of the background for {currentBgStyle} mode.</p>
                                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                                {Object.entries(backgroundPatterns).map(([key, pat]) => {
                                                    const isActive = currentBgStyle === 'dark' ? currentBgPatternDark === key : currentBgPattern === key;

                                                    return (
                                                        <button
                                                            key={key}
                                                            onClick={() => {
                                                                if (currentBgStyle === 'dark') {
                                                                    setCurrentBgPatternDark(key);
                                                                } else {
                                                                    setCurrentBgPattern(key);
                                                                }
                                                            }}
                                                            className={`flex flex-col items-center gap-2 p-4 rounded-xl transition-all ${isActive
                                                                ? 'bg-primary-50 text-primary-700 font-bold outline outline-2 outline-offset-2 outline-primary-500 shadow-md'
                                                                : 'text-gray-600 bg-gray-50 hover:bg-gray-100 border border-gray-200'
                                                                }`}
                                                        >
                                                            {/* Pattern preview swatch */}
                                                            <div
                                                                className="w-12 h-12 rounded-lg border border-gray-200 shadow-inner bg-white"
                                                                style={pat.pattern ? {
                                                                    background: `${pat.pattern.replace(/var\(--primary-500\)/g, '99, 102, 241')}, #ffffff`,
                                                                    backgroundSize: pat.bgSize
                                                                } : {}}
                                                            />
                                                            <span className="text-xs font-bold">{pat.name}</span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Layout Tab */}
                                {activeTab === 'layout' && (
                                    <div className="space-y-8">
                                        {/* Section Spacing */}
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900 mb-1">Section Spacing</h3>
                                            <p className="text-gray-500 text-sm mb-6">How much vertical padding between portfolio sections.</p>
                                            <div className="flex flex-col gap-3">
                                                {Object.entries(sectionSpacing).map(([key, sp]) => (
                                                    <button
                                                        key={key}
                                                        onClick={() => setCurrentSpacing(key)}
                                                        className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all ${currentSpacing === key
                                                            ? 'bg-primary-50 text-primary-700 font-bold outline outline-2 outline-offset-2 outline-primary-500 shadow-md'
                                                            : 'text-gray-600 bg-gray-50 hover:bg-gray-100 border border-gray-200'
                                                            }`}
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <ArrowUpDown size={16} />
                                                            <span className="capitalize text-sm font-bold">{sp.name}</span>
                                                        </div>
                                                        <span className="font-mono text-xs opacity-60 bg-black/5 px-2 py-1 rounded-md">{sp.value}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="h-px bg-gray-100 w-full" />

                                        {/* Navbar Style */}
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900 mb-1">Navbar Style</h3>
                                            <p className="text-gray-500 text-sm mb-6">How the top navigation bar appears.</p>
                                            <div className="flex flex-col gap-3">
                                                {Object.entries(navbarStyles).map(([key, style]) => (
                                                    <button
                                                        key={key}
                                                        onClick={() => setCurrentNavbar(key)}
                                                        className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all ${currentNavbar === key
                                                            ? 'bg-primary-50 text-primary-700 font-bold outline outline-2 outline-offset-2 outline-primary-500 shadow-md'
                                                            : 'text-gray-600 bg-gray-50 hover:bg-gray-100 border border-gray-200'
                                                            }`}
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <Navigation size={16} />
                                                            <span className="text-sm font-bold">{style.name}</span>
                                                        </div>
                                                        <span className="text-xs opacity-60">{style.description}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="h-px bg-gray-100 w-full" />

                                        {/* Section Divider */}
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900 mb-1">Section Dividers</h3>
                                            <p className="text-gray-500 text-sm mb-6">Shape style for dividers between content sections.</p>
                                            <div className="grid grid-cols-2 gap-3">
                                                {dividerStyles.map(key => (
                                                    <button
                                                        key={key}
                                                        onClick={() => setCurrentDivider(key)}
                                                        className={`w-full flex items-center gap-3 p-4 rounded-2xl transition-all ${currentDivider === key
                                                            ? 'bg-primary-50 text-primary-700 font-bold outline outline-2 outline-offset-2 outline-primary-500 shadow-md'
                                                            : 'text-gray-600 bg-gray-50 hover:bg-gray-100 border border-gray-200'
                                                            }`}
                                                    >
                                                        <SplitSquareVertical size={16} />
                                                        <span className="capitalize text-sm font-bold">{key}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="h-px bg-gray-100 w-full" />

                                        {/* Toggles */}
                                        <div className="space-y-4">
                                            <h3 className="text-xl font-bold text-gray-900 mb-1">Toggles</h3>
                                            {/* Scroll Progress */}
                                            <label className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-200 cursor-pointer hover:bg-gray-100 transition-all">
                                                <div className="flex items-center gap-3">
                                                    <Layers size={16} className="text-gray-500" />
                                                    <div>
                                                        <span className="text-sm font-bold text-gray-700 block">Scroll Progress Bar</span>
                                                        <span className="text-xs text-gray-500">Colored line at the top of the page</span>
                                                    </div>
                                                </div>
                                                <div className={`w-12 h-7 rounded-full relative transition-colors ${showScrollProgress ? 'bg-primary-500' : 'bg-gray-300'}`}>
                                                    <div className={`w-5 h-5 bg-white rounded-full absolute top-1 transition-all shadow-md ${showScrollProgress ? 'left-6' : 'left-1'}`} />
                                                </div>
                                                <input type="checkbox" className="sr-only" checked={showScrollProgress} onChange={e => setShowScrollProgress(e.target.checked)} />
                                            </label>

                                            {/* Custom Cursor */}
                                            <label className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-200 cursor-pointer hover:bg-gray-100 transition-all">
                                                <div className="flex items-center gap-3">
                                                    <MousePointer2 size={16} className="text-gray-500" />
                                                    <div>
                                                        <span className="text-sm font-bold text-gray-700 block">Custom Cursor</span>
                                                        <span className="text-xs text-gray-500">Animated cursor on desktop</span>
                                                    </div>
                                                </div>
                                                <div className={`w-12 h-7 rounded-full relative transition-colors ${showCustomCursor ? 'bg-primary-500' : 'bg-gray-300'}`}>
                                                    <div className={`w-5 h-5 bg-white rounded-full absolute top-1 transition-all shadow-md ${showCustomCursor ? 'left-6' : 'left-1'}`} />
                                                </div>
                                                <input type="checkbox" className="sr-only" checked={showCustomCursor} onChange={e => setShowCustomCursor(e.target.checked)} />
                                            </label>
                                        </div>

                                        <div className="h-px bg-gray-100 w-full" />

                                        {/* Footer Style */}
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900 mb-1">Footer Style</h3>
                                            <p className="text-gray-500 text-sm mb-6">Visual appearance of the site footer.</p>
                                            <div className="flex flex-col gap-3">
                                                {Object.entries(footerStyles).map(([key, style]) => (
                                                    <button
                                                        key={key}
                                                        onClick={() => setCurrentFooterStyle(key)}
                                                        className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all ${currentFooterStyle === key
                                                            ? 'bg-primary-50 text-primary-700 font-bold outline outline-2 outline-offset-2 outline-primary-500 shadow-md'
                                                            : 'text-gray-600 bg-gray-50 hover:bg-gray-100 border border-gray-200'
                                                            }`}
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <Footprints size={16} />
                                                            <span className="text-sm font-bold">{style.name}</span>
                                                        </div>
                                                        <span className="text-xs opacity-60">{style.description}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="h-px bg-gray-100 w-full" />

                                        {/* Section Title Style */}
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900 mb-1">Section Title Style</h3>
                                            <p className="text-gray-500 text-sm mb-6">How section headings are decorated.</p>
                                            <div className="flex flex-col gap-3">
                                                {Object.entries(titleStyles).map(([key, style]) => (
                                                    <button
                                                        key={key}
                                                        onClick={() => setCurrentTitleStyle(key)}
                                                        className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all ${currentTitleStyle === key
                                                            ? 'bg-primary-50 text-primary-700 font-bold outline outline-2 outline-offset-2 outline-primary-500 shadow-md'
                                                            : 'text-gray-600 bg-gray-50 hover:bg-gray-100 border border-gray-200'
                                                            }`}
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <Heading size={16} />
                                                            <span className="text-sm font-bold">{style.name}</span>
                                                        </div>
                                                        <span className="text-xs opacity-60">{style.description}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="h-px bg-gray-100 w-full" />

                                        {/* Hero Layout */}
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900 mb-1">Hero Layout</h3>
                                            <p className="text-gray-500 text-sm mb-6">Change how the hero section is arranged.</p>
                                            <div className="flex flex-col gap-3">
                                                {Object.entries(heroLayouts).map(([key, style]) => (
                                                    <button
                                                        key={key}
                                                        onClick={() => setCurrentHeroLayout(key)}
                                                        className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all ${currentHeroLayout === key
                                                            ? 'bg-primary-50 text-primary-700 font-bold outline outline-2 outline-offset-2 outline-primary-500 shadow-md'
                                                            : 'text-gray-600 bg-gray-50 hover:bg-gray-100 border border-gray-200'
                                                            }`}
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <Layout size={16} />
                                                            <span className="text-sm font-bold">{style.name}</span>
                                                        </div>
                                                        <span className="text-xs opacity-60">{style.description}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Motion Tab */}
                                {activeTab === 'motion' && (
                                    <div className="space-y-4">
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900 mb-1">Animation Speed</h3>
                                            <p className="text-gray-500 text-sm mb-6">Control how quickly elements transition and animate across the site.</p>
                                        </div>
                                        <div className="flex flex-col gap-3">
                                            {Object.entries(animationPresets).map(([key, val]) => (
                                                <button
                                                    key={key}
                                                    onClick={() => setCurrentAnim(key)}
                                                    className={`w-full flex items-center justify-between p-5 rounded-[1.5rem] transition-all shadow-sm ${currentAnim === key
                                                        ? 'bg-gray-900 text-white shadow-xl scale-[1.02]'
                                                        : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
                                                        }`}
                                                >
                                                    <span className="capitalize font-bold text-lg">{key}</span>
                                                    <span className="font-mono text-sm opacity-60 bg-black/10 px-2 py-1 rounded-md">{val}</span>
                                                </button>
                                            ))}
                                        </div>

                                        <div className="h-px bg-gray-100 w-full" />

                                        {/* Scroll Progress Color */}
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900 mb-1">Scroll Bar Color</h3>
                                            <p className="text-gray-500 text-sm mb-6">Color gradient of the scroll progress indicator.</p>
                                            <div className="grid grid-cols-2 gap-3">
                                                {Object.entries(scrollBarColors).map(([key, preset]) => (
                                                    <button
                                                        key={key}
                                                        onClick={() => setCurrentScrollColor(key)}
                                                        className={`flex flex-col items-center gap-2 p-4 rounded-xl transition-all ${currentScrollColor === key
                                                            ? 'bg-primary-50 text-primary-700 font-bold outline outline-2 outline-offset-2 outline-primary-500 shadow-md'
                                                            : 'text-gray-600 bg-gray-50 hover:bg-gray-100 border border-gray-200'
                                                            }`}
                                                    >
                                                        <div className="w-full h-2 rounded-full" style={{ background: preset.gradient.replace(/rgb\(var\(--primary-([0-9]+)\)\)/g, (_: string, shade: string) => { const colors = themes[currentColor as keyof typeof themes]; return colors ? `rgb(${colors[shade as unknown as keyof ThemeColors]})` : 'rgb(99 102 241)'; }) }} />
                                                        <span className="text-xs font-bold">{preset.name}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="h-px bg-gray-100 w-full" />

                                        {/* Loading Screen Style */}
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900 mb-1">Loading Screen</h3>
                                            <p className="text-gray-500 text-sm mb-6">Style of the initial page loading animation.</p>
                                            <div className="flex flex-col gap-3">
                                                {Object.entries(loadingStyles).map(([key, style]) => (
                                                    <button
                                                        key={key}
                                                        onClick={() => setCurrentLoadingStyle(key)}
                                                        className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all ${currentLoadingStyle === key
                                                            ? 'bg-primary-50 text-primary-700 font-bold outline outline-2 outline-offset-2 outline-primary-500 shadow-md'
                                                            : 'text-gray-600 bg-gray-50 hover:bg-gray-100 border border-gray-200'
                                                            }`}
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <Loader size={16} />
                                                            <span className="text-sm font-bold">{style.name}</span>
                                                        </div>
                                                        <span className="text-xs opacity-60">{style.description}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="h-px bg-gray-100 w-full" />

                                        {/* Theme Transition Effect */}
                                        <div className="space-y-4">
                                            <div>
                                                <h3 className="text-xl font-bold text-gray-900 mb-1">Theme Transition</h3>
                                                <p className="text-gray-500 text-sm mb-6">Choose how the theme changes when toggling between dark and light mode.</p>
                                            </div>

                                            {/* Effect Selector */}
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                {Object.entries(transitionEffects).map(([key, effect]) => (
                                                    <button
                                                        key={key}
                                                        onClick={() => setCurrentTransitionEffect(key)}
                                                        className={`flex flex-col items-start p-4 rounded-2xl transition-all text-left ${currentTransitionEffect === key
                                                            ? 'bg-primary-50 text-primary-700 outline outline-2 outline-offset-2 outline-primary-500 shadow-md'
                                                            : 'text-gray-600 bg-gray-50 hover:bg-gray-100 border border-gray-200'
                                                            }`}
                                                    >
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <span className="text-lg">{effect.icon}</span>
                                                            <span className="font-bold text-sm">{effect.name}</span>
                                                        </div>
                                                        <span className="text-xs opacity-80 leading-relaxed">{effect.description}</span>
                                                    </button>
                                                ))}
                                            </div>

                                            {/* Glitch Intensity Selector (Contextual) */}
                                            {currentTransitionEffect === 'glitch' && (
                                                <div className="mt-4 p-4 bg-gray-50 border border-gray-200 rounded-2xl">
                                                    <label className="block text-sm font-bold text-gray-800 mb-3">Glitch Intensity</label>
                                                    <div className="grid grid-cols-1 gap-2">
                                                        {Object.entries(glitchIntensityPresets).map(([key, preset]) => (
                                                            <button
                                                                key={key}
                                                                onClick={() => setCurrentGlitchIntensity(key)}
                                                                className={`flex items-center justify-between p-3 rounded-xl transition-all ${currentGlitchIntensity === key
                                                                    ? 'bg-white border-primary-500 text-primary-700 font-bold border-2 shadow-sm'
                                                                    : 'bg-transparent border border-gray-200 text-gray-600 hover:bg-gray-100 hover:border-gray-300'
                                                                    }`}
                                                            >
                                                                <span className="text-sm font-semibold">{preset.name}</span>
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Mobile Performance Tab */}
                                {activeTab === 'mobile' && (
                                    <div className="space-y-6">
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900 mb-1">📱 Mobile Performance</h3>
                                            <p className="text-gray-500 text-sm mb-6">Control how animations and effects behave on mobile devices. Settings marked "Auto" will adapt based on the visitor's device capability.</p>
                                        </div>

                                        {/* Performance Mode */}
                                        <div>
                                            <label className="block text-sm font-bold text-gray-800 mb-3">Performance Mode</label>
                                            <div className="grid grid-cols-2 gap-3">
                                                {Object.entries(mobilePerformanceModes).map(([key, mode]) => (
                                                    <button
                                                        key={key}
                                                        onClick={() => setMobilePerfMode(key)}
                                                        className={`flex flex-col items-start p-4 rounded-2xl transition-all text-left ${mobilePerfMode === key
                                                            ? 'bg-primary-50 text-primary-700 outline outline-2 outline-offset-2 outline-primary-500 shadow-md'
                                                            : 'text-gray-600 bg-gray-50 hover:bg-gray-100 border border-gray-200'
                                                            }`}
                                                    >
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <span className="text-lg">{mode.icon}</span>
                                                            <span className="font-bold text-sm">{mode.name}</span>
                                                        </div>
                                                        <span className="text-xs opacity-80 leading-relaxed">{mode.description}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="h-px bg-gray-100 w-full" />

                                        {/* Feature Toggles */}
                                        <div className="space-y-3">
                                            <h4 className="text-lg font-bold text-gray-900">Feature Overrides</h4>
                                            <p className="text-gray-500 text-xs mb-4">"Auto" follows the performance mode. Override to force on/off.</p>

                                            {[
                                                { label: 'Disable Particles', desc: 'Hero & text snap particles', value: mobileDisableParticles, setter: setMobileDisableParticles },
                                                { label: 'Disable Heavy Blur', desc: 'backdrop-blur & blur-3xl effects', value: mobileDisableBlur, setter: setMobileDisableBlur },
                                                { label: 'Disable Audio Reactive', desc: 'Music-reactive rings & orbs', value: mobileDisableAudioReactive, setter: setMobileDisableAudioReactive },
                                                { label: 'Disable Confetti', desc: 'Button click confetti bursts', value: mobileDisableConfetti, setter: setMobileDisableConfetti },
                                                { label: 'Disable Floating Dots', desc: 'Floating accent decorations', value: mobileDisableFloating, setter: setMobileDisableFloating },
                                                { label: 'Disable Gradient Animations', desc: 'Background orb animations', value: mobileDisableGradientAnim, setter: setMobileDisableGradientAnim },
                                                { label: 'Disable Glitch Transition', desc: 'Theme switch animation', value: mobileDisableGlitch, setter: setMobileDisableGlitch },
                                                { label: 'Disable Shine Effects', desc: 'Button shine sweep & pulse-glow', value: mobileDisableShine, setter: setMobileDisableShine },
                                                { label: 'Simplified Loading', desc: 'Reduce loading screen elements', value: mobileSimplifiedLoading, setter: setMobileSimplifiedLoading },
                                            ].map(({ label, desc, value, setter }) => (
                                                <div key={label} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-200">
                                                    <div className="flex-1 min-w-0">
                                                        <span className="text-sm font-bold text-gray-700 block">{label}</span>
                                                        <span className="text-xs text-gray-500">{desc}</span>
                                                    </div>
                                                    <select
                                                        value={value}
                                                        onChange={e => setter(e.target.value)}
                                                        className="ml-3 px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-700 shrink-0"
                                                    >
                                                        <option value="auto">Auto</option>
                                                        <option value="true">Force Off</option>
                                                        <option value="false">Force On</option>
                                                    </select>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="h-px bg-gray-100 w-full" />

                                        {/* Numeric Controls */}
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-sm font-bold text-gray-800 mb-2">Max Particle Count</label>
                                                <p className="text-xs text-gray-500 mb-3">Maximum number of particles spawned on mobile</p>
                                                <div className="flex items-center gap-4">
                                                    <input
                                                        type="range"
                                                        min="0"
                                                        max="50"
                                                        value={mobileMaxAnimated}
                                                        onChange={e => setMobileMaxAnimated(e.target.value)}
                                                        className="flex-1 accent-primary-500"
                                                    />
                                                    <span className="bg-gray-100 px-3 py-1 rounded-lg font-mono text-sm font-bold text-gray-700 w-12 text-center">{mobileMaxAnimated}</span>
                                                </div>
                                            </div>

                                            <div>
                                                <label className="block text-sm font-bold text-gray-800 mb-2">Audio Reactive Scale</label>
                                                <p className="text-xs text-gray-500 mb-3">"Auto" uses device tier. Or set a specific scale (0 = off, 1 = full).</p>
                                                <select
                                                    value={mobileAudioScale}
                                                    onChange={e => setMobileAudioScale(e.target.value)}
                                                    className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-700"
                                                >
                                                    <option value="auto">Auto (device-based)</option>
                                                    <option value="0">Off (0)</option>
                                                    <option value="0.3">Subtle (0.3)</option>
                                                    <option value="0.5">Medium (0.5)</option>
                                                    <option value="0.7">High (0.7)</option>
                                                    <option value="1">Full (1.0)</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                )}
                        </motion.div>
                    </div>
                </div>

                {/* Right Pane: Live Preview */}
                <div className="w-full lg:flex-1 lg:sticky lg:top-8 xl:top-24 mt-8 lg:mt-0 z-10">
                    <div className="bg-gray-900 rounded-[2.5rem] p-3 shadow-2xl relative border border-gray-800">
                        {/* Fake Browser Header */}
                        <div className="flex items-center gap-3 px-3 py-2 mb-2">
                            <div className="flex gap-2">
                                <div className="w-3 h-3 rounded-full bg-red-500/80" />
                                <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                                <div className="w-3 h-3 rounded-full bg-green-500/80" />
                            </div>
                            <div className="flex-1 bg-white/10 rounded-xl h-7 flex items-center px-4 justify-center text-[10px] text-white/50 font-mono tracking-widest uppercase">
                                Localhost:5173 - Preview
                            </div>
                        </div>

                        {/* Live Preview Content Canvas */}
                        <div
                            data-bg-pattern={currentBgPattern}
                            data-theme-preview="true"
                            data-title-style={currentTitleStyle}
                            data-btn-style={currentBtnStyle}
                            className="aspect-[4/5] sm:aspect-video lg:aspect-[4/3] rounded-[2rem] overflow-hidden transition-all duration-700 relative shadow-inner"
                            style={{
                                fontFamily: typography[currentFont]?.sans,
                                '--shadow-base': shadowPresets[currentShadow]?.value || 'none',
                                '--btn-radius': {'pill':'9999px', 'square':'4px', 'ghost':'8px', 'gradient':'12px', 'threed':'12px'}[currentBtnStyle] || '9999px',
                                backgroundColor: (backgroundStyles[currentBgStyle]?.isDark ? backgroundColors.dark : backgroundColors.light)[currentBgColor]?.value || '#ffffff',
                                backgroundImage: (() => {
                                    const patternConfig = backgroundPatterns[currentBgPattern];
                                    if (patternConfig?.pattern) {
                                        return patternConfig.pattern.replace(/var\(--primary-([0-9]+)\)/g, (_, shade) => themes[currentColor][shade as keyof ThemeColors] as string);
                                    }
                                    return 'none';
                                })(),
                                backgroundSize: backgroundPatterns[currentBgPattern]?.bgSize || 'auto',
                                color: (backgroundStyles[currentBgStyle]?.isDark ? backgroundColors.dark : backgroundColors.light)[currentBgColor]?.text || '#000000'
                            } as React.CSSProperties}
                        >
                            <nav
                                className="absolute top-0 w-full z-[100] h-14 px-5 flex items-center justify-between transition-all border-b"
                                style={{
                                    backdropFilter: `blur(${glassPresets[currentGlass as keyof typeof glassPresets].blur})`,
                                    backgroundColor: backgroundStyles[currentBgStyle]?.isDark
                                        ? `rgba(15, 23, 42, ${glassPresets[currentGlass as keyof typeof glassPresets].opacity})`
                                        : `rgba(255, 255, 255, ${glassPresets[currentGlass as keyof typeof glassPresets].opacity})`,
                                    borderColor: glassPresets[currentGlass as keyof typeof glassPresets].border.split(' ')[2]
                                }}
                            >
                                <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-[10px] shadow-sm transform transition-transform" style={{ background: `rgb(${themes[currentColor][500]})`, color: 'white' }}>P</div>
                                <div className="flex gap-3">
                                    {[1, 2, 3].map(i => <div key={i} className="w-8 h-1.5 bg-current opacity-20 rounded-full" />)}
                                </div>
                            </nav>

                            {/* Scaled Mini-Browser view simulating the Hero component natively */}
                            <div className="absolute top-14 left-0 w-[150%] h-[150%] sm:w-[200%] sm:h-[200%] origin-top-left scale-[0.666] sm:scale-[0.5] overflow-y-auto no-scrollbar pointer-events-none bg-[var(--page-bg)] selection:bg-[rgb(var(--primary-500))]">
                                {/* Static Mockup of the Home Page to avoid tailwind issues and dark mode bleeding */}
                                <div
                                    className="min-h-[150vh] relative pt-0"
                                    style={{
                                        '--primary-50': themes[currentColor]['50'],
                                        '--primary-100': themes[currentColor]['100'],
                                        '--primary-200': themes[currentColor]['200'],
                                        '--primary-300': themes[currentColor]['300'],
                                        '--primary-400': themes[currentColor]['400'],
                                        '--primary-500': themes[currentColor]['500'],
                                        '--primary-600': themes[currentColor]['600'],
                                        '--primary-700': themes[currentColor]['700'],
                                        '--primary-800': themes[currentColor]['800'],
                                        '--primary-900': themes[currentColor]['900'],
                                        '--page-bg-color': (backgroundStyles[currentBgStyle]?.isDark ? backgroundColors.dark : backgroundColors.light)[currentBgColor]?.value || '#ffffff',
                                        '--page-bg-image': (() => {
                                            const patternConfig = backgroundPatterns[currentBgPattern];
                                            if (patternConfig?.pattern) {
                                                return patternConfig.pattern.replace(/var\(--primary-([0-9]+)\)/g, (_, shade) => themes[currentColor][shade as keyof ThemeColors] as string);
                                            }
                                            return 'none';
                                        })(),
                                        '--text-main': (backgroundStyles[currentBgStyle]?.isDark ? backgroundColors.dark : backgroundColors.light)[currentBgColor]?.text || '#000000',
                                        '--font-sans': typography[currentFont]?.sans,
                                        '--font-serif': typography[currentFont]?.serif,
                                        '--radius': (radius as any)[currentRadius],
                                        '--glass-blur': glassPresets[currentGlass as keyof typeof glassPresets].blur,
                                        '--glass-opacity': glassPresets[currentGlass as keyof typeof glassPresets].opacity,
                                        '--glass-border': glassPresets[currentGlass as keyof typeof glassPresets].border,
                                        '--glass-glow': glassPresets[currentGlass as keyof typeof glassPresets].glow,
                                        '--animation-duration': (animationPresets as any)[currentAnim],
                                        backgroundColor: 'var(--page-bg-color)',
                                        backgroundImage: 'var(--page-bg-image)',
                                        backgroundSize: backgroundPatterns[currentBgPattern]?.bgSize || 'auto',
                                        color: 'var(--text-main)',
                                    } as any}
                                >
                                    {/* Setup explicit light or dark text based on mode, overriding parent tailwind leaks */}
                                    <div className="w-full h-full font-sans relative overflow-hidden" style={{ color: backgroundStyles[currentBgStyle]?.isDark ? '#f8fafc' : '#0f172a', backgroundColor: (backgroundStyles[currentBgStyle]?.isDark ? backgroundColors.dark : backgroundColors.light)[currentBgColor]?.value || '#f8fafc' }}>

                                        {/* Navbar Mock */}
                                        <header className="fixed top-0 w-full z-50 transition-all duration-300 py-4" style={{ backdropFilter: 'blur(var(--glass-blur))', backgroundColor: backgroundStyles[currentBgStyle]?.isDark ? 'rgba(15, 23, 42, 0.4)' : 'rgba(255, 255, 255, 0.4)' }}>
                                            <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <Box className="w-8 h-8 text-[rgb(var(--primary-600))]" />
                                                    <span className="font-serif font-bold text-xl tracking-tight">Priyangshu</span>
                                                </div>
                                                <div className="hidden md:flex gap-8">
                                                    <span className="font-medium text-sm text-[rgb(var(--primary-500))] relative after:absolute after:bottom-[-4px] after:left-0 after:w-full after:h-[2px] after:bg-[rgb(var(--primary-500))]">Home</span>
                                                    <span className="font-medium opacity-70 text-sm" style={{ color: 'var(--text-main)' }}>About</span>
                                                    <span className="font-medium opacity-70 text-sm" style={{ color: 'var(--text-main)' }}>Skills</span>
                                                    <span className="font-medium opacity-70 text-sm" style={{ color: 'var(--text-main)' }}>Projects</span>
                                                    <span className="font-medium opacity-70 text-sm" style={{ color: 'var(--text-main)' }}>Research</span>
                                                    <span className="font-medium opacity-70 text-sm" style={{ color: 'var(--text-main)' }}>Blogs</span>
                                                    <span className="font-medium opacity-70 text-sm" style={{ color: 'var(--text-main)' }}>Testimonials</span>
                                                    <span className="font-medium opacity-70 text-sm" style={{ color: 'var(--text-main)' }}>Contact</span>
                                                </div>
                                                <div className="px-6 py-2.5 rounded-full font-medium shadow-md" style={{ backgroundColor: 'rgb(var(--primary-500))', color: '#fff' }}>Hire Me</div>
                                            </div>
                                        </header>

                                        {/* Hero Section Mock */}
                                        <div className="min-h-screen flex items-center pt-20 px-6 max-w-7xl mx-auto">
                                            <div className="flex flex-col md:flex-row items-center w-full relative">

                                                {/* Text Block */}
                                                <div className="flex-1 w-full md:w-1/2 pr-0 md:pr-12 mt-12 md:mt-0 text-center md:text-right flex flex-col items-center md:items-end z-10">
                                                    <p className="font-bold mb-4 tracking-wider uppercase text-sm" style={{ color: 'rgb(var(--primary-600))' }}>Hi, I'm</p>
                                                    <h1 className="text-6xl lg:text-7xl font-serif font-bold mb-4 leading-[1.1]" style={{ color: 'var(--text-main)' }}>Priyangshu Dutta</h1>
                                                    <h2 className="text-2xl lg:text-3xl font-serif mb-8 flex items-center gap-4 flex-row-reverse" style={{ color: 'rgb(var(--primary-500))' }}>
                                                        Insight Generator
                                                        <span className="w-12 h-1 hidden md:block" style={{ backgroundColor: 'rgb(var(--primary-500))' }}></span>
                                                    </h2>
                                                    <p className="text-lg mb-10 max-w-xl leading-relaxed opacity-70" style={{ color: 'var(--text-main)' }}>
                                                        From MESSY datasets to CLEAR decisions — I find the story hidden in your numbers. Companies have saved THOUSANDS using insights I've uncovered. Curious what I could find in YOUR data?
                                                    </p>

                                                    {/* CTA Buttons */}
                                                    <div className="flex flex-wrap gap-4 justify-center md:justify-end">
                                                        <div className="btn btn-primary px-6 py-3 font-medium shadow-md transition-all cursor-pointer flex items-center justify-center text-center" style={{ borderRadius: 'var(--btn-radius)', backgroundColor: currentBtnStyle === 'ghost' || currentBtnStyle === 'gradient' ? 'transparent' : 'rgb(var(--primary-500))', color: currentBtnStyle === 'ghost' ? 'rgb(var(--primary-500))' : '#fff' }}>
                                                            View My Work
                                                        </div>
                                                        <div className="px-6 py-3 font-medium border-2 flex items-center justify-center text-center gap-2 cursor-pointer transition-all hover:bg-black/5" style={{ borderRadius: 'var(--btn-radius)', borderColor: 'rgb(var(--primary-500))', color: 'rgb(var(--primary-500))' }}>
                                                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                                                            Download CV
                                                        </div>
                                                    </div>

                                                    {/* Stats Mocks */}
                                                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-16 w-full max-w-3xl ml-auto">
                                                        <div className="p-4 rounded-[var(--radius)] shadow-sm border border-black/5" style={{ backgroundColor: backgroundStyles[currentBgStyle]?.isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, var(--glass-opacity))', backdropFilter: 'blur(var(--glass-blur))' }}>
                                                            <div className="flex gap-2 items-center mb-2">
                                                                <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold" style={{ backgroundColor: 'rgba(var(--primary-500) / 0.1)', color: 'rgb(var(--primary-600))' }}><Zap size={16} /></div>
                                                                <span className="text-[10px] uppercase font-bold text-green-700 bg-green-100 px-2 py-0.5 rounded-full flex items-center gap-1"><span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span> Live</span>
                                                            </div>
                                                            <div className="text-2xl font-bold font-serif" style={{ color: 'var(--text-main)' }}>1337+</div>
                                                            <div className="text-xs font-medium opacity-60" style={{ color: 'var(--text-main)' }}>Live Page Views</div>
                                                        </div>
                                                        <div className="p-4 rounded-[var(--radius)] shadow-sm border border-black/5" style={{ backgroundColor: backgroundStyles[currentBgStyle]?.isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, var(--glass-opacity))', backdropFilter: 'blur(var(--glass-blur))' }}>
                                                            <div className="flex gap-2 items-center mb-2">
                                                                <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold" style={{ backgroundColor: 'rgba(var(--primary-500) / 0.1)', color: 'rgb(var(--primary-600))' }}><Box size={16} /></div>
                                                            </div>
                                                            <div className="text-2xl font-bold font-serif" style={{ color: 'var(--text-main)' }}>1M+</div>
                                                            <div className="text-xs font-medium opacity-60" style={{ color: 'var(--text-main)' }}>Data Points</div>
                                                        </div>
                                                        <div className="p-4 rounded-[var(--radius)] shadow-sm border border-black/5" style={{ backgroundColor: backgroundStyles[currentBgStyle]?.isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, var(--glass-opacity))', backdropFilter: 'blur(var(--glass-blur))' }}>
                                                            <div className="flex gap-2 items-center mb-2">
                                                                <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold" style={{ backgroundColor: 'rgba(var(--primary-500) / 0.1)', color: 'rgb(var(--primary-600))' }}><Layers size={16} /></div>
                                                            </div>
                                                            <div className="text-2xl font-bold font-serif" style={{ color: 'var(--text-main)' }}>25+</div>
                                                            <div className="text-xs font-medium opacity-60" style={{ color: 'var(--text-main)' }}>Projects Built</div>
                                                        </div>
                                                        <div className="p-4 rounded-[var(--radius)] shadow-sm border border-black/5" style={{ backgroundColor: backgroundStyles[currentBgStyle]?.isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, var(--glass-opacity))', backdropFilter: 'blur(var(--glass-blur))' }}>
                                                            <div className="flex gap-2 items-center mb-2">
                                                                <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold" style={{ backgroundColor: 'rgba(var(--primary-500) / 0.1)', color: 'rgb(var(--primary-600))' }}><Check size={16} /></div>
                                                            </div>
                                                            <div className="text-2xl font-bold font-serif" style={{ color: 'var(--text-main)' }}>97%</div>
                                                            <div className="text-xs font-medium opacity-60" style={{ color: 'var(--text-main)' }}>ML Accuracy</div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex-1 w-full md:w-1/2 flex justify-center order-first md:order-last">
                                                    <div className="relative w-80 h-80 md:w-96 md:h-96">
                                                        <div className="absolute inset-0 rounded-full transform translate-x-4 translate-y-4" style={{ backgroundColor: 'rgba(var(--primary-500) / 0.15)' }}></div>
                                                        <div className="absolute inset-0 rounded-full border-4 shadow-xl overflow-hidden" style={{ borderColor: 'rgba(255,255,255,0.8)' }}>
                                                            <div className="w-full h-full bg-gray-200" style={{ backgroundImage: 'url(/asset/profile/Normal-profile.png)', backgroundSize: 'cover', backgroundPosition: 'center' }} />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Mock Section for Title Styles Preview */}
                                        <div className="py-20 px-6 max-w-7xl mx-auto" style={{ borderTop: `1px solid ${backgroundStyles[currentBgStyle]?.isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'}` }}>
                                            <h2 className={`section-title ${currentTitleStyle === 'underline' ? 'animate-underline' : ''}`} data-badge="Preview">
                                                <span style={{ color: 'var(--text-main)' }}>Section Title</span>
                                            </h2>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12">
                                                <div className="p-6 rounded-[var(--radius)] shadow-[var(--shadow-base)] border border-black/5" style={{ backgroundColor: backgroundStyles[currentBgStyle]?.isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, var(--glass-opacity))', backdropFilter: 'blur(var(--glass-blur))' }}>
                                                    <h3 className="text-xl font-bold mb-3 font-serif" style={{ color: 'var(--text-main)' }}>Design System</h3>
                                                    <p className="font-medium text-sm leading-relaxed" style={{ color: 'var(--text-main)', opacity: 0.7 }}>Scroll down to see how your selected section title style looks in a real context.</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Fixed Action Bar at Bottom (The "Dock") */}
            <div className="fixed bottom-0 left-0 lg:left-64 xl:left-72 right-0 bg-white/60 backdrop-blur-2xl border-t border-gray-200/50 shadow-[0_-20px_40px_rgba(0,0,0,0.03)] z-[100] transition-all">
                <div className="max-w-6xl mx-auto px-6 py-4 lg:py-5 flex flex-col sm:flex-row justify-between items-center gap-4">

                    {/* Status / Message Area */}
                    <div className="flex items-center gap-3">
                        <AnimatePresence mode="wait">
                            {message ? (
                                <motion.div
                                    key="msg"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}
                                >
                                    {message.type === 'success' ? <Check size={16} /> : <Zap size={16} />}
                                    {message.text}
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="status"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="hidden sm:flex items-center gap-2 text-gray-500 font-medium text-sm"
                                >
                                    <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse" />
                                    Unsaved changes. Previewing locally on right.
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 w-full sm:w-auto">
                        <button
                            onClick={handleReset}
                            className="flex items-center justify-center gap-2 px-5 py-3.5 bg-white hover:bg-gray-50 text-gray-700 rounded-2xl transition-all shadow-md border border-gray-200 text-sm font-bold"
                        >
                            <RotateCcw size={16} />
                            <span>Reset</span>
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-8 py-3.5 bg-gray-900 hover:bg-black text-white rounded-2xl transition-all shadow-xl hover:-translate-y-1 hover:shadow-2xl disabled:opacity-50 disabled:hover:translate-y-0 text-sm lg:text-base font-bold overflow-hidden relative group"
                        >
                            {/* Button Highlight Effect */}
                            <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />

                            {saving ? <RefreshCcw className="w-5 h-5 animate-spin relative z-10" /> : <Save size={18} className="relative z-10" />}
                            <span className="relative z-10">{saving ? 'Publishing...' : 'Publish Theme Live'}</span>
                        </button>
                    </div>
                </div>
            </div>
        </div >
    );
};

export default ThemeCustomizer;

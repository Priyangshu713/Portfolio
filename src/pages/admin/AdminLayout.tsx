import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { BookOpen, LogOut, MessageSquare, FolderKanban, GraduationCap, Cpu, FileText, BarChart3, Mail, Zap, Palette, Contact2, Music, LineChart, X } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { getMessages } from '../../lib/messageStorage';

const AdminLayout: React.FC = () => {
    const location = useLocation();
    const [unreadMessages, setUnreadMessages] = useState(0);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Fetch unread count on mount and when location changes to keep it somewhat fresh
    useEffect(() => {
        const fetchUnread = async () => {
            const msgs = await getMessages();
            setUnreadMessages(msgs.filter(m => !m.is_read).length);
        };
        fetchUnread();
    }, [location.pathname]);

    // Close sidebar on route change (mobile)
    useEffect(() => {
        setSidebarOpen(false);
    }, [location.pathname]);

    // Lock body scroll when sidebar is open on mobile
    useEffect(() => {
        if (sidebarOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => { document.body.style.overflow = ''; };
    }, [sidebarOpen]);

    // Add admin-panel class to body so global cursor:none rule is scoped out
    useEffect(() => {
        document.body.classList.add('admin-panel');
        return () => {
            document.body.classList.remove('admin-panel');
        };
    }, []);

    const navLinks = (
        <>
            {/* Communication */}
            <div className="space-y-2">
                <p className="px-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-4">Communication</p>
                <Link
                    to="/admin/messages"
                    className={`flex justify-between items-center px-4 py-3 rounded-xl transition-all ${location.pathname.startsWith('/admin/messages')
                        ? 'bg-primary-50 text-primary-600 font-medium'
                        : 'text-gray-600 hover:bg-gray-50'
                        }`}
                >
                    <div className="flex items-center gap-3">
                        <Mail size={18} />
                        <span className="text-sm">Inbox</span>
                    </div>
                    {unreadMessages > 0 && (
                        <span className="flex h-5 items-center justify-center rounded-full bg-red-500 px-2 text-[10px] font-bold text-white shadow">
                            {unreadMessages}
                        </span>
                    )}
                </Link>
                <Link
                    to="/admin/analytics"
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${location.pathname.startsWith('/admin/analytics')
                        ? 'bg-primary-50 text-primary-600 font-medium'
                        : 'text-gray-600 hover:bg-gray-50'
                        }`}
                >
                    <LineChart size={18} />
                    <span className="text-sm">Analytics & Leads</span>
                </Link>
            </div>

            {/* Content Group */}
            <div className="space-y-1">
                <p className="px-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-4">Content</p>
                <Link
                    to="/admin"
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${location.pathname === '/admin'
                        ? 'bg-primary-50 text-primary-600 font-medium'
                        : 'text-gray-600 hover:bg-gray-50'
                        }`}
                >
                    <BookOpen size={18} />
                    <span className="text-sm">Blogs</span>
                </Link>
                <Link
                    to="/admin/projects"
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${location.pathname.startsWith('/admin/projects')
                        ? 'bg-primary-50 text-primary-600 font-medium'
                        : 'text-gray-600 hover:bg-gray-50'
                        }`}
                >
                    <FolderKanban size={18} />
                    <span className="text-sm">Projects</span>
                </Link>
                <Link
                    to="/admin/testimonials"
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${location.pathname.startsWith('/admin/testimonials')
                        ? 'bg-primary-50 text-primary-600 font-medium'
                        : 'text-gray-600 hover:bg-gray-50'
                        }`}
                >
                    <MessageSquare size={18} />
                    <span className="text-sm">Testimonials</span>
                </Link>
                <Link
                    to="/admin/story"
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${location.pathname.startsWith('/admin/story')
                        ? 'bg-primary-50 text-primary-600 font-medium'
                        : 'text-gray-600 hover:bg-gray-50'
                        }`}
                >
                    <GraduationCap size={18} />
                    <span className="text-sm">My Story</span>
                </Link>
                <Link
                    to="/admin/research"
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${location.pathname.startsWith('/admin/research')
                        ? 'bg-primary-50 text-primary-600 font-medium'
                        : 'text-gray-600 hover:bg-gray-50'
                        }`}
                >
                    <FileText size={18} />
                    <span className="text-sm">Research</span>
                </Link>
            </div>

            {/* Customization Group */}
            <div className="space-y-1 pb-4">
                <p className="px-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-4">Customization</p>
                <Link
                    to="/admin/skills"
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${location.pathname.startsWith('/admin/skills')
                        ? 'bg-primary-50 text-primary-600 font-medium'
                        : 'text-gray-600 hover:bg-gray-50'
                        }`}
                >
                    <Cpu size={18} />
                    <span className="text-sm">Skills Radar</span>
                </Link>
                <Link
                    to="/admin/hero-stats"
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${location.pathname.startsWith('/admin/hero-stats')
                        ? 'bg-primary-50 text-primary-600 font-medium'
                        : 'text-gray-600 hover:bg-gray-50'
                        }`}
                >
                    <Zap size={18} />
                    <span className="text-sm">Hero Stats</span>
                </Link>
                <Link
                    to="/admin/stats"
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${location.pathname.startsWith('/admin/stats')
                        ? 'bg-primary-50 text-primary-600 font-medium'
                        : 'text-gray-600 hover:bg-gray-50'
                        }`}
                >
                    <BarChart3 size={18} />
                    <span className="text-sm">About Stats</span>
                </Link>
                <Link
                    to="/admin/resume"
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${location.pathname.startsWith('/admin/resume')
                        ? 'bg-primary-50 text-primary-600 font-medium'
                        : 'text-gray-600 hover:bg-gray-50'
                        }`}
                >
                    <FileText size={18} />
                    <span className="text-sm">Resume Link</span>
                </Link>
                <Link
                    to="/admin/contact-social"
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${location.pathname.startsWith('/admin/contact-social')
                        ? 'bg-primary-50 text-primary-600 font-medium'
                        : 'text-gray-600 hover:bg-gray-50'
                        }`}
                >
                    <Contact2 size={18} />
                    <span className="text-sm">Contact & Social</span>
                </Link>
                <Link
                    to="/admin/theme"
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${location.pathname.startsWith('/admin/theme')
                        ? 'bg-primary-50 text-primary-600 font-medium'
                        : 'text-gray-600 hover:bg-gray-50'
                        }`}
                >
                    <Palette size={18} />
                    <span className="text-sm">Theme Engine</span>
                </Link>
                <Link
                    to="/admin/music"
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${location.pathname.startsWith('/admin/music')
                        ? 'bg-primary-50 text-primary-600 font-medium'
                        : 'text-gray-600 hover:bg-gray-50'
                        }`}
                >
                    <Music size={18} />
                    <span className="text-sm">Music Manager</span>
                </Link>
                <Link
                    to="/admin/recruiter"
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${location.pathname.startsWith('/admin/recruiter')
                        ? 'bg-primary-50 text-primary-600 font-medium'
                        : 'text-gray-600 hover:bg-gray-50'
                        }`}
                >
                    <Zap size={18} />
                    <span className="text-sm">Recruiter Mode</span>
                </Link>
            </div>
        </>
    );

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Hide custom cursor in admin panel */}
            <style>{`
                .custom-cursor { display: none !important; }
                body, a, button, input, textarea { cursor: auto !important; }
            `}</style>

            {/* Mobile Overlay Backdrop */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 md:hidden transition-opacity"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar — slides in on mobile, always visible on md+ */}
            <aside className={`
                fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 flex flex-col
                transition-transform duration-300 ease-in-out
                ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
                md:translate-x-0
            `}>
                <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                    <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        <BookOpen className="text-primary-500" />
                        Admin Panel
                    </h1>
                    {/* Close button — mobile only */}
                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="md:hidden p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                <nav className="p-4 pb-12 flex-1 overflow-y-auto space-y-8 custom-scrollbar" data-lenis-prevent="true">
                    {navLinks}
                </nav>
            </aside>

            {/* Main Content */}
            <main className="flex-1 md:ml-64 min-h-screen flex flex-col">
                <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 md:px-8 sticky top-0 z-30">
                    <div className="flex items-center gap-3">
                        {/* Hamburger toggle — mobile only */}
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="md:hidden p-2 text-primary-500 hover:bg-primary-50 rounded-lg transition-colors shadow-sm bg-white border border-gray-100"
                        >
                            <BookOpen size={20} />
                        </button>
                        <span className="text-sm font-medium text-gray-400 capitalize">
                            {location.pathname.split('/').filter(Boolean).pop()?.replace(/-/g, ' ') || 'Dashboard'}
                        </span>
                    </div>

                    <button
                        onClick={async () => {
                            await supabase.auth.signOut();
                            window.location.href = '/';
                        }}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all font-medium border border-transparent hover:border-red-100"
                    >
                        <LogOut size={16} />
                        <span className="hidden sm:inline">Exit Admin</span>
                    </button>
                </header>

                <div className="flex-1 overflow-y-auto">
                    <div className="max-w-5xl mx-auto p-4 md:p-8 pb-16">
                        <Outlet />
                    </div>
                </div>
            </main>
        </div>
    );
};

export default AdminLayout;

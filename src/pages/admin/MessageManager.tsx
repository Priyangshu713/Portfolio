import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Trash2, CheckCircle, Reply, Search, RefreshCw, MailOpen, Inbox } from 'lucide-react';
import { getMessages, markMessageAsRead, markMessageAsUnread, deleteMessage, Message } from '../../lib/messageStorage';

const MessageManager: React.FC = () => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchMessages = async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);

        const data = await getMessages();
        setMessages(data);

        if (isRefresh) setRefreshing(false);
        else setLoading(false);
    };

    useEffect(() => {
        fetchMessages();
    }, []);

    const handleReadMessage = async (msg: Message) => {
        setSelectedMessage(msg);
        if (!msg.is_read) {
            await markMessageAsRead(msg.id);
            // Optimistic update
            setMessages(messages.map(m => m.id === msg.id ? { ...m, is_read: true } : m));
            setSelectedMessage(prev => prev && prev.id === msg.id ? { ...prev, is_read: true } : prev);
        }
    };

    const handleToggleUnread = async (e: React.MouseEvent, msg: Message) => {
        e.stopPropagation();
        if (msg.is_read) {
            await markMessageAsUnread(msg.id);
            setMessages(messages.map(m => m.id === msg.id ? { ...m, is_read: false } : m));
            if (selectedMessage?.id === msg.id) {
                setSelectedMessage({ ...msg, is_read: false });
            }
        } else {
            await markMessageAsRead(msg.id);
            setMessages(messages.map(m => m.id === msg.id ? { ...m, is_read: true } : m));
            if (selectedMessage?.id === msg.id) {
                setSelectedMessage({ ...msg, is_read: true });
            }
        }
    };

    const handleDelete = async (e: React.MouseEvent, id: number) => {
        e.stopPropagation();
        if (confirm('Are you sure you want to delete this message? This cannot be undone.')) {
            await deleteMessage(id);
            setMessages(messages.filter(m => m.id !== id));
            if (selectedMessage?.id === id) {
                setSelectedMessage(null);
            }
        }
    };

    // Filter messages based on search term
    const filteredMessages = useMemo(() => {
        return messages.filter(m =>
            m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            m.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
            m.message.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [messages, searchTerm]);

    // Format date as DD/MM/YYYY
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    // Format full date time
    const formatDateTime = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    };

    return (
        <div className="flex flex-col h-full min-h-[85vh]">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                        <div className="p-3 bg-primary-100 text-primary-600 rounded-xl">
                            <Inbox size={28} />
                        </div>
                        Contact Inbox
                    </h1>
                    <p className="text-gray-500 mt-2 ml-1">Read and reply to your website visitors</p>
                </div>

                <button
                    onClick={() => fetchMessages(true)}
                    disabled={refreshing}
                    className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors shadow-sm disabled:opacity-50"
                >
                    <RefreshCw size={18} className={refreshing ? "animate-spin text-primary-500" : ""} />
                    {refreshing ? 'Syncing...' : 'Refresh'}
                </button>
            </div>

            <div className="flex flex-col md:flex-row gap-6 flex-1 min-h-0 bg-white p-4 sm:p-6 rounded-3xl shadow-sm border border-gray-100">
                {/* Left Pane: Message List */}
                <div className="w-full md:w-[35%] flex flex-col bg-gray-50/50 rounded-2xl border border-gray-100 overflow-hidden h-[650px]">
                    <div className="p-4 border-b border-gray-100 bg-white">
                        <div className="flex justify-between items-center mb-4">
                            <span className="font-bold text-gray-800 text-lg">Messages</span>
                            <span className="text-xs font-bold bg-primary-100 text-primary-700 px-3 py-1 rounded-full border border-primary-200">
                                {messages.filter(m => !m.is_read).length} unread
                            </span>
                        </div>

                        {/* Search Bar */}
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                            <input
                                type="text"
                                placeholder="Search messages..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all placeholder-gray-400"
                            />
                        </div>
                    </div>

                    <div className="overflow-y-auto flex-1 p-3 custom-scrollbar">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-3">
                                <RefreshCw className="animate-spin text-primary-400" size={24} />
                                <span className="text-sm font-medium">Loading inbox...</span>
                            </div>
                        ) : filteredMessages.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-gray-400 text-center px-4">
                                <MailOpen size={40} className="mb-3 text-gray-300" />
                                <p className="text-sm font-medium text-gray-500">
                                    {searchTerm ? "No messages match your search." : "You have no messages yet."}
                                </p>
                            </div>
                        ) : (
                            <ul className="space-y-2">
                                <AnimatePresence initial={false}>
                                    {filteredMessages.map((msg) => (
                                        <motion.li
                                            key={msg.id}
                                            layout
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.95 }}
                                            transition={{ duration: 0.2 }}
                                        >
                                            <button
                                                onClick={() => handleReadMessage(msg)}
                                                className={`w-full text-left p-4 rounded-xl transition-all border relative overflow-hidden group ${selectedMessage?.id === msg.id
                                                        ? 'bg-primary-50 border-primary-300 shadow-sm ring-1 ring-primary-100'
                                                        : msg.is_read
                                                            ? 'bg-white border-gray-200 hover:border-primary-300 hover:shadow-sm'
                                                            : 'bg-white border-transparent shadow-sm'
                                                    }`}
                                            >
                                                {/* Fancy unread gradient bar on the left edge */}
                                                {!msg.is_read && (
                                                    <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-primary-400 to-indigo-600 shadow-[0_0_8px_rgba(99,102,241,0.6)] z-10"></div>
                                                )}

                                                <div className="flex justify-between items-start mb-1.5 pl-1">
                                                    <span className={`truncate mr-2 ${msg.is_read ? 'text-gray-700' : 'text-gray-900 font-bold'}`}>
                                                        {msg.name}
                                                    </span>
                                                    <span className={`text-[11px] whitespace-nowrap ${msg.is_read ? 'text-gray-400' : 'text-primary-600 font-semibold'}`}>
                                                        {formatDate(msg.created_at)}
                                                    </span>
                                                </div>
                                                <div className={`text-sm truncate mb-1 pl-1 ${msg.is_read ? 'text-gray-500' : 'text-gray-800 font-semibold'}`}>
                                                    {msg.subject}
                                                </div>
                                                <div className="text-xs text-gray-400 truncate pl-1 pr-4">
                                                    {msg.message}
                                                </div>
                                            </button>
                                        </motion.li>
                                    ))}
                                </AnimatePresence>
                            </ul>
                        )}
                    </div>
                </div>

                {/* Right Pane: Message Detail View */}
                <div className="w-full md:w-[65%] bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col h-[650px] overflow-hidden relative">
                    {/* Background decoration */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

                    <AnimatePresence mode="wait">
                        {selectedMessage ? (
                            <motion.div
                                key="content"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                className="flex flex-col h-full z-10"
                            >
                                {/* Email Header */}
                                <div className="p-6 sm:p-8 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start gap-4 bg-white/50 backdrop-blur-sm">
                                    <div className="flex-1">
                                        <h2 className="text-2xl font-bold text-gray-900 mb-4 leading-tight">{selectedMessage.subject}</h2>
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg shadow-md shadow-primary-500/20 shrink-0">
                                                {selectedMessage.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="flex flex-col">
                                                <div className="font-bold text-gray-900 text-lg flex items-center gap-2">
                                                    {selectedMessage.name}
                                                    <span className="text-xs font-medium text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">New Message</span>
                                                </div>
                                                <div className="text-sm text-primary-600 font-medium">
                                                    &lt;{selectedMessage.email}&gt;
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 shrink-0 bg-white p-1 rounded-xl shadow-sm border border-gray-100">
                                        <button
                                            onClick={(e) => handleToggleUnread(e, selectedMessage)}
                                            className="p-2.5 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors flex items-center gap-2 tooltip-trigger"
                                            title={selectedMessage.is_read ? "Mark as unread" : "Mark as read"}
                                        >
                                            {selectedMessage.is_read ? <Mail size={18} /> : <MailOpen size={18} />}
                                            <span className="sr-only">Toggle read state</span>
                                        </button>
                                        <div className="w-px h-6 bg-gray-200"></div>
                                        <button
                                            onClick={(e) => handleDelete(e, selectedMessage.id)}
                                            className="p-2.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                            title="Delete Message"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                        <div className="w-px h-6 bg-gray-200"></div>
                                        <a
                                            href={`mailto:${selectedMessage.email}?subject=Re: ${encodeURIComponent(selectedMessage.subject)}`}
                                            className="px-4 py-2.5 bg-gray-900 text-white hover:bg-gray-800 rounded-lg transition-colors flex items-center gap-2 font-medium"
                                            title="Reply via local Email Client"
                                        >
                                            <Reply size={16} />
                                            <span>Reply</span>
                                        </a>
                                    </div>
                                </div>

                                {/* Email Body */}
                                <div className="p-6 sm:p-8 flex-1 overflow-y-auto bg-white">
                                    <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-50">
                                        <div className="text-xs font-medium text-gray-500 flex items-center gap-1.5">
                                            <CheckCircle size={14} className="text-green-500" />
                                            Received securely via Supabase
                                        </div>
                                        <div className="text-xs font-medium text-gray-400 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-100">
                                            {formatDateTime(selectedMessage.created_at)}
                                        </div>
                                    </div>

                                    <div className="prose prose-primary max-w-none text-gray-700 whitespace-pre-wrap leading-relaxed">
                                        {selectedMessage.message}
                                    </div>

                                    {/* Quick Reply hint */}
                                    <div className="mt-12 p-4 bg-gray-50 rounded-xl border border-gray-100 flex gap-3 text-sm text-gray-500">
                                        <Reply size={20} className="text-gray-400 shrink-0" />
                                        <p>Clicking <strong>Reply</strong> will open your computer's default email client (like Gmail or Outlook) with the sender's address pre-filled so you can respond directly from your personal email.</p>
                                    </div>
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="empty"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="flex flex-col items-center justify-center h-full text-center z-10"
                            >
                                <div className="w-24 h-24 bg-primary-50 rounded-full flex items-center justify-center mb-6 shadow-inner ring-8 ring-white">
                                    <Mail size={40} className="text-primary-300" />
                                </div>
                                <h3 className="text-2xl font-bold text-gray-900 mb-2">No message selected</h3>
                                <p className="text-gray-500 max-w-sm">
                                    Click on a conversation in the list on the left to read its full contents and reply to the sender.
                                </p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            <style>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background-color: #e5e7eb;
                    border-radius: 20px;
                }
                .custom-scrollbar:hover::-webkit-scrollbar-thumb {
                    background-color: #d1d5db;
                }
            `}</style>
        </div>
    );
};

export default MessageManager;

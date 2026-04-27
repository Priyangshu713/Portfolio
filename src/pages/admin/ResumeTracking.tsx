import { useState, useEffect } from 'react';
import { Users, Download, Activity, Globe, MapPin, Eye, FileText, Database, ExternalLink, ChevronDown, ChevronUp, Briefcase, Clock, Smartphone, Laptop, Repeat, MousePointer2 } from 'lucide-react';
import { getAnalyticsStats, getResumeLeads } from '../../lib/resumeTracking';
import { formatDistanceToNow } from 'date-fns';

const INTENT_LABELS: Record<string, string> = {
  recruiter: '🎯 Hiring / Recruiting',
  collaboration: '🤝 Collaboration',
  networking: '🌐 Networking',
  reference: '📋 Reference',
  curious: '👀 Curious',
};

const parseUserAgent = (ua: string) => {
  if (!ua) return { browser: 'Unknown', os: 'Unknown' };
  let browser = 'Other';
  let os = 'Unknown';
  if (ua.includes('Chrome') && !ua.includes('Edg')) browser = 'Chrome';
  else if (ua.includes('Firefox')) browser = 'Firefox';
  else if (ua.includes('Safari') && !ua.includes('Chrome')) browser = 'Safari';
  else if (ua.includes('Edg')) browser = 'Edge';
  if (ua.includes('Windows')) os = 'Windows';
  else if (ua.includes('Mac')) os = 'macOS';
  else if (ua.includes('Linux') && !ua.includes('Android')) os = 'Linux';
  else if (ua.includes('Android')) os = 'Android';
  else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';
  return { browser, os };
};

const formatTimeOnPage = (seconds: number | undefined) => {
  if (seconds === undefined || seconds === null) return '—';
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
};

const ResumeTracking = () => {
  const [stats, setStats] = useState({ views: 0, downloads: 0, ratio: '0' });
  const [leads, setLeads] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedRow, setExpandedRow] = useState<number | null>(null);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      const [statsData, leadsData] = await Promise.all([
        getAnalyticsStats(),
        getResumeLeads()
      ]);
      setStats(statsData);
      setLeads(leadsData);
      setIsLoading(false);
    };
    loadData();
  }, []);

  // Computed insights
  const identifiedLeads = leads.filter(l => l.name || l.email);
  const topLocations = leads.reduce((acc: Record<string, number>, l) => {
    const loc = l.city && l.country_name ? `${l.city}, ${l.country_name}` : null;
    if (loc) acc[loc] = (acc[loc] || 0) + 1;
    return acc;
  }, {});
  const topLocationsSorted = Object.entries(topLocations).sort((a, b) => b[1] - a[1]).slice(0, 5);

  const topOrgs = leads.reduce((acc: Record<string, number>, l) => {
    if (l.org) acc[l.org] = (acc[l.org] || 0) + 1;
    return acc;
  }, {});
  const topOrgsSorted = Object.entries(topOrgs).sort((a, b) => b[1] - a[1]).slice(0, 5);

  const intentBreakdown = leads.reduce((acc: Record<string, number>, l) => {
    const key = l.intent || 'anonymous';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-serif font-bold text-gray-900">Analytics & Leads</h1>
        <p className="text-gray-500 mt-1">Know who is interested in your work. Every detail, every footprint.</p>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Portfolio Views', value: stats.views, icon: Eye, color: 'blue' },
          { label: 'Resume Downloads', value: stats.downloads, icon: Download, color: 'green' },
          { label: 'Conversion Rate', value: `${stats.ratio}%`, icon: Activity, color: 'purple' },
          { label: 'Identified Leads', value: identifiedLeads.length, icon: Users, color: 'amber' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-2.5 mb-3">
              <div className={`w-9 h-9 rounded-lg bg-${stat.color}-50 text-${stat.color}-500 flex items-center justify-center`}>
                <stat.icon size={18} />
              </div>
              <span className="text-sm font-medium text-gray-500">{stat.label}</span>
            </div>
            <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Insights Row */}
      {leads.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Intent Breakdown */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Briefcase size={15} className="text-gray-400" />
              Why They Downloaded
            </h3>
            <div className="space-y-2">
              {Object.entries(intentBreakdown).map(([key, count]) => (
                <div key={key} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">
                    {INTENT_LABELS[key] || '🕵️ Anonymous'}
                  </span>
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 rounded-full bg-primary-100 w-16 overflow-hidden">
                      <div 
                        className="h-full rounded-full bg-primary-500 transition-all" 
                        style={{ width: `${(count / leads.length) * 100}%` }} 
                      />
                    </div>
                    <span className="text-xs font-semibold text-gray-500 w-6 text-right">{count}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Locations */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <MapPin size={15} className="text-gray-400" />
              Top Locations
            </h3>
            {topLocationsSorted.length > 0 ? (
              <div className="space-y-2.5">
                {topLocationsSorted.map(([loc, count], i) => (
                  <div key={i} className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 truncate max-w-[180px]">{loc}</span>
                    <span className="text-xs font-semibold text-gray-500 ml-2 bg-gray-50 px-2 py-0.5 rounded-full">{count}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400">No location data yet</p>
            )}
          </div>

          {/* Top Networks */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Globe size={15} className="text-gray-400" />
              Networks / Organizations
            </h3>
            {topOrgsSorted.length > 0 ? (
              <div className="space-y-2.5">
                {topOrgsSorted.map(([org, count], i) => (
                  <div key={i} className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 truncate max-w-[180px]">{org}</span>
                    <span className="text-xs font-semibold text-gray-500 ml-2 bg-gray-50 px-2 py-0.5 rounded-full">{count}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400">No network data yet</p>
            )}
          </div>
        </div>
      )}

      {/* Leads Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900 flex items-center gap-2">
            <FileText size={18} className="text-primary-500" />
            Download Log
          </h2>
          <span className="text-xs font-medium text-gray-400">{leads.length} total</span>
        </div>
        
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">Loading tracking data...</div>
        ) : leads.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center mb-4">
              <Database className="text-gray-400" size={24} />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No downloads yet</h3>
            <p className="text-gray-500 max-w-sm">When visitors download your resume, their complete footprint will appear here.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {leads.map((lead) => {
              const isExpanded = expandedRow === lead.id;
              const { browser, os } = parseUserAgent(lead.user_agent);
              const hasLocation = lead.city && lead.country_name;
              const hasIdentity = lead.name || lead.email;

              return (
                <div key={lead.id}>
                  {/* Main Row */}
                  <button
                    onClick={() => setExpandedRow(isExpanded ? null : lead.id)}
                    className="w-full px-6 py-4 flex items-center gap-4 hover:bg-gray-50/50 transition-colors text-left"
                  >
                    {/* Identity */}
                    <div className="flex-1 min-w-0">
                      {hasIdentity ? (
                        <div>
                          <span className="font-medium text-gray-900 text-sm">{lead.name || 'No name'}</span>
                          {lead.email && (
                            <span className="text-primary-500 text-xs ml-2">{lead.email}</span>
                          )}
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-500 text-xs font-medium">
                          <Users size={11} />
                          Anonymous
                        </span>
                      )}
                      
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        {lead.intent && (
                          <span className="text-[11px] text-gray-400">
                            {INTENT_LABELS[lead.intent] || lead.intent}
                          </span>
                        )}
                        {lead.visit_count > 1 && (
                          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-primary-50 text-primary-600 flex items-center gap-1" title={`${lead.visit_count} total visits`}>
                            <Repeat size={10} /> {lead.visit_count}x Visitor
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Location */}
                    <div className="hidden sm:flex items-center gap-1.5 text-xs text-gray-500 min-w-[140px]">
                      <MapPin size={12} className="text-gray-400 flex-shrink-0" />
                      <span className="truncate">{hasLocation ? `${lead.city}, ${lead.country_name}` : '—'}</span>
                    </div>

                    {/* Network */}
                    <div className="hidden md:flex items-center gap-1.5 text-xs text-gray-500 min-w-[160px]">
                      <Globe size={12} className="text-gray-400 flex-shrink-0" />
                      <span className="truncate">{lead.org || '—'}</span>
                    </div>

                    {/* Device */}
                    <div className="hidden lg:flex items-center gap-1.5 text-xs text-gray-500 min-w-[90px]">
                      {lead.device_type === 'Mobile/Tablet' ? <Smartphone size={12} className="text-gray-400" /> : <Laptop size={12} className="text-gray-400" />}
                      <span>{browser}/{os}</span>
                    </div>

                    {/* Time */}
                    <div className="flex items-center gap-1.5 text-xs text-gray-400 min-w-[100px] justify-end">
                      <Clock size={12} />
                      {formatDistanceToNow(new Date(lead.downloaded_at), { addSuffix: true })}
                    </div>

                    {/* Expand */}
                    <div className="text-gray-300">
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </div>
                  </button>

                  {/* Expanded Detail */}
                  {isExpanded && (
                    <div className="px-6 pb-5 pt-4 bg-gray-50 border-t border-gray-200">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                        <div>
                          <span className="font-semibold text-gray-400 uppercase tracking-wider block mb-1">IP Address</span>
                          <span className="text-gray-800 font-mono text-[11px] break-all">{lead.ip_address || '—'}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-gray-400 uppercase tracking-wider block mb-1">ASN</span>
                          <span className="text-gray-800 font-mono text-[11px]">{lead.asn || '—'}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-gray-400 uppercase tracking-wider block mb-1">Region / Postal</span>
                          <span className="text-gray-800">{lead.region || '—'}{lead.postal ? `, ${lead.postal}` : ''}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-gray-400 uppercase tracking-wider block mb-1">Timezone</span>
                          <span className="text-gray-800">{lead.timezone || '—'}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-gray-400 uppercase tracking-wider block mb-1">Screen</span>
                          <span className="text-gray-800">{lead.screen_resolution || '—'}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-gray-400 uppercase tracking-wider block mb-1">Language</span>
                          <span className="text-gray-800">{lead.language || '—'}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-gray-400 uppercase tracking-wider block mb-1">Referrer</span>
                          <span className="text-gray-800 break-all">{lead.referrer || 'Direct'}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-gray-400 uppercase tracking-wider block mb-1" title="Based on ISP network hub — city-level accuracy only">Approx. Location ⓘ</span>
                          {lead.latitude && lead.longitude ? (
                            <a
                              href={`https://www.google.com/maps?q=${lead.latitude},${lead.longitude}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary-600 hover:underline inline-flex items-center gap-1"
                            >
                              Open in Maps <ExternalLink size={10} />
                            </a>
                          ) : (
                            <span className="text-gray-800">—</span>
                          )}
                        </div>
                      </div>

                      {/* --- NEW: BEHAVIORAL ANALYTICS ROW --- */}
                      <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                        <div>
                          <span className="font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 mb-1"><Clock size={12} className="text-gray-400" /> Time to Download</span>
                          <span className="text-gray-800 font-medium">{formatTimeOnPage(lead.time_on_page)}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 mb-1"><MousePointer2 size={12} className="text-gray-400" /> Max Scroll Depth</span>
                          <span className="text-gray-800 font-medium">
                            {lead.scroll_depth !== undefined && lead.scroll_depth !== null ? (
                              <div className="flex items-center gap-2">
                                <span className="w-8">{lead.scroll_depth}%</span>
                                <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                  <div className="h-full bg-primary-500 rounded-full" style={{ width: `${lead.scroll_depth}%` }}></div>
                                </div>
                              </div>
                            ) : '—'}
                          </span>
                        </div>
                        <div>
                          <span className="font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 mb-1"><Globe size={12} className="text-gray-400" /> UTM Campaign</span>
                          <span className="text-gray-800 font-medium bg-gray-100 px-1.5 py-0.5 rounded">{lead.utm_source || 'Organic / Direct'}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 mb-1"><Users size={12} className="text-gray-400" /> Visitor ID</span>
                          <span className="text-gray-500 font-mono text-[10px] truncate block" title={lead.visitor_id}>{lead.visitor_id || 'Unknown'}</span>
                        </div>
                      </div>

                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <span className="font-semibold text-gray-400 uppercase tracking-wider text-xs block mb-1">Full User Agent</span>
                        <p className="text-[11px] text-gray-700 font-mono break-all bg-white rounded-lg p-2.5 border border-gray-200">{lead.user_agent || '—'}</p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ResumeTracking;

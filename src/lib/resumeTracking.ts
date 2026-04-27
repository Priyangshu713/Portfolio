import { supabase } from './supabaseClient';

// --- Behavioral Analytics State ---
let sessionStartTime = Date.now();
let maxScrollDepth = 0;

if (typeof window !== 'undefined') {
  // 1. UTM / Source Tracking
  const urlParams = new URLSearchParams(window.location.search);
  const source = urlParams.get('source') || urlParams.get('utm_source') || urlParams.get('ref');
  if (source) sessionStorage.setItem('utm_source', source);

  // 2. Scroll Depth Tracking
  window.addEventListener('scroll', () => {
    const scrollPx = document.documentElement.scrollTop || document.body.scrollTop;
    const winHeightPx = document.documentElement.clientHeight || window.innerHeight;
    const docHeightPx = document.documentElement.scrollHeight || document.body.scrollHeight;
    
    const scrollMax = docHeightPx - winHeightPx;
    if (scrollMax > 0) {
      const percentage = Math.min(100, Math.round((scrollPx / scrollMax) * 100));
      if (percentage > maxScrollDepth) maxScrollDepth = percentage;
    }
  }, { passive: true });

  // 3. Persistent Visitor ID & Return Tracking
  if (!localStorage.getItem('visitor_id')) {
    const id = 'v_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
    localStorage.setItem('visitor_id', id);
    localStorage.setItem('visit_count', '1');
    sessionStorage.setItem('session_counted', 'true');
  } else if (!sessionStorage.getItem('session_counted')) {
    const currentCount = parseInt(localStorage.getItem('visit_count') || '1', 10);
    localStorage.setItem('visit_count', (currentCount + 1).toString());
    sessionStorage.setItem('session_counted', 'true');
  }
}

export interface TelecomData {
  ip_address: string;
  org: string;
  asn: string;
  city: string;
  region: string;
  country_name: string;
  postal: string;
  timezone: string;
  latitude: string;
  longitude: string;
}

export interface UserFootprint {
  user_agent: string;
  device_type: string;
  screen_resolution: string;
  language: string;
  referrer: string;
}

// Function to securely grab all possible telemetry data silently
export const gatherHighFidelityTelemetry = async (): Promise<{ telecom: Partial<TelecomData>, footprint: Partial<UserFootprint> }> => {
  let telecom: Partial<TelecomData> = {};
  
  try {
    // 1. Check Cache to avoid 429 Too Many Requests during dev
    const cached = sessionStorage.getItem('telecom_data');
    if (cached) {
      telecom = JSON.parse(cached);
    } else {
      let data = null;
      let usingIpInfo = false;

      // 2. Try Primary API (ipapi.co gives org data for free)
      try {
        const res = await fetch('https://ipapi.co/json/');
        if (res.ok) {
          data = await res.json();
        }
      } catch (err) {
        // Fetch throws if 429 triggers a CORS error
        console.warn("ipapi.co failed, falling back to ipinfo.io");
      }

      // 3. Fallback to IPInfo if primary failed
      if (!data) {
        try {
          const resIpInfo = await fetch('https://ipinfo.io/json');
          if (resIpInfo.ok) {
            data = await resIpInfo.json();
            usingIpInfo = true;
          }
        } catch (err) {
          console.warn("ipinfo.io also failed");
        }
      }

      // 4. Map the data if we got it
      if (data) {
        telecom = {
          ip_address: data.ip || '',
          org: usingIpInfo ? data.org : data.org, // ipinfo gives org string like "AS1234 Name"
          asn: usingIpInfo ? (data.org ? data.org.split(' ')[0] : '') : data.asn,
          city: data.city || '',
          region: data.region || '',
          country_name: data.country_name || data.country || '',
          postal: data.postal || '',
          timezone: data.timezone || '',
          latitude: data.latitude || (data.loc ? data.loc.split(',')[0] : ''),
          longitude: data.longitude || (data.loc ? data.loc.split(',')[1] : '')
        };
        sessionStorage.setItem('telecom_data', JSON.stringify(telecom));
      }
    }
  } catch (error) {
    console.warn("Telemetry silently failed. Continuing anonymously.");
  }

  // Device context tracking
  const userAgent = window.navigator.userAgent;
  let deviceType = 'Desktop';
  if (/Mobi|Android|iPhone|iPad/i.test(userAgent)) deviceType = 'Mobile/Tablet';

  const footprint: Partial<UserFootprint> = {
    user_agent: userAgent,
    device_type: deviceType,
    screen_resolution: `${window.screen.width}x${window.screen.height}`,
    language: window.navigator.language,
    referrer: document.referrer || 'Direct'
  };

  return { telecom, footprint };
};

export const logResumeDownload = async (
  name: string,
  email: string,
  intent: string = ''
) => {
  try {
    const { telecom, footprint } = await gatherHighFidelityTelemetry();
    
    // Attempt to save to Supabase
    const { error } = await supabase.from('resume_downloads').insert([{
      name: name || null,
      email: email || null,
      intent: intent || null,
      ip_address: telecom.ip_address,
      org: telecom.org,
      asn: telecom.asn,
      city: telecom.city,
      region: telecom.region,
      country_name: telecom.country_name,
      postal: telecom.postal,
      timezone: telecom.timezone,
      latitude: telecom.latitude,
      longitude: telecom.longitude,
      user_agent: footprint.user_agent,
      device_type: footprint.device_type,
      screen_resolution: footprint.screen_resolution,
      language: footprint.language,
      referrer: footprint.referrer,
      
      // New Behavioral Stats
      visitor_id: localStorage.getItem('visitor_id') || null,
      visit_count: parseInt(localStorage.getItem('visit_count') || '1', 10),
      time_on_page: Math.floor((Date.now() - sessionStartTime) / 1000),
      scroll_depth: maxScrollDepth,
      utm_source: sessionStorage.getItem('utm_source') || null
    }]);

    if (error) {
      console.error('Error logging resume download', error);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Resume logging failed', err);
    return false;
  }
};

export const logPageVisit = async () => {
  // Prevent logging page visit multiple times per session
  if (sessionStorage.getItem('page_view_logged') === 'true') {
    return;
  }

  try {
    // Generate a simple IP hash or user agent string if we want to avoid extra API hits for simple page views
    // For extreme performance, we skip the IP fetch on simple page load unless specifically wanted,
    // but a lightweight record is enough.
    const { footprint } = await gatherHighFidelityTelemetry(); // Could optimize to just footprint
    
    const { error } = await supabase.from('page_views').insert([{
      user_agent: footprint.user_agent
      // Could also include ip hash
    }]);

    if (!error) {
       sessionStorage.setItem('page_view_logged', 'true');
    }
  } catch (err) {
    console.warn("Could not log page visit", err);
  }
};

export const getAnalyticsStats = async () => {
  try {
    // Get total page views
    const viewsRes = await supabase.from('page_views').select('id', { count: 'exact', head: true });
    // Get total resume downloads
    const downloadsRes = await supabase.from('resume_downloads').select('id', { count: 'exact', head: true });
    
    const viewsCount = viewsRes.count || 0;
    const downloadsCount = downloadsRes.count || 0;
    
    return {
      views: viewsCount,
      downloads: downloadsCount,
      ratio: viewsCount > 0 ? ((downloadsCount / viewsCount) * 100).toFixed(1) : '0'
    };
  } catch (err) {
    console.warn("Could not fetch stats", err);
    return { views: 0, downloads: 0, ratio: '0' };
  }
};

export const getResumeLeads = async () => {
  const { data, error } = await supabase
    .from('resume_downloads')
    .select('*')
    .order('downloaded_at', { ascending: false });
  
  if (error) {
    console.error("Error fetching leads", error);
    return [];
  }
  return data;
};

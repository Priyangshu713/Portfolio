import { getSetting, setSetting, updateMultipleSettings } from './settingsStorage';
import { SocialLink } from '../types';

// ── Contact Info ─────────────────────────────────────────────

export interface ContactInfo {
    email: string;
    phone: string;
    locationText: string;
    locationUrl: string;
}

const CONTACT_DEFAULTS: ContactInfo = {
    email: 'hello@priyangshudutta.qzz.io',
    phone: '+91 8101020120',
    locationText: 'Based in Contai, West Bengal (Open to Remote & On-site)',
    locationUrl: 'https://www.google.co.in/maps/place/Contai,+West+Bengal+721401/@21.7771574,87.729263,14z/data=!3m1!4b1!4m6!3m5!1s0x3a0326e5394d8237:0x7bb6b4d525857f71!8m2!3d21.778109!4d87.7517427!16zL20vMGRsbXFw?hl=en&entry=ttu&g_ep=EgoyMDI1MDIyNi4xIKXMDSoASAFQAw%3D%3D',
};

export const getContactInfo = async (): Promise<ContactInfo> => {
    try {
        const [email, phone, locationText, locationUrl] = await Promise.all([
            getSetting('contact_email'),
            getSetting('contact_phone'),
            getSetting('contact_location_text'),
            getSetting('contact_location_url'),
        ]);

        return {
            email: email || CONTACT_DEFAULTS.email,
            phone: phone || CONTACT_DEFAULTS.phone,
            locationText: locationText || CONTACT_DEFAULTS.locationText,
            locationUrl: locationUrl || CONTACT_DEFAULTS.locationUrl,
        };
    } catch {
        return CONTACT_DEFAULTS;
    }
};

export const saveContactInfo = async (info: ContactInfo): Promise<boolean> => {
    return updateMultipleSettings({
        contact_email: info.email,
        contact_phone: info.phone,
        contact_location_text: info.locationText,
        contact_location_url: info.locationUrl,
    });
};

// ── Social Links ─────────────────────────────────────────────

const DEFAULT_SOCIAL_LINKS: SocialLink[] = [
    { name: 'GitHub', url: 'https://github.com/Priyangshu713', icon: 'github' },
    { name: 'LinkedIn', url: 'https://www.linkedin.com/in/priyangshu-dutta-/', icon: 'linkedin' },
    { name: 'Facebook', url: 'https://www.facebook.com/priyangshu.dutta.334', icon: 'facebook' },
    { name: 'Instagram', url: 'https://www.instagram.com/priyangshu_dutta_/?hl=en', icon: 'instagram' },
    { name: 'Email', url: 'mailto:hello@priyangshudutta.qzz.io', icon: 'mail' },
];

export const getSocialLinks = async (): Promise<SocialLink[]> => {
    try {
        const raw = await getSetting('social_links');
        if (!raw) return DEFAULT_SOCIAL_LINKS;
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_SOCIAL_LINKS;
    } catch {
        return DEFAULT_SOCIAL_LINKS;
    }
};

export const saveSocialLinks = async (links: SocialLink[]): Promise<boolean> => {
    return setSetting('social_links', JSON.stringify(links));
};

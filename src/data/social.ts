import { SocialLink } from '../types';
import { getSocialLinks } from '../lib/contactSocialStorage';

export const socialLinks: SocialLink[] = [
  {
    name: "GitHub",
    url: "https://github.com/Priyangshu713",
    icon: "github"
  },
  {
    name: "LinkedIn",
    url: "https://www.linkedin.com/in/priyangshu-dutta-/",
    icon: "linkedin"
  },
  {
    name: "Facebook",
    url: "https://www.facebook.com/priyangshu.dutta.334",
    icon: "facebook"
  },
  {
    name: "Instagram",
    url: "https://www.instagram.com/priyangshu_dutta_/?hl=en",
    icon: "instagram"
  },
  {
    name: "Email",
    url: "mailto:priyangshu713@gmail.com",
    icon: "mail"
  }
];

/** Fetch social links from Supabase, falling back to the hardcoded defaults above. */
export const fetchSocialLinks = async (): Promise<SocialLink[]> => {
  try {
    return await getSocialLinks();
  } catch {
    return socialLinks;
  }
};

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { RecruiterSettings, getRecruiterSettings, DEFAULT_RECRUITER_SETTINGS, addRecruiterVisitor } from '../lib/recruiterStorage';
import { getSetting } from '../lib/settingsStorage';

interface RecruiterModeContextType {
  isRecruiterMode: boolean;
  toggleRecruiterMode: () => void;
  requestRecruiterMode: () => void; // Opens gate
  settings: RecruiterSettings;
  isLoading: boolean;
  // Email gate
  showEmailGate: boolean;
  setShowEmailGate: (v: boolean) => void;
  submitEmail: (email: string) => Promise<void>;
  // Activation animation
  showActivation: boolean;
}

const RecruiterModeContext = createContext<RecruiterModeContextType>({
  isRecruiterMode: false,
  toggleRecruiterMode: () => {},
  requestRecruiterMode: () => {},
  settings: DEFAULT_RECRUITER_SETTINGS,
  isLoading: true,
  showEmailGate: false,
  setShowEmailGate: () => {},
  submitEmail: async () => {},
  showActivation: false,
});

export const useRecruiterMode = () => useContext(RecruiterModeContext);

export const RecruiterModeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isRecruiterMode, setIsRecruiterMode] = useState(() => {
    return sessionStorage.getItem('recruiter_mode') === 'true';
  });
  const [settings, setSettings] = useState<RecruiterSettings>(DEFAULT_RECRUITER_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);
  const [showEmailGate, setShowEmailGate] = useState(false);
  const [showActivation, setShowActivation] = useState(false);

  // Load settings from Supabase on mount
  useEffect(() => {
    const load = async () => {
      try {
        const data = await getRecruiterSettings();

        // If resume quick link URL is empty, try to use the global resume_url setting
        const resumeLink = data.quickLinks.find(l => l.label === 'Resume');
        if (resumeLink && !resumeLink.url) {
          const globalResumeUrl = await getSetting('resume_url');
          if (globalResumeUrl) {
            resumeLink.url = globalResumeUrl;
          }
        }

        setSettings(data);
      } catch (e) {
        console.warn('Failed to load recruiter settings:', e);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  // Direct toggle (used when already authenticated / toggling off)
  const toggleRecruiterMode = useCallback(() => {
    setIsRecruiterMode(prev => {
      const next = !prev;
      sessionStorage.setItem('recruiter_mode', String(next));
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return next;
    });
  }, []);

  // Request recruiter mode — shows email gate if turning ON, direct toggle if turning OFF
  const requestRecruiterMode = useCallback(() => {
    if (isRecruiterMode) {
      // Turning off — no gate needed
      toggleRecruiterMode();
    } else {
      // Check if email already submitted this session
      const alreadySubmitted = sessionStorage.getItem('recruiter_email_submitted');
      if (alreadySubmitted) {
        // Skip gate, play activation
        setShowActivation(true);
        setTimeout(() => {
          setIsRecruiterMode(true);
          sessionStorage.setItem('recruiter_mode', 'true');
          window.scrollTo({ top: 0 });
        }, 1800);
        setTimeout(() => setShowActivation(false), 2800);
      } else {
        setShowEmailGate(true);
      }
    }
  }, [isRecruiterMode, toggleRecruiterMode]);

  // Submit email and activate
  const submitEmail = useCallback(async (email: string) => {
    // Store email in Supabase
    await addRecruiterVisitor(email);
    sessionStorage.setItem('recruiter_email_submitted', 'true');
    setShowEmailGate(false);

    // Play activation animation
    setShowActivation(true);
    setTimeout(() => {
      setIsRecruiterMode(true);
      sessionStorage.setItem('recruiter_mode', 'true');
      window.scrollTo({ top: 0 });
    }, 1800);
    setTimeout(() => setShowActivation(false), 2800);
  }, []);

  // Listen for custom events from Navbar / Logo triple-click
  useEffect(() => {
    const handler = () => requestRecruiterMode();
    window.addEventListener('toggle-recruiter-mode', handler);
    return () => window.removeEventListener('toggle-recruiter-mode', handler);
  }, [requestRecruiterMode]);

  return (
    <RecruiterModeContext.Provider value={{
      isRecruiterMode,
      toggleRecruiterMode,
      requestRecruiterMode,
      settings,
      isLoading,
      showEmailGate,
      setShowEmailGate,
      submitEmail,
      showActivation,
    }}>
      {children}
    </RecruiterModeContext.Provider>
  );
};

export default RecruiterModeContext;

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowUp, Code2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import Logo from './Logo';

const Footer: React.FC = () => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const checkDark = () => {
      setIsDarkMode(document.documentElement.dataset.isDark === 'true');
    };
    checkDark();

    // Observe mutations on the root element's data attributes
    const observer = new MutationObserver(checkDark);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-is-dark'],
    });
    return () => observer.disconnect();
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const scrollToSection = (sectionId: string) => {
    const section = document.getElementById(sectionId);
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  };
  
  return (
    <footer className="portfolio-footer py-12 transition-colors duration-500 relative z-10">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="mb-6 md:mb-0">
            <a 
              href="#home" 
              className="flex items-center space-x-2"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('home');
              }}
            >
              <Logo className="h-10 w-auto object-contain text-gray-900 dark:text-white" />
              <span className="font-serif text-xl font-bold">Priyangshu</span>
            </a>
            <p className="footer-text mt-2 max-w-md transition-colors duration-500">
              Empowering smarter decisions through data analytics, insights, and visualization.
            </p>
            <Link
              to="/how-i-built-this"
              className="inline-flex items-center gap-1.5 mt-3 text-xs font-medium text-primary-500 hover:text-primary-600 transition-colors uppercase tracking-wider"
            >
              <Code2 size={12} />
              How I Built This Portfolio →
            </Link>
          </div>
          
          <div className="flex flex-col items-center md:items-end">
            <motion.button
              onClick={scrollToTop}
              className="w-12 h-12 bg-primary-500 rounded-full flex items-center justify-center mb-4 transition-colors overflow-hidden relative shadow-lg hover:shadow-xl btn-primary"
              whileHover={{ y: -5 }}
              whileTap={{ scale: 0.9 }}
            >
              <ArrowUp size={20} className="text-white relative z-10" />
              <motion.span 
                className="absolute inset-0 bg-white/20"
                initial={{ y: '100%', opacity: 0 }}
                whileHover={{ 
                  y: '-100%', 
                  opacity: 0.5,
                  transition: { 
                    duration: 0.6,
                    ease: "easeInOut"
                  }
                }}
              />
            </motion.button>
            <p className="footer-text text-sm transition-colors duration-500">
              &copy; {new Date().getFullYear()} Priyangshu Dutta. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

import React from 'react';

const PageLoader: React.FC = () => {
    return (
        // An invisible loader that preserves layout during lazy chunk fetching 
        // to prevent a flash of a secondary spinner after the main LoadingScreen
        <div className="min-h-screen bg-transparent" />
    );
};

export default PageLoader;

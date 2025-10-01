import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ItemProvider } from './contexts/ItemContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { NotificationProvider } from './contexts/NotificationContext';
import AuthPage from './pages/AuthPage';
import MainPage from './pages/MainPage';
import { LogoIcon } from './components/Icons';

const SplashScreen: React.FC = () => (
    <div className="flex items-center justify-center h-screen bg-blue-800">
        <div className="text-center p-4">
             <LogoIcon className="w-32 h-32 mx-auto text-white" />
             <h1 className="text-5xl font-extrabold text-white tracking-tight drop-shadow-lg mt-4">
                Find It!
             </h1>
        </div>
    </div>
);

const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  if (showSplash) {
    return <SplashScreen />;
  }
  
  return (
    <NotificationProvider>
      <LanguageProvider>
        <AuthProvider>
          <ItemProvider>
            <MainContent />
          </ItemProvider>
        </AuthProvider>
      </LanguageProvider>
    </NotificationProvider>
  );
};

const MainContent: React.FC = () => {
  const { currentUser } = useAuth();

  return (
    <div className="font-sans min-h-screen">
      <div className="max-w-7xl mx-auto bg-slate-200/80 backdrop-blur-sm min-h-screen shadow-lg">
        {currentUser ? <MainPage /> : <AuthPage />}
      </div>
    </div>
  );
};

export default App;
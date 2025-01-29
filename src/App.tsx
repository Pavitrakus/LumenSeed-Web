// Main Application Component
import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { HealthDataProvider } from './contexts/HealthDataContext';
import { LoginScreen } from './components/auth/LoginScreen';
import { Sidebar } from './components/layout/Sidebar';
import type { ModuleType } from './components/layout/Sidebar';
import { WellnessHub } from './components/layout/WellnessHub';
import { MediGenScreen } from './modules/medigen/MediGenScreen';
import { CareChatScreen } from './modules/carechat/CareChatScreen';
import { DiagnoVisionScreen } from './modules/diagnovision/DiagnoVisionScreen';
import { HealthJourneyScreen } from './modules/HealthJourney/HealthJourneyScreen';
import { SettingsScreen } from './modules/settings/SettingsScreen';
import { LandingPage } from './pages/LandingPage';
import { BetaAccessPage } from './pages/BetaAccessPage';
import { Menu } from 'lucide-react';

type AppScreen = 'landing' | 'beta-access' | 'login' | 'app';

function AppContent() {
  const { user, loading } = useAuth();
  const [activeModule, setActiveModule] = useState<ModuleType>('carechat');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('landing');

  // Handle user authentication state
  useEffect(() => {
    if (user && currentScreen !== 'app') {
      setCurrentScreen('app');
    }
  }, [user, currentScreen]);

  // Show loading state
  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-mesh">
        <div className="text-center animate-pop-in">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-teal-400 to-teal-600 flex items-center justify-center text-white shadow-lg shadow-teal-500/40 mx-auto mb-4 animate-float">
            <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M8 4L4 8L8 12L4 16L8 20" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M16 4L20 8L16 12L20 16L16 20" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <p className="text-slate-600 font-medium">Loading LumenSeedAI...</p>
        </div>
      </div>
    );
  }

  // Landing Page
  if (currentScreen === 'landing') {
    return (
      <LandingPage
        onGetStarted={() => {
          localStorage.setItem('lumenseed_visited', 'true');
          setCurrentScreen('beta-access');
        }}
      />
    );
  }

  // Beta Access Page
  if (currentScreen === 'beta-access') {
    return (
      <BetaAccessPage
        onComplete={() => setCurrentScreen('login')}
        onBack={() => setCurrentScreen('landing')}
      />
    );
  }

  // Show login if not authenticated
  if (!user || currentScreen === 'login') {
    return <LoginScreen onBack={() => setCurrentScreen('beta-access')} />;
  }

  // Main app layout
  return (
    <div className="w-full h-full flex overflow-hidden gap-4 p-4 bg-mesh">
      {/* Animated Background Blobs */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob" />
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-yellow-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000" />
        <div className="absolute -bottom-32 left-1/3 w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000" />
      </div>

      {/* Anime overlay for anime theme */}
      <div id="anime-overlay" className="anime-speed-lines hidden" />

      {/* Mobile Menu Button */}
      <button
        onClick={() => setSidebarOpen(true)}
        className="fixed top-4 left-4 z-50 md:hidden w-12 h-12 rounded-xl bg-white/80 backdrop-blur shadow-lg flex items-center justify-center text-slate-700 hover:bg-white transition"
      >
        <Menu className="w-6 h-6" />
      </button>

      {/* Sidebar */}
      <Sidebar
        activeModule={activeModule}
        onModuleChange={setActiveModule}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Content */}
      <main className="flex-1 relative h-full overflow-hidden z-10 min-w-0">
        {activeModule === 'medigen' && <MediGenScreen />}
        {activeModule === 'carechat' && <CareChatScreen />}
        {activeModule === 'diagnovision' && <DiagnoVisionScreen />}
        {activeModule === 'timeline' && <HealthJourneyScreen />}
        {activeModule === 'settings' && <SettingsScreen />}
      </main>

      {/* Right Sidebar - Wellness Hub */}
      <WellnessHub />
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <HealthDataProvider>
          <AppContent />
        </HealthDataProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
// updated module
// updated emitter
// updated state
// updated function
// updated model
// updated factory
// updated transformer
// updated builder
// updated function
// updated model
// updated parser
// updated query
// updated parser

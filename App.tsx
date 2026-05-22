import React, { useState, useEffect } from 'react';
import { User, AuthState } from './types';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import AdminDashboard from './components/AdminDashboard';
import OnboardingFlow from './components/OnboardingFlow';
import MockDatabase from './services/mockDatabase';

const App: React.FC = () => {
  const [auth, setAuth] = useState<AuthState>({ user: null, isAuthenticated: false });
  const [view, setView] = useState<'LOGIN' | 'REGISTER' | 'ONBOARDING' | 'DASHBOARD' | 'ADMIN'>('LOGIN');
  const [isAdminHelpActive, setIsAdminHelpActive] = useState(false);

  useEffect(() => {
    const savedEmail = sessionStorage.getItem('active_user_email');
    if (savedEmail) {
      const user = MockDatabase.getUserByEmail(savedEmail);
      if (user) {
        setAuth({ user, isAuthenticated: true });
        setView(user.role === 'ADMIN' ? 'ADMIN' : 'DASHBOARD');
      }
    }
  }, []);

  const handleLogin = (email: string) => {
    const user = MockDatabase.getUserByEmail(email);
    if (user) {
      setAuth({ user, isAuthenticated: true });
      sessionStorage.setItem('active_user_email', email);
      setView(user.role === 'ADMIN' ? 'ADMIN' : 'DASHBOARD');
    }
  };

  const handleLogout = () => {
    setAuth({ user: null, isAuthenticated: false });
    sessionStorage.removeItem('active_user_email');
    setView('LOGIN');
  };

  if (!auth.isAuthenticated) {
    return (
      <div className="min-h-screen bg-platinum flex items-center justify-center p-4">
        {view === 'LOGIN' ? (
          <Login 
            onLogin={handleLogin} 
            onNavigateRegister={() => setView('REGISTER')} 
            onStartOnboarding={() => setView('ONBOARDING')}
          />
        ) : view === 'REGISTER' ? (
          <Register onRegisterSuccess={handleLogin} onNavigateLogin={() => setView('LOGIN')} />
        ) : (
          <OnboardingFlow onComplete={handleLogin} onCancel={() => setView('LOGIN')} />
        )}
      </div>
    );
  }

  const organization = MockDatabase.getOrgById(auth.user!.orgId);
  const displayName = organization?.name || 'CodeStack Systems';

  return (
    <div className="min-h-screen bg-platinum relative">
      {/* Global Help Backdrop - Covers Navbar when Admin Help is active */}
      {isAdminHelpActive && (
        <div className="fixed inset-0 z-[100] bg-slate-900/10 backdrop-blur-[1.5px] animate-in fade-in duration-500 pointer-events-none" />
      )}

      <nav className={`bg-darkcyan shadow-lg sticky top-0 transition-all duration-300 ${isAdminHelpActive ? 'z-40' : 'z-50'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-mint rounded-lg flex items-center justify-center text-darkcyan font-bold shadow-sm">
                {displayName.charAt(0).toUpperCase()}
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold text-platinum leading-tight tracking-tight">{displayName}</span>
                <span className="text-[10px] text-lightblue font-bold uppercase tracking-widest opacity-80">Organization Portal</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {auth.user?.role === 'ADMIN' && (
                <button 
                  onClick={() => setView(view === 'ADMIN' ? 'DASHBOARD' : 'ADMIN')}
                  className="px-5 py-2.5 bg-mint text-darkcyan text-[11px] font-black rounded-xl shadow-md hover:bg-lightblue transition-all transform active:scale-95 flex items-center space-x-2 uppercase tracking-widest"
                >
                  <span>{view === 'ADMIN' ? 'Employee View' : 'Admin View'}</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                  </svg>
                </button>
              )}
              <div className="h-8 w-px bg-platinum/20 mx-2" />
              <div className="flex items-center space-x-3">
                <div className="text-right hidden sm:block text-platinum">
                  <p className="text-xs font-bold leading-none">{auth.user?.firstName} {auth.user?.lastName}</p>
                  <p className="text-[10px] opacity-70 font-medium">{auth.user?.email}</p>
                </div>
                <button onClick={handleLogout} title="Logout" className="p-2 text-mint hover:text-rose-300 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {view === 'DASHBOARD' ? (
          <Dashboard user={auth.user!} />
        ) : (
          <AdminDashboard 
            admin={auth.user!} 
            onSwitchView={() => setView('DASHBOARD')} 
            onHelpToggle={(active) => setIsAdminHelpActive(active)}
          />
        )}
      </main>
    </div>
  );
};

export default App;
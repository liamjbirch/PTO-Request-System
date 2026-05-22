
import React, { useState } from 'react';
import MockDatabase from '../services/mockDatabase';

interface LoginProps {
  onLogin: (email: string) => void;
  onNavigateRegister: () => void;
  onStartOnboarding: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin, onNavigateRegister, onStartOnboarding }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.includes('@')) {
      setError('Please provide a valid company email.');
      return;
    }

    const domain = email.split('@')[1];
    const org = MockDatabase.getOrgByDomain(domain);

    if (!org) {
      setError(`No organization found for ${domain}.`);
      return;
    }

    const user = MockDatabase.getUserByEmail(email);
    if (!user) {
      setError('Account not found. Please register.');
      return;
    }

    if (password.length < 4) {
      setError('Invalid password.');
      return;
    }

    onLogin(email);
  };

  const features = [
    "Unlimited users for one flat monthly fee",
    "Intuitive Vacation, Personal, and Sick day tracking",
    "Automated backup employee notifications",
    "Admin dashboard for instant request reviews",
    "Domain-locked security for your organization",
    "Support for half-day (AM/PM) requests"
  ];

  return (
    <div className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl border border-platinum overflow-hidden grid grid-cols-1 md:grid-cols-2">
      {/* Left Container: Sign In */}
      <div className="p-8 md:p-12">
        <div className="mb-10">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-darkcyan rounded-xl text-mint font-bold text-2xl mb-4 shadow-sm">P</div>
          <h1 className="text-3xl font-bold text-darkcyan">Sign In</h1>
          <p className="text-slate-500 mt-2">Access your organization's PTO portal</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-darkcyan mb-1.5 uppercase tracking-wider">Company Email</label>
            <input
              type="email"
              required
              className="w-full px-4 py-3 bg-platinum/30 border border-lightblue/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-darkcyan focus:bg-white transition-all"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-darkcyan mb-1.5 uppercase tracking-wider">Password</label>
            <input
              type="password"
              required
              className="w-full px-4 py-3 bg-platinum/30 border border-lightblue/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-darkcyan focus:bg-white transition-all"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-sm font-medium flex items-center">
              <svg className="w-4 h-4 mr-2 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"></path></svg>
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-4 px-6 bg-darkcyan hover:bg-darkcyan/90 text-platinum font-bold rounded-xl shadow-lg transition-all transform active:scale-[0.98] text-lg"
          >
            Sign In
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-platinum text-center">
          <p className="text-slate-600 text-sm">
            Employee with an authorized email?{' '}
            <button onClick={onNavigateRegister} className="text-darkcyan font-bold hover:underline">Register Account</button>
          </p>
        </div>
      </div>

      {/* Right Container: Subscription & Onboarding */}
      <div className="bg-darkcyan p-8 md:p-12 flex flex-col justify-center text-platinum">
        <h2 className="text-2xl font-bold mb-4">Interested in subscribing?</h2>
        <p className="text-mint/80 mb-8 leading-relaxed">
          Unlock the ultimate PTO management tool for your company. Empower your HR team and employees with a seamless, high-performance portal.
        </p>
        
        <ul className="space-y-4 mb-10">
          {features.map((feature, idx) => (
            <li key={idx} className="flex items-start space-x-3 text-sm font-medium">
              <svg className="w-5 h-5 text-mint shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"></path>
              </svg>
              <span>{feature}</span>
            </li>
          ))}
        </ul>

        <div className="bg-mint/10 p-6 rounded-2xl border border-mint/20 mb-8">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-mint/60">Subscription Fee</p>
              <p className="text-3xl font-bold">$12.00 <span className="text-sm font-normal opacity-60">/ month</span></p>
            </div>
            <div className="bg-mint text-darkcyan px-3 py-1 rounded-full text-xs font-bold">Unlimited Users</div>
          </div>
        </div>

        <button 
          onClick={onStartOnboarding}
          className="w-full py-4 px-6 bg-mint text-darkcyan font-bold rounded-xl shadow-xl hover:bg-lightblue hover:text-darkcyan transition-all text-lg transform active:scale-[0.98]"
        >
          Sign Up Here
        </button>
        
        <p className="text-center mt-6 text-xs text-mint/50 font-medium italic">
          Join hundreds of companies managing time off effortlessly.
        </p>
      </div>
    </div>
  );
};

export default Login;

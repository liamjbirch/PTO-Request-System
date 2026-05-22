
import React, { useState } from 'react';
import MockDatabase from '../services/mockDatabase';

interface RegisterProps {
  onRegisterSuccess: (email: string) => void;
  onNavigateLogin: () => void;
}

const Register: React.FC<RegisterProps> = ({ onRegisterSuccess, onNavigateLogin }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: ''
  });
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.email.includes('@')) {
      setError('Please provide a valid company email.');
      return;
    }

    const domain = formData.email.split('@')[1];
    const org = MockDatabase.getOrgByDomain(domain);

    if (!org) {
      setError(`No organization found for ${domain}. An admin must create the organization first.`);
      return;
    }

    if (!MockDatabase.isUserAuthorized(formData.email)) {
      setError('Your email has not been authorized by your administrator yet.');
      return;
    }

    if (MockDatabase.getUserByEmail(formData.email)) {
      setError('An account with this email already exists.');
      return;
    }

    MockDatabase.createUser({
      orgId: org.id,
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      role: 'EMPLOYEE'
    });

    onRegisterSuccess(formData.email);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-8 md:p-10 border border-platinum">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-12 h-12 bg-darkcyan rounded-xl text-mint font-bold text-2xl mb-4 shadow-sm">C</div>
        <h1 className="text-3xl font-bold text-darkcyan">Join Team</h1>
        <p className="text-slate-500 mt-2">Create your personal employee account</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-darkcyan mb-1.5 uppercase tracking-wider">First Name</label>
            <input name="firstName" type="text" required className="w-full px-4 py-3 bg-platinum/30 border border-lightblue/50 rounded-xl outline-none focus:ring-2 focus:ring-darkcyan focus:bg-white transition-all" value={formData.firstName} onChange={handleChange} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-darkcyan mb-1.5 uppercase tracking-wider">Last Name</label>
            <input name="lastName" type="text" required className="w-full px-4 py-3 bg-platinum/30 border border-lightblue/50 rounded-xl outline-none focus:ring-2 focus:ring-darkcyan focus:bg-white transition-all" value={formData.lastName} onChange={handleChange} />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-darkcyan mb-1.5 uppercase tracking-wider">Company Email</label>
          <input name="email" type="email" required className="w-full px-4 py-3 bg-platinum/30 border border-lightblue/50 rounded-xl outline-none focus:ring-2 focus:ring-darkcyan focus:bg-white transition-all" placeholder="you@company.com" value={formData.email} onChange={handleChange} />
        </div>

        <div>
          <label className="block text-sm font-semibold text-darkcyan mb-1.5 uppercase tracking-wider">Password</label>
          <input name="password" type="password" required minLength={6} className="w-full px-4 py-3 bg-platinum/30 border border-lightblue/50 rounded-xl outline-none focus:ring-2 focus:ring-darkcyan focus:bg-white transition-all" placeholder="Min. 6 characters" value={formData.password} onChange={handleChange} />
        </div>

        {error && (
          <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-sm font-medium">
            {error}
          </div>
        )}

        <button type="submit" className="w-full py-4 px-6 bg-darkcyan hover:bg-darkcyan/90 text-platinum font-bold rounded-xl shadow-lg transition-all transform active:scale-[0.98] text-lg">
          Create Account
        </button>
      </form>

      <div className="mt-10 pt-6 border-t border-platinum text-center">
        <p className="text-slate-600 text-sm">Already have an account? <button onClick={onNavigateLogin} className="text-darkcyan font-bold hover:underline">Sign In</button></p>
      </div>
    </div>
  );
};

export default Register;

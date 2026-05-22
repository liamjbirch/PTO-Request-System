
import React, { useState } from 'react';
import MockDatabase from '../services/mockDatabase';
import { PTOType } from '../types';

interface OnboardingFlowProps {
  onComplete: (email: string) => void;
  onCancel: () => void;
}

const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ onComplete, onCancel }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    companyName: '',
    cardNumber: '',
    expiry: '',
    cvc: '',
    limits: {
      [PTOType.VACATION]: 11,
      [PTOType.PERSONAL]: 6,
      [PTOType.SICK]: 4
    },
    anniversaryBonus: 0
  });
  const [error, setError] = useState('');

  const nextStep = () => {
    setError('');
    if (step === 1) {
      if (!formData.firstName || !formData.lastName || !formData.email) {
        setError('Please fill in all personal details.');
        return;
      }
      if (!formData.email.includes('@')) {
        setError('Please provide a valid company email.');
        return;
      }
      const domain = formData.email.split('@')[1];
      if (MockDatabase.getOrgByDomain(domain)) {
        setError(`An organization for ${domain} already exists. Please sign in or contact your admin.`);
        return;
      }
    }
    if (step === 2) {
      if (!formData.companyName) {
        setError('Please provide your company name.');
        return;
      }
    }
    setStep(step + 1);
  };

  const handleFinish = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setStep(5); // Show success/processing
    
    setTimeout(() => {
      const org = MockDatabase.createOrganization(formData.companyName, formData.email);
      
      // Apply custom limits from Step 4
      MockDatabase.updateOrgSettings(org.id, {
        globalLimits: formData.limits,
        anniversaryRule: {
          enabled: formData.anniversaryBonus > 0,
          bonusDaysPerYear: formData.anniversaryBonus
        }
      });

      // Auto-authorize the creator
      MockDatabase.authorizeUser(org.id, `${formData.firstName} ${formData.lastName}`, formData.email);
      
      // Create user
      MockDatabase.createUser({
        orgId: org.id,
        email: formData.email,
        firstName: formData.firstName,
        lastName: formData.lastName,
        role: 'ADMIN'
      });
      
      // Mark as first visit for the dashboard tour
      localStorage.setItem(`first_visit_${formData.email}`, 'true');
      
      onComplete(formData.email);
    }, 2000);
  };

  const updateLimit = (type: PTOType, val: string) => {
    const num = parseInt(val) || 0;
    setFormData({
      ...formData,
      limits: { ...formData.limits, [type]: num }
    });
  };

  return (
    <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl p-8 border border-platinum overflow-hidden relative">
      <div className="flex justify-between items-center mb-8">
        <div className="flex space-x-2">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className={`h-1.5 w-10 rounded-full transition-all duration-500 ${step >= s ? 'bg-darkcyan' : 'bg-platinum'}`} />
          ))}
        </div>
        <button onClick={onCancel} className="text-slate-400 hover:text-darkcyan transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      {step === 1 && (
        <div className="animate-in fade-in slide-in-from-right-4 duration-300">
          <h2 className="text-2xl font-bold text-darkcyan mb-2">Create Your Workspace</h2>
          <p className="text-slate-500 mb-6">Establish a new organization as the lead admin.</p>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-semibold text-darkcyan/70">First Name</label>
                <input type="text" className="w-full px-4 py-2.5 bg-platinum/20 border border-lightblue/40 rounded-lg outline-none focus:ring-2 focus:ring-darkcyan" value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-semibold text-darkcyan/70">Last Name</label>
                <input type="text" className="w-full px-4 py-2.5 bg-platinum/20 border border-lightblue/40 rounded-lg outline-none focus:ring-2 focus:ring-darkcyan" value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-semibold text-darkcyan/70">Company Email</label>
              <input type="email" className="w-full px-4 py-2.5 bg-platinum/20 border border-lightblue/40 rounded-lg outline-none focus:ring-2 focus:ring-darkcyan" placeholder="you@company.com" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
              <p className="text-[10px] text-slate-400 mt-1">This domain becomes your workspace's unique ID.</p>
            </div>
            {error && <p className="text-sm text-rose-500 font-medium">{error}</p>}
            <button onClick={nextStep} className="w-full py-3 bg-darkcyan text-platinum font-bold rounded-lg shadow-lg hover:bg-darkcyan/90 transition-all mt-4">Continue</button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="animate-in fade-in slide-in-from-right-4 duration-300">
          <h2 className="text-2xl font-bold text-darkcyan mb-2">Company Details</h2>
          <p className="text-slate-500 mb-6">Tell us a bit more about your team.</p>
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-sm font-semibold text-darkcyan/70">Organization Name</label>
              <input type="text" className="w-full px-4 py-2.5 bg-platinum/20 border border-lightblue/40 rounded-lg outline-none focus:ring-2 focus:ring-darkcyan" placeholder="e.g. Acme Corp" value={formData.companyName} onChange={e => setFormData({...formData, companyName: e.target.value})} />
            </div>
            {error && <p className="text-sm text-rose-500 font-medium">{error}</p>}
            <div className="flex space-x-3">
              <button onClick={() => setStep(1)} className="flex-1 py-3 bg-white border border-platinum text-darkcyan font-bold rounded-lg hover:bg-platinum/20 transition-all">Back</button>
              <button onClick={nextStep} className="flex-1 py-3 bg-darkcyan text-platinum font-bold rounded-lg shadow-lg hover:bg-darkcyan/90 transition-all">Next</button>
            </div>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="animate-in fade-in slide-in-from-right-4 duration-300">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-2xl font-bold text-darkcyan">Subscription</h2>
              <p className="text-slate-500">Unlimited users, full transparency.</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-darkcyan">$12.00</div>
              <div className="text-xs text-slate-400 uppercase tracking-widest font-bold">Monthly</div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="p-4 bg-mint border border-lightblue/40 rounded-xl mb-6 shadow-sm">
              <div className="flex items-center text-darkcyan font-bold mb-1">
                <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" /></svg>
                Professional PTO Suite
              </div>
              <p className="text-xs text-darkcyan/70">Cancel anytime. One flat fee for your whole team.</p>
            </div>
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-sm font-semibold text-darkcyan/70">Payment Details</label>
                <div className="relative">
                  <input type="text" className="w-full pl-12 pr-4 py-2.5 bg-platinum/20 border border-lightblue/40 rounded-lg outline-none focus:ring-2 focus:ring-darkcyan" placeholder="Card Number" value={formData.cardNumber} onChange={e => setFormData({...formData, cardNumber: e.target.value})} />
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-darkcyan/40">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <input type="text" className="w-full px-4 py-2.5 bg-platinum/20 border border-lightblue/40 rounded-lg outline-none focus:ring-2 focus:ring-darkcyan" placeholder="MM / YY" />
                <input type="text" className="w-full px-4 py-2.5 bg-platinum/20 border border-lightblue/40 rounded-lg outline-none focus:ring-2 focus:ring-darkcyan" placeholder="CVC" />
              </div>
            </div>
            <button onClick={nextStep} className="w-full py-3 bg-darkcyan text-platinum font-bold rounded-lg shadow-xl hover:bg-darkcyan/90 transition-all mt-4">Complete Purchase</button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="animate-in fade-in slide-in-from-right-4 duration-300">
          <h2 className="text-2xl font-bold text-darkcyan mb-2">Setup PTO Limits</h2>
          <p className="text-slate-500 mb-6">Define the default annual allowances for your team.</p>
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-darkcyan/70 uppercase">Vacation</label>
                <input type="number" className="w-full px-4 py-2 bg-platinum/20 border border-lightblue/40 rounded-lg outline-none focus:ring-2 focus:ring-darkcyan" value={formData.limits[PTOType.VACATION]} onChange={e => updateLimit(PTOType.VACATION, e.target.value)} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-darkcyan/70 uppercase">Personal</label>
                <input type="number" className="w-full px-4 py-2 bg-platinum/20 border border-lightblue/40 rounded-lg outline-none focus:ring-2 focus:ring-darkcyan" value={formData.limits[PTOType.PERSONAL]} onChange={e => updateLimit(PTOType.PERSONAL, e.target.value)} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-darkcyan/70 uppercase">Sick</label>
                <input type="number" className="w-full px-4 py-2 bg-platinum/20 border border-lightblue/40 rounded-lg outline-none focus:ring-2 focus:ring-darkcyan" value={formData.limits[PTOType.SICK]} onChange={e => updateLimit(PTOType.SICK, e.target.value)} />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-semibold text-darkcyan/70">Work Anniversary Bonus (Optional)</label>
              <div className="flex items-center space-x-3">
                <input type="number" placeholder="0" className="w-24 px-4 py-2.5 bg-platinum/20 border border-lightblue/40 rounded-lg outline-none focus:ring-2 focus:ring-darkcyan" value={formData.anniversaryBonus} onChange={e => setFormData({...formData, anniversaryBonus: parseInt(e.target.value) || 0})} />
                <span className="text-sm text-slate-500">days added per year of service</span>
              </div>
            </div>
            
            <div className="bg-mint/30 p-4 rounded-xl border border-lightblue/20 text-xs text-darkcyan/80 leading-relaxed italic">
              <strong>Pro-tip:</strong> You can always skip this and configure these settings later in the <strong>Settings</strong> tab of your dashboard.
            </div>

            <div className="flex space-x-3 pt-4">
              <button onClick={() => handleFinish()} className="flex-1 py-3 bg-white border border-platinum text-darkcyan font-bold rounded-lg hover:bg-platinum/20 transition-all">Skip for now</button>
              <button onClick={() => handleFinish()} className="flex-1 py-3 bg-darkcyan text-platinum font-bold rounded-lg shadow-lg hover:bg-darkcyan/90 transition-all">Save & Finish</button>
            </div>
          </div>
        </div>
      )}

      {step === 5 && (
        <div className="flex flex-col items-center justify-center py-12 animate-in zoom-in-95 duration-500">
          <div className="w-20 h-20 bg-mint rounded-full flex items-center justify-center text-darkcyan mb-6 shadow-sm border border-lightblue/50">
            <svg className="w-10 h-10 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
          </div>
          <h2 className="text-2xl font-bold text-darkcyan mb-2">Success!</h2>
          <p className="text-slate-500 text-center">Your workspace for {formData.companyName} is ready.</p>
          <div className="mt-8 flex items-center space-x-2 text-darkcyan font-semibold text-sm">
            <div className="w-4 h-4 border-2 border-darkcyan border-t-transparent rounded-full animate-spin" />
            <span>Redirecting to portal...</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default OnboardingFlow;

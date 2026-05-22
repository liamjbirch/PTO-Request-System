
import React, { useState, useEffect } from 'react';
import { User, PTOType, PTODuration, AuthorizedUser } from '../types';
import MockDatabase from '../services/mockDatabase';

interface PTORequestFormProps {
  user: User;
  onClose: () => void;
  onSubmitSuccess: () => void;
}

const PTORequestForm: React.FC<PTORequestFormProps> = ({ user, onClose, onSubmitSuccess }) => {
  const [authorizedUsers, setAuthorizedUsers] = useState<AuthorizedUser[]>([]);
  const [formData, setFormData] = useState({
    type: PTOType.VACATION,
    startDate: '',
    endDate: '',
    duration: PTODuration.FULL,
    reason: '',
    backup1Email: '',
    backup2Email: ''
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const list = MockDatabase.getAuthorizedUsers(user.orgId)
      .filter(au => au.email.toLowerCase() !== user.email.toLowerCase());
    setAuthorizedUsers(list);
  }, [user.orgId, user.email]);

  const countBusinessDays = (startStr: string, endStr: string): number => {
    const start = new Date(startStr);
    const end = new Date(endStr);
    let count = 0;
    const curDate = new Date(start.getTime());
    curDate.setHours(0, 0, 0, 0);
    const normalizedEnd = new Date(end.getTime());
    normalizedEnd.setHours(0, 0, 0, 0);
    while (curDate <= normalizedEnd) {
      const dayOfWeek = curDate.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) count++;
      curDate.setDate(curDate.getDate() + 1);
    }
    return count;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    if (!formData.startDate) { setError('Please select a start date.'); setIsSubmitting(false); return; }
    if (!formData.reason.trim()) { setError('Please provide a reason.'); setIsSubmitting(false); return; }
    if (!formData.backup1Email || !formData.backup2Email) {
      setError('Please select two backup employees.');
      setIsSubmitting(false);
      return;
    }

    const start = new Date(formData.startDate);
    const end = formData.endDate ? new Date(formData.endDate) : start;
    if (end < start && formData.duration === PTODuration.FULL) { setError('End date before start date.'); setIsSubmitting(false); return; }

    let days = formData.duration !== PTODuration.FULL ? 0.5 : countBusinessDays(formData.startDate, formData.endDate || formData.startDate);
    if (days === 0) { setError('No working days selected.'); setIsSubmitting(false); return; }
    if (user.balances[formData.type] < days) { setError(`Insufficient balance. You need ${days} days.`); setIsSubmitting(false); return; }

    MockDatabase.createRequest({
      orgId: user.orgId,
      userId: user.id,
      userEmail: user.email,
      userName: `${user.firstName} ${user.lastName}`,
      type: formData.type,
      startDate: formData.startDate,
      endDate: formData.endDate || formData.startDate,
      duration: formData.duration,
      reason: formData.reason.trim(),
      backup1Email: formData.backup1Email,
      backup2Email: formData.backup2Email,
      daysRequested: days
    });

    setTimeout(() => { setIsSubmitting(false); onSubmitSuccess(); }, 600);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-darkcyan/40 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden border border-platinum">
        <div className="p-6 border-b border-platinum flex justify-between items-center bg-mint/30">
          <div><h2 className="text-xl font-bold text-darkcyan">Request Time Off</h2><p className="text-xs text-slate-500">Business days only.</p></div>
          <button onClick={onClose} className="p-2 text-darkcyan/40 hover:text-darkcyan transition-colors"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-xs font-bold text-darkcyan/60 uppercase block mb-1">Type</label><select className="w-full px-4 py-2 bg-platinum/20 border border-lightblue/50 rounded-lg outline-none" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as any})}><option value={PTOType.VACATION}>Vacation</option><option value={PTOType.PERSONAL}>Personal</option><option value={PTOType.SICK}>Sick</option></select></div>
            <div><label className="text-xs font-bold text-darkcyan/60 uppercase block mb-1">Duration</label><select className="w-full px-4 py-2 bg-platinum/20 border border-lightblue/50 rounded-lg outline-none" value={formData.duration} onChange={e => setFormData({...formData, duration: e.target.value as any})}><option value={PTODuration.FULL}>Full Day</option><option value={PTODuration.HALF_AM}>Half Day (AM)</option><option value={PTODuration.HALF_PM}>Half Day (PM)</option></select></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-xs font-bold text-darkcyan/60 uppercase block mb-1">Start Date</label><input type="date" required className="w-full px-4 py-2 bg-platinum/20 border border-lightblue/50 rounded-lg outline-none" value={formData.startDate} onChange={e => setFormData({...formData, startDate: e.target.value})} /></div>
            <div><label className="text-xs font-bold text-darkcyan/60 uppercase block mb-1">End Date</label><input type="date" disabled={formData.duration !== PTODuration.FULL} className="w-full px-4 py-2 bg-platinum/20 border border-lightblue/50 rounded-lg outline-none disabled:opacity-30" value={formData.endDate} onChange={e => setFormData({...formData, endDate: e.target.value})} /></div>
          </div>
          <div><label className="text-xs font-bold text-darkcyan/60 uppercase block mb-1">Reason</label><textarea required rows={2} className="w-full px-4 py-2 bg-platinum/20 border border-lightblue/50 rounded-lg outline-none" placeholder="Purpose of leave..." value={formData.reason} onChange={e => setFormData({...formData, reason: e.target.value})} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-darkcyan/60 uppercase block mb-1">Backup 1</label>
              <select required className="w-full px-4 py-2 bg-platinum/20 border border-lightblue/50 rounded-lg outline-none" value={formData.backup1Email} onChange={e => setFormData({...formData, backup1Email: e.target.value})}>
                <option value="">Select backup...</option>
                {authorizedUsers.map(au => <option key={au.email} value={au.email}>{au.name} ({au.email})</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-darkcyan/60 uppercase block mb-1">Backup 2</label>
              <select required className="w-full px-4 py-2 bg-platinum/20 border border-lightblue/50 rounded-lg outline-none" value={formData.backup2Email} onChange={e => setFormData({...formData, backup2Email: e.target.value})}>
                <option value="">Select backup...</option>
                {authorizedUsers.map(au => <option key={au.email} value={au.email}>{au.name} ({au.email})</option>)}
              </select>
            </div>
          </div>
          {error && <p className="text-xs text-rose-500 font-bold">{error}</p>}
          <div className="flex space-x-3 pt-4">
            <button type="button" onClick={onClose} className="flex-1 py-2 text-sm font-bold bg-white border border-platinum text-slate-500 rounded-lg">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="flex-1 py-2 text-sm font-bold bg-darkcyan text-platinum rounded-lg shadow-lg hover:bg-darkcyan/90 transition-all">{isSubmitting ? '...' : 'Submit Request'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PTORequestForm;

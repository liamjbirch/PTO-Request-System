
import React, { useState, useEffect } from 'react';
import { User, AuthorizedUser, Organization, PTOType, PTORequest, PTOStatus } from '../types';
import MockDatabase from '../services/mockDatabase';
import { UI_COLORS } from '../constants';

interface UserManagementProps {
  admin: User;
  org: Organization;
}

const UserManagement: React.FC<UserManagementProps> = ({ admin, org }) => {
  const [authorizedUsers, setAuthorizedUsers] = useState<AuthorizedUser[]>([]);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [error, setError] = useState('');
  const [selectedHistoryUser, setSelectedHistoryUser] = useState<{email: string, name: string} | null>(null);
  const [historyFilterYear, setHistoryFilterYear] = useState<string>('All');

  const domain = admin.email.split('@')[1];

  const refreshList = () => {
    setAuthorizedUsers(MockDatabase.getAuthorizedUsers(admin.orgId));
  };

  useEffect(() => {
    refreshList();
  }, [admin.orgId]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!newEmail.toLowerCase().endsWith(`@${domain.toLowerCase()}`)) {
      setError(`Authorized users must have @${domain} email.`);
      return;
    }
    MockDatabase.authorizeUser(admin.orgId, newName, newEmail, startDate);
    setNewName('');
    setNewEmail('');
    refreshList();
  };

  const handleUpdateUserLimit = (userId: string, type: PTOType, limit: number) => {
    const users = MockDatabase.getUsers();
    const user = users.find(u => u.id === userId);
    if (!user) return;
    const customLimits = { ...user.customLimits, [type]: limit };
    MockDatabase.updateUser(userId, { customLimits });
    refreshList();
  };

  const handleUpdateStartDate = (userId: string, date: string) => {
    MockDatabase.updateUser(userId, { startDate: date });
    refreshList();
  };

  const getApprovedRequests = (email: string) => {
    const user = MockDatabase.getUserByEmail(email);
    if (!user) return [];
    return MockDatabase.getRequests()
      .filter(r => r.userId === user.id && r.status === PTOStatus.APPROVED);
  };

  const years = selectedHistoryUser ? Array.from(new Set(getApprovedRequests(selectedHistoryUser.email).map(r => r.startDate.split('-')[0]))).sort().reverse() : [];

  const filteredHistory = selectedHistoryUser 
    ? getApprovedRequests(selectedHistoryUser.email).filter(r => historyFilterYear === 'All' || r.startDate.startsWith(historyFilterYear))
    : [];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="bg-white p-8 rounded-2xl border border-platinum shadow-sm">
        <h2 className="text-xl font-bold text-darkcyan mb-6">Authorize New Employee</h2>
        <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-darkcyan/40 uppercase tracking-widest block ml-1">Full Name</label>
            <input type="text" placeholder="John Doe" required className="w-full px-4 py-3 bg-platinum/20 border border-lightblue/50 rounded-xl outline-none focus:ring-2 focus:ring-darkcyan transition-all" value={newName} onChange={e => setNewName(e.target.value)} />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-darkcyan/40 uppercase tracking-widest block ml-1">Email Address</label>
            <input type="email" placeholder={`name@${domain}`} required className="w-full px-4 py-3 bg-platinum/20 border border-lightblue/50 rounded-xl outline-none focus:ring-2 focus:ring-darkcyan transition-all" value={newEmail} onChange={e => setNewEmail(e.target.value)} />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-darkcyan/40 uppercase tracking-widest block ml-1">Hire/Start Date</label>
            <input type="date" required className="w-full px-4 py-3 bg-platinum/20 border border-lightblue/50 rounded-xl outline-none focus:ring-2 focus:ring-darkcyan transition-all" value={startDate} onChange={e => setStartDate(e.target.value)} />
          </div>
          <div className="md:pt-5">
            <button type="submit" className="w-full px-8 py-3 bg-darkcyan text-platinum font-bold rounded-xl hover:bg-darkcyan/90 transition-all shadow-md">Add User</button>
          </div>
        </form>
        {error && <p className="text-sm text-rose-500 mt-3 font-medium">{error}</p>}
      </div>

      <div className="bg-white rounded-2xl border border-platinum shadow-sm overflow-hidden">
        <div className="p-4 bg-mint/30 border-b border-platinum font-bold text-darkcyan uppercase text-xs tracking-widest">Employee Management</div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-platinum">
                <th className="px-6 py-4">Employee</th>
                <th className="px-6 py-4">Start Date</th>
                <th className="px-6 py-4">PTO Overrides</th>
                <th className="px-6 py-4 text-center">History</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-platinum">
              {authorizedUsers.map((au) => {
                const userObj = MockDatabase.getUserByEmail(au.email);
                return (
                  <tr key={au.email} className="hover:bg-mint/5">
                    <td className="px-6 py-4">
                      <p className="font-bold text-darkcyan">{au.name}</p>
                      <p className="text-xs text-slate-400">{au.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      {userObj ? (
                        <input type="date" className="px-2 py-1 text-sm bg-platinum/10 border border-lightblue/30 rounded" value={userObj.startDate.split('T')[0]} onChange={(e) => handleUpdateStartDate(userObj.id, e.target.value)} />
                      ) : (
                        <span className="text-sm text-slate-500">{au.startDate}</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {userObj ? (
                        <div className="flex items-center space-x-2">
                          {Object.values(PTOType).map(type => (
                            <input key={type} type="number" className="w-12 px-2 py-1 text-xs bg-platinum/10 border border-lightblue/30 rounded text-center" value={userObj.customLimits?.[type] ?? ''} placeholder={org.globalLimits[type].toString()} onChange={(e) => handleUpdateUserLimit(userObj.id, type, parseInt(e.target.value) || 0)} />
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 italic text-center block">Not Registered</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button onClick={() => setSelectedHistoryUser({email: au.email, name: au.name})} className="p-2 text-darkcyan hover:bg-mint/40 rounded-lg transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {selectedHistoryUser && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-darkcyan/40 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden border border-platinum">
            <div className="p-6 border-b border-platinum flex justify-between items-center bg-mint/30">
              <div>
                <h2 className="text-xl font-bold text-darkcyan">PTO History</h2>
                <p className="text-sm text-slate-500">{selectedHistoryUser.name} ({selectedHistoryUser.email})</p>
              </div>
              <button onClick={() => setSelectedHistoryUser(null)} className="p-2 text-darkcyan/40 hover:text-darkcyan"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg></button>
            </div>
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <span className="text-xs font-black uppercase tracking-[0.2em] text-darkcyan/60">Approved Requests</span>
                <select className="px-3 py-1.5 bg-platinum/20 border border-lightblue/50 rounded-lg text-xs font-bold outline-none" value={historyFilterYear} onChange={e => setHistoryFilterYear(e.target.value)}>
                  <option value="All">All Years</option>
                  {years.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <div className="max-h-96 overflow-y-auto space-y-3">
                {filteredHistory.length === 0 ? (
                  <p className="text-center text-slate-400 py-10 italic">No approved requests found for this period.</p>
                ) : (
                  filteredHistory.map(r => (
                    <div key={r.id} className="p-4 bg-platinum/10 border border-platinum rounded-2xl flex justify-between items-center group hover:bg-mint/5 transition-all">
                      <div>
                        <div className="flex items-center space-x-2 mb-1">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest ${UI_COLORS[r.type]}`}>{r.type}</span>
                          <span className="text-sm font-bold text-darkcyan">{r.startDate} to {r.endDate}</span>
                        </div>
                        <p className="text-xs text-slate-500 italic">"{r.reason}"</p>
                      </div>
                      <div className="text-right">
                        <span className="text-lg font-black text-darkcyan">{r.daysRequested}d</span>
                        <p className="text-[10px] text-slate-400 font-bold uppercase">{r.duration}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;

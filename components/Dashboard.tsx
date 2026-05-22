
import React, { useState, useEffect } from 'react';
import { User, PTORequest, PTOType, PTODuration, PTOStatus, Organization } from '../types';
import MockDatabase from '../services/mockDatabase';
import PTORequestForm from './PTORequestForm';
import { UI_COLORS } from '../constants';

interface DashboardProps {
  user: User;
}

const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const [requests, setRequests] = useState<PTORequest[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [currentUser, setCurrentUser] = useState<User>(user);
  const [org, setOrg] = useState<Organization | null>(null);

  const refreshData = () => {
    const updatedUser = MockDatabase.getUserByEmail(user.email);
    if (updatedUser) setCurrentUser(updatedUser);
    
    const updatedOrg = MockDatabase.getOrgById(user.orgId);
    if (updatedOrg) setOrg(updatedOrg);

    const userRequests = MockDatabase.getUserRequests(user.id);
    setRequests(userRequests.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  };

  useEffect(() => {
    refreshData();
  }, [user.id, user.email]);

  if (!org) return null;

  const currentAllowance = MockDatabase.calculateAllowance(currentUser, org);

  const calculateUsed = (type: PTOType) => {
    return currentAllowance[type] - currentUser.balances[type];
  };

  const getStatusColor = (status: PTOStatus) => {
    switch (status) {
      case PTOStatus.APPROVED: return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case PTOStatus.DENIED: return 'bg-rose-100 text-rose-700 border-rose-200';
      default: return 'bg-amber-100 text-amber-700 border-amber-200';
    }
  };

  const getPTOIcon = (type: PTOType, isBackground: boolean = false) => {
    const className = isBackground 
      ? "absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 opacity-[0.08] group-hover:scale-110 transition-transform duration-500 text-darkcyan"
      : "w-5 h-5 mr-2";

    switch (type) {
      case PTOType.VACATION:
        return (
          <svg className={className} fill="currentColor" viewBox="0 0 24 24">
            <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
          </svg>
        );
      case PTOType.SICK:
        return (
          <svg className={className} fill="currentColor" viewBox="0 0 24 24">
            <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-1 11h-4v4h-4v-4H6v-4h4V6h4v4h4v4z" />
          </svg>
        );
      case PTOType.PERSONAL:
        return (
          <svg className={className} fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-darkcyan">Personal Dashboard</h1>
          <p className="text-slate-600">Start Date: {new Date(currentUser.startDate).toLocaleDateString()}</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="inline-flex items-center justify-center px-5 py-2.5 bg-darkcyan text-platinum font-semibold rounded-lg shadow-md hover:bg-darkcyan/90 transition-all"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
          Request Time Off
        </button>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {Object.values(PTOType).map((type) => (
          <div key={type} className="bg-mint p-6 rounded-2xl border border-lightblue/30 shadow-sm relative overflow-hidden group">
            {getPTOIcon(type, true)}
            
            <div className="flex justify-between items-start mb-4">
              <span className={`px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider flex items-center ${UI_COLORS[type]}`}>
                {getPTOIcon(type)}
                {type}
              </span>
              <span className="text-xs text-darkcyan/60 font-medium">Allowance: {currentAllowance[type]}d</span>
            </div>
            
            <div className="flex items-end space-x-2">
              <h3 className="text-4xl font-bold text-darkcyan">{Math.round(currentUser.balances[type] * 2) / 2}</h3>
              <span className="text-darkcyan/70 mb-1.5 font-medium">days left</span>
            </div>
            
            <div className="mt-6">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-darkcyan/60 font-medium">Used: {calculateUsed(type)} days</span>
                <span className="text-darkcyan font-bold">{Math.round((calculateUsed(type) / currentAllowance[type]) * 100)}%</span>
              </div>
              <div className="w-full h-2 bg-platinum/50 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-1000 ${type === PTOType.VACATION ? 'bg-lightblue' : type === PTOType.PERSONAL ? 'bg-darkcyan/40' : 'bg-rose-400'}`}
                  style={{ width: `${Math.min(100, (calculateUsed(type) / currentAllowance[type]) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Requests History */}
      <div className="bg-white rounded-2xl border border-lightblue/20 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-platinum flex items-center justify-between bg-mint/30">
          <h2 className="text-lg font-bold text-darkcyan">Request History</h2>
        </div>
        
        {requests.length === 0 ? (
          <div className="p-12 text-center text-slate-400 italic">No requests yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-xs font-bold text-slate-400 uppercase tracking-wider bg-mint/10">
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Details</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-platinum">
                {requests.map((request) => (
                  <tr key={request.id} className="hover:bg-mint/5 transition-colors">
                    <td className="px-6 py-4 align-top">
                      <span className={`px-2 py-0.5 rounded text-xs font-semibold ${UI_COLORS[request.type]}`}>
                        {request.type}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-bold text-darkcyan">{request.startDate} {request.endDate !== request.startDate ? `to ${request.endDate}` : ''}</div>
                      <div className="text-xs text-slate-500">{request.daysRequested}d • {request.duration}</div>
                    </td>
                    <td className="px-6 py-4 align-top">
                      <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${getStatusColor(request.status)}`}>
                        {request.status}
                      </div>
                    </td>
                    <td className="px-6 py-4 align-top">
                      <span className="text-xs text-slate-500">{new Date(request.createdAt).toLocaleDateString()}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <PTORequestForm 
          user={currentUser} 
          onClose={() => setShowForm(false)} 
          onSubmitSuccess={() => { setShowForm(false); refreshData(); }}
        />
      )}
    </div>
  );
};

export default Dashboard;

import React, { useState, useEffect } from 'react';
import { User, PTORequest, PTOStatus, Organization, PTOType } from '../types';
import MockDatabase from '../services/mockDatabase';
import { UI_COLORS } from '../constants';
import UserManagement from './UserManagement';

interface AdminDashboardProps {
  admin: User;
  onSwitchView: () => void;
  onHelpToggle?: (active: boolean) => void;
}

const CrayonArrow: React.FC<{ d: string; id: string }> = ({ d, id }) => (
  <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible z-[105]">
    <defs>
      <filter id={`crayon-texture-${id}`} x="-20%" y="-20%" width="140%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency="0.5" numOctaves="3" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <marker id={`arrowhead-${id}`} markerWidth="12" markerHeight="9" refX="11" refY="4.5" orient="auto">
        <path d="M 0 0 L 12 4.5 L 0 9 Z" fill="#0A2E33" />
      </marker>
    </defs>
    <path 
      d={d} 
      fill="none" 
      stroke="#0A2E33" 
      strokeWidth="4" 
      strokeLinecap="round" 
      strokeDasharray="1, 1"
      markerEnd={`url(#arrowhead-${id})`}
      style={{ filter: `url(#crayon-texture-${id})` }}
      className="animate-in fade-in duration-500"
    />
  </svg>
);

const AdminDashboard: React.FC<AdminDashboardProps> = ({ admin, onHelpToggle }) => {
  const [activeTab, setActiveTab] = useState<'REQUESTS' | 'USERS' | 'SETTINGS'>('REQUESTS');
  const [allRequests, setAllRequests] = useState<PTORequest[]>([]);
  const [org, setOrg] = useState<Organization | null>(null);
  const [filter, setFilter] = useState<PTOStatus | 'ALL'>('ALL');
  
  const [showHelp, setShowHelp] = useState(false);
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);
  const [isFirstVisit, setIsFirstVisit] = useState(false);

  const refreshData = () => {
    const requests = MockDatabase.getOrgRequests(admin.orgId);
    setAllRequests(requests.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    const currentOrg = MockDatabase.getOrgById(admin.orgId);
    if (currentOrg) setOrg(currentOrg);
  };

  useEffect(() => {
    refreshData();
    const firstVisit = localStorage.getItem(`first_visit_${admin.email}`);
    if (firstVisit === 'true') setIsFirstVisit(true);
  }, [admin.orgId, admin.email]);

  const handleStatusUpdate = (requestId: string, status: PTOStatus) => {
    const note = prompt(`Optional: Add a note for this ${status.toLowerCase()} request:`);
    MockDatabase.updateRequestStatus(requestId, status, note || undefined);
    refreshData();
  };

  const updateOrgSettings = (updates: Partial<Organization>) => {
    MockDatabase.updateOrgSettings(admin.orgId, updates);
    refreshData();
  };

  const clearFirstVisit = () => {
    localStorage.removeItem(`first_visit_${admin.email}`);
    setIsFirstVisit(false);
  };

  const toggleHelp = () => {
    const newState = !showHelp;
    setShowHelp(newState);
    if (onHelpToggle) onHelpToggle(newState);
    if (isFirstVisit) clearFirstVisit();
  };

  if (!org) return null;

  const filteredRequests = filter === 'ALL' ? allRequests : allRequests.filter(r => r.status === filter);
  const stats = {
    pending: allRequests.filter(r => r.status === PTOStatus.PENDING).length,
    approved: allRequests.filter(r => r.status === PTOStatus.APPROVED).length,
    denied: allRequests.filter(r => r.status === PTOStatus.DENIED).length
  };

  const helpSteps = [
    { 
      id: 1, 
      tab: 'SETTINGS', 
      note: "1. Firstly, define your organization's PTO allowances.", 
      // Curving from right note box up towards the 3rd tab (Settings)
      arrowD: "M 180 45 C 190 35, 140 15, 120 0" 
    },
    { 
      id: 2, 
      tab: 'USERS', 
      note: "2. Then, add the users you would like to authorize for employee access.", 
      arrowD: "M 120 45 C 130 35, 110 15, 120 0" 
    },
    { 
      id: 3, 
      tab: 'REQUESTS', 
      note: "3. Finally, view, approve and deny PTO requests as they are processed.", 
      arrowD: "M 120 45 C 130 35, 110 15, 120 0" 
    }
  ];

  const getHelpBadge = (id: number) => (
    <div className="absolute -top-3 -right-3 w-6 h-6 bg-darkcyan text-platinum rounded-full flex items-center justify-center text-xs font-black shadow-[0_0_10px_rgba(25,116,126,0.5)] border-2 border-mint z-[115] animate-bounce">
      {id}
    </div>
  );

  const getHelpNote = (step: typeof helpSteps[0]) => {
    const isStepOne = step.id === 1;
    const alignmentClasses = isStepOne 
      ? "absolute top-full right-0 mt-12 z-[130] w-[240px] pointer-events-none animate-in fade-in slide-in-from-top-4 duration-300"
      : "absolute top-full left-1/2 -translate-x-1/2 mt-12 z-[130] w-[240px] pointer-events-none animate-in fade-in slide-in-from-top-4 duration-300";

    return (
      <div className={alignmentClasses}>
        <div className={`absolute -top-12 left-0 w-full h-12 overflow-visible`}>
          <CrayonArrow id={`arrow-${step.id}`} d={step.arrowD} />
        </div>
        <div className="bg-[#0A2E33] p-4 rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-darkcyan text-platinum">
          <p className="text-xs font-black text-lightblue mb-1 uppercase tracking-widest">Guidance</p>
          <p className="text-sm font-medium leading-relaxed">{step.note}</p>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 relative">
      {isFirstVisit && (
        <div className="bg-darkcyan text-platinum px-6 py-4 rounded-2xl flex items-center justify-between shadow-xl animate-in slide-in-from-top-4 duration-500 relative z-[60]">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-mint rounded-full flex items-center justify-center text-darkcyan font-bold animate-pulse">!</div>
            <div>
              <p className="font-bold">Welcome, Lead Admin!</p>
              <p className="text-sm opacity-80">Click the <strong>Users</strong> tab below to start adding your team members.</p>
            </div>
          </div>
          <button onClick={clearFirstVisit} className="px-4 py-2 bg-mint/20 hover:bg-mint/30 rounded-lg text-xs font-bold transition-colors uppercase tracking-widest text-platinum">Got it</button>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div>
            <h1 className="text-2xl font-bold text-darkcyan">Admin Command Center</h1>
            <p className="text-slate-600">Workspace settings and approvals for {org.name}.</p>
          </div>
          <button 
            onClick={toggleHelp}
            className={`p-2 rounded-full shadow-sm border transition-all z-[110] ${showHelp ? 'bg-darkcyan text-platinum border-darkcyan' : 'bg-white text-darkcyan/40 hover:text-darkcyan border-platinum'}`}
            title="Toggle Guidance"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </button>
        </div>
        
        <div className={`flex bg-white p-1 rounded-xl border border-lightblue/20 shadow-sm transition-all duration-300 relative ${showHelp ? 'z-[110] ring-4 ring-mint shadow-[0_0_30px_rgba(209,232,226,1)] scale-105' : 'z-auto'}`}>
          {(['REQUESTS', 'USERS', 'SETTINGS'] as const).map((tab) => {
            const step = helpSteps.find(s => s.tab === tab);
            return (
              <div 
                key={tab} 
                className="relative"
                onMouseEnter={() => showHelp && setHoveredStep(step?.id || null)}
                onMouseLeave={() => setHoveredStep(null)}
              >
                <button 
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 text-xs font-bold rounded-lg transition-all relative ${activeTab === tab ? 'bg-darkcyan text-platinum shadow-sm' : 'text-slate-500 hover:bg-mint/30'}`}
                >
                  {tab === 'REQUESTS' ? 'PTO Requests' : tab === 'USERS' ? 'Users' : 'PTO Settings'}
                </button>
                {showHelp && step && getHelpBadge(step.id)}
                {showHelp && hoveredStep === step?.id && getHelpNote(step)}
              </div>
            );
          })}
        </div>
      </div>

      <div className="relative">
        {activeTab === 'USERS' ? (
          <UserManagement admin={admin} org={org} />
        ) : activeTab === 'SETTINGS' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="bg-white p-8 rounded-2xl border border-platinum shadow-sm">
              <h3 className="text-lg font-bold text-darkcyan mb-6">Global PTO Limits</h3>
              <div className="space-y-4">
                {Object.values(PTOType).map((type) => (
                  <div key={type} className="flex items-center justify-between">
                    <label className="text-sm font-bold text-slate-600">{type}</label>
                    <div className="flex items-center space-x-2">
                      <input 
                        type="number" 
                        className="w-20 px-3 py-2 bg-platinum/20 border border-lightblue/50 rounded-lg text-center font-bold text-darkcyan"
                        value={org.globalLimits[type]}
                        onChange={(e) => updateOrgSettings({ globalLimits: { ...org.globalLimits, [type]: parseInt(e.target.value) || 0 } })}
                      />
                      <span className="text-xs text-slate-400 font-bold uppercase">Days</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white p-8 rounded-2xl border border-platinum shadow-sm">
              <h3 className="text-lg font-bold text-darkcyan mb-6">Work Anniversary Bonus</h3>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-slate-600">Enabled</p>
                    <p className="text-xs text-slate-400">Increase Vacation allowance automatically.</p>
                  </div>
                  <button onClick={() => updateOrgSettings({ anniversaryRule: { ...org.anniversaryRule!, enabled: !org.anniversaryRule?.enabled } })} className={`w-12 h-6 rounded-full transition-colors relative ${org.anniversaryRule?.enabled ? 'bg-darkcyan' : 'bg-platinum'}`}>
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${org.anniversaryRule?.enabled ? 'left-7' : 'left-1'}`} />
                  </button>
                </div>
                <div className={org.anniversaryRule?.enabled ? 'opacity-100' : 'opacity-30 pointer-events-none'}>
                  <label className="text-xs font-bold text-darkcyan/60 uppercase tracking-widest block mb-2">Bonus Vacation Days / Year</label>
                  <div className="flex items-center space-x-4">
                    <input 
                      type="number" 
                      className="flex-1 px-4 py-3 bg-platinum/20 border border-lightblue/50 rounded-xl text-darkcyan font-bold"
                      value={org.anniversaryRule?.bonusDaysPerYear}
                      onChange={(e) => updateOrgSettings({ anniversaryRule: { ...org.anniversaryRule!, bonusDaysPerYear: parseInt(e.target.value) || 0 } })}
                    />
                    <span className="text-sm font-bold text-slate-500">Days</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-mint p-4 rounded-xl border border-lightblue/30 shadow-sm flex items-center space-x-4">
                <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                </div>
                <div><p className="text-xs font-bold text-darkcyan/50 uppercase tracking-widest">Pending</p><p className="text-xl font-bold text-darkcyan">{stats.pending}</p></div>
              </div>
            </div>
            <div id="request-feed" className="bg-white rounded-2xl border border-lightblue/20 shadow-sm overflow-hidden mt-8 transition-all relative z-auto">
              <div className="p-4 bg-mint/30 border-b border-platinum flex justify-between items-center">
                <h3 className="font-bold text-darkcyan uppercase text-xs tracking-widest">Request Feed</h3>
                <div className="flex space-x-1">
                  {['ALL', PTOStatus.PENDING, PTOStatus.APPROVED, PTOStatus.DENIED].map((s) => (
                    <button key={s} onClick={() => setFilter(s as any)} className={`px-3 py-1 text-[10px] font-bold rounded uppercase transition-all ${filter === s ? 'bg-darkcyan text-platinum shadow-sm' : 'text-slate-400 hover:bg-mint/50'}`}>{s}</button>
                  ))}
                </div>
              </div>
              <div className="divide-y divide-platinum">
                {filteredRequests.map((request) => (
                  <div key={request.id} className="p-6 hover:bg-mint/5 transition-colors group">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                      <div className="flex items-start space-x-4 flex-1">
                        <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-darkcyan text-platinum font-bold shrink-0">{request.userName.charAt(0)}</div>
                        <div className="flex-1">
                          <h3 className="font-bold text-darkcyan">{request.userName}</h3>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${UI_COLORS[request.type]}`}>{request.type}</span>
                            <span className="text-sm font-bold text-slate-700">{request.startDate} to {request.endDate}</span>
                            <span className="text-xs text-slate-400">({request.daysRequested}d)</span>
                          </div>
                          <div className="mt-3 p-3 bg-platinum/30 rounded-lg italic text-sm text-slate-600">"{request.reason}"</div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end space-y-3">
                        {request.status === PTOStatus.PENDING ? (
                          <div className="flex items-center space-x-2">
                            <button onClick={() => handleStatusUpdate(request.id, PTOStatus.DENIED)} className="px-4 py-2 border border-rose-200 text-rose-600 text-sm font-bold rounded-lg hover:bg-rose-50">Deny</button>
                            <button onClick={() => handleStatusUpdate(request.id, PTOStatus.APPROVED)} className="px-4 py-2 bg-darkcyan text-platinum text-sm font-bold rounded-lg hover:bg-darkcyan/90">Approve</button>
                          </div>
                        ) : (
                          <div className={`px-3 py-1 rounded-full text-xs font-bold border ${request.status === PTOStatus.APPROVED ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>{request.status}</div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {showHelp && (
        <div className="fixed inset-0 z-[105] pointer-events-auto" onClick={toggleHelp}>
          <div className="absolute inset-0 pointer-events-none">
            {hoveredStep === null && (
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center animate-in zoom-in-95 duration-500">
                <div className="bg-[#0A2E33] px-8 py-4 rounded-3xl shadow-2xl border border-darkcyan backdrop-blur-md">
                   <p className="text-lightblue font-black text-xl tracking-[0.2em] uppercase text-center">Hover over a number</p>
                   <p className="text-platinum/60 text-xs font-bold uppercase mt-2 tracking-widest text-center">For step-by-step guidance</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
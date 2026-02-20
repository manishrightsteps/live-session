import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getMySessions, getUpcomingSessions } from '../services/sessions';
import Navbar from '../components/Navbar';
import SessionCard from '../components/SessionCard';

const TABS = ['All', 'Upcoming', 'Confirmed', 'In Progress', 'Completed'];
const TAB_STATUS_MAP = {
  'All': null,
  'Upcoming': null, // uses separate endpoint
  'Confirmed': 'CONFIRMED',
  'In Progress': 'IN_PROGRESS',
  'Completed': 'COMPLETED',
};

export default function Dashboard() {
  const { user, parentProfile, role } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('All');

  const displayName = parentProfile
    ? `${parentProfile.firstName} ${parentProfile.surname}`
    : user?.email || '';

  const fetchSessions = async (tab) => {
    setLoading(true);
    setError('');
    try {
      let res;
      if (tab === 'Upcoming') {
        res = await getUpcomingSessions();
        const data = res.data.data;
        setSessions(Array.isArray(data) ? data : data.sessions || []);
      } else {
        const params = {};
        if (TAB_STATUS_MAP[tab]) params.status = TAB_STATUS_MAP[tab];
        params.limit = 50;
        res = await getMySessions(params);
        setSessions(res.data.data.sessions || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load sessions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions(activeTab);
  }, [activeTab]);

  const joinableSessions = sessions.filter((s) =>
    ['CONFIRMED', 'IN_PROGRESS'].includes(s.status)
  );

  return (
    <div className="min-h-screen bg-[#f4f7fb] flex flex-col">
      <Navbar />

      <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-8">
        {/* Welcome banner */}
        <div className="bg-gradient-to-r from-[#0054B8] to-[#2272d4] rounded-2xl p-6 mb-8 text-white relative overflow-hidden shadow-lg">
          <div className="absolute inset-0 opacity-10">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="absolute rounded-full border border-white/30"
                style={{
                  width: `${200 + i * 100}px`, height: `${200 + i * 100}px`,
                  top: '-60px', right: `${-60 + i * -40}px`,
                }}/>
            ))}
          </div>
          <div className="relative">
            <p className="text-blue-200 text-sm font-medium mb-1">Welcome back 👋</p>
            <h1 className="text-2xl font-extrabold mb-1">{displayName || 'User'}</h1>
            <div className="flex items-center gap-2 flex-wrap mt-2">
              <span className="text-xs bg-white/20 px-2.5 py-1 rounded-full font-semibold">{role}</span>
              {joinableSessions.length > 0 && (
                <span className="text-xs bg-green-400/30 border border-green-300/30 px-2.5 py-1 rounded-full font-medium">
                  {joinableSessions.length} session{joinableSessions.length !== 1 ? 's' : ''} ready to join
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 mb-6 bg-white border border-[#e2e8f0] rounded-xl p-1 overflow-x-auto shadow-sm">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                activeTab === tab
                  ? 'bg-[#0054B8] text-white shadow-sm font-semibold'
                  : 'text-[#64748b] hover:text-[#0f172a] hover:bg-[#f4f7fb]'
              }`}
            >
              {tab}
            </button>
          ))}
          <button
            onClick={() => fetchSessions(activeTab)}
            className="ml-auto p-2 text-[#64748b] hover:text-[#0054B8] rounded-lg hover:bg-[#f4f7fb] transition-all shrink-0"
            title="Refresh"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
            </svg>
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <svg className="animate-spin w-8 h-8 text-[#0054B8] mx-auto mb-3" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
              <p className="text-[#64748b] text-sm">Loading sessions…</p>
            </div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center max-w-sm">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"/>
                </svg>
              </div>
              <p className="text-[#0f172a] font-semibold mb-1">Failed to load</p>
              <p className="text-[#64748b] text-sm">{error}</p>
            </div>
          </div>
        ) : sessions.length === 0 ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center max-w-sm">
              <div className="w-16 h-16 rounded-2xl bg-[#e6f0ff] flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-[#0054B8]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5"/>
                </svg>
              </div>
              <p className="text-[#0f172a] font-semibold mb-1">No sessions found</p>
              <p className="text-[#64748b] text-sm">Try a different tab or check back later.</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {sessions.map((session) => (
              <SessionCard key={session.id} session={session} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

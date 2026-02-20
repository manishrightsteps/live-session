import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getSessionWithLink } from '../services/sessions';
import Navbar from '../components/Navbar';
import TutorRoom from '../components/TutorRoom';
import ParentRoom from '../components/ParentRoom';

export default function SessionRoom() {
  const { sessionId } = useParams();
  const { role } = useAuth();
  const navigate = useNavigate();
  const [sessionInfo, setSessionInfo] = useState(null);
  const [loadingSession, setLoadingSession] = useState(true);
  const [sessionError, setSessionError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getSessionWithLink(sessionId);
        setSessionInfo(res.data.data);
      } catch (err) {
        setSessionError(err.response?.data?.message || 'Session not found');
      } finally {
        setLoadingSession(false);
      }
    };
    load();
  }, [sessionId]);

  if (loadingSession) {
    return (
      <div className="min-h-screen flex flex-col bg-[#f4f7fb]">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <svg className="animate-spin w-8 h-8 text-[#0054B8] mx-auto mb-3" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            <p className="text-[#64748b] text-sm">Loading session…</p>
          </div>
        </div>
      </div>
    );
  }

  if (sessionError) {
    return (
      <div className="min-h-screen flex flex-col bg-[#f4f7fb]">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center max-w-sm">
            <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <svg className="w-7 h-7 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"/>
              </svg>
            </div>
            <h2 className="text-lg font-bold text-[#0f172a] mb-2">Session Error</h2>
            <p className="text-[#64748b] text-sm mb-5">{sessionError}</p>
            <button
              onClick={() => navigate('/')}
              className="px-5 py-2.5 bg-[#0054B8] text-white rounded-xl text-sm font-semibold hover:bg-[#003d87] transition-colors"
            >
              ← Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Determine if link available
  const linkInfo = sessionInfo?.linkVisible === false
    ? { available: false, availableAt: sessionInfo?.linkAvailableAt }
    : { available: true };

  if (!linkInfo.available) {
    const availableAt = linkInfo.availableAt
      ? new Date(linkInfo.availableAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
      : 'soon';

    return (
      <div className="min-h-screen flex flex-col bg-[#f4f7fb]">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center max-w-sm">
            <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            </div>
            <h2 className="text-lg font-bold text-[#0f172a] mb-2">Session Not Available Yet</h2>
            <p className="text-[#64748b] text-sm mb-2">
              The meeting link will be available at <strong>{availableAt}</strong>
            </p>
            <p className="text-xs text-[#94a3b8] mb-5">Links become available 30 minutes before the session starts.</p>
            <button
              onClick={() => navigate('/')}
              className="px-5 py-2.5 bg-[#0054B8] text-white rounded-xl text-sm font-semibold hover:bg-[#003d87] transition-colors"
            >
              ← Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-[#0f172a]">
      {/* Compact header */}
      <div className="bg-[#0f172a] border-b border-white/10 px-4 h-14 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="text-white/50 hover:text-white transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18"/>
            </svg>
          </button>
          <div>
            <p className="text-white text-sm font-semibold">{sessionInfo?.child?.name || 'Session'}</p>
            <p className="text-white/40 text-xs">{sessionId.slice(0, 20)}…</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {sessionInfo?.status === 'IN_PROGRESS' && (
            <span className="flex items-center gap-1.5 bg-red-500/20 border border-red-500/40 text-red-400 text-xs font-semibold px-3 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse"/>
              LIVE
            </span>
          )}
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
            role === 'TUTOR' ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
          }`}>
            {role}
          </span>
        </div>
      </div>

      {/* Room */}
      {role === 'TUTOR' ? (
        <TutorRoom sessionId={sessionId} sessionInfo={sessionInfo} />
      ) : (
        <ParentRoom sessionId={sessionId} sessionInfo={sessionInfo} />
      )}
    </div>
  );
}

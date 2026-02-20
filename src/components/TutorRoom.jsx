import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { startRoom, getJoinToken, endRoom } from '../services/sessions';
import { useVideoProvider } from '../hooks/useVideoProvider';
import VideoPlayer from './VideoPlayer';
import Controls from './Controls';

export default function TutorRoom({ sessionId, sessionInfo }) {
  const navigate = useNavigate();
  const [starting, setStarting] = useState(false);
  const [ending, setEnding] = useState(false);
  const [startError, setStartError] = useState('');
  const [sessionEnded, setSessionEnded] = useState(false);

  // Use provider-agnostic hook based on session's liveProvider
  const provider = sessionInfo?.liveProvider || 'AGORA';
  const { join, leave, localVideoTrack, localAudioTrack, remoteUsers, isConnected, error: providerError } = useVideoProvider(provider);

  const handleStartSession = async () => {
    setStarting(true);
    setStartError('');
    try {
      // Try to start the room (may fail if already started - that's OK)
      try {
        await startRoom(sessionId);
      } catch (startErr) {
        // If already started, continue to join
        if (!startErr.response?.data?.message?.includes('already started')) {
          throw startErr;
        }
      }

      // Get token and join
      const tokenRes = await getJoinToken(sessionId);
      const data = tokenRes.data.data;
      // Handle both Agora (metadata.appId) and Stream (metadata.apiKey)
      const appId = data.metadata?.appId || data.metadata?.apiKey;
      // For Agora, use numeric UID; for Stream, use string UID
      const uid = data.metadata?.numericUid || data.uid;

      console.log('=== Agora Join Debug ===');
      console.log('appId:', appId);
      console.log('channelName:', data.channelName);
      console.log('token:', data.token?.substring(0, 50) + '...');
      console.log('uid:', uid, typeof uid);
      console.log('Full response:', data);

      await join({ appId, channelName: data.channelName, token: data.token, uid });
    } catch (err) {
      setStartError(err.response?.data?.message || err.message || 'Failed to start session');
    } finally {
      setStarting(false);
    }
  };

  const handleEndSession = async () => {
    setEnding(true);
    try {
      await endRoom(sessionId);
      await leave();
      setSessionEnded(true);
    } catch (err) {
      console.error('End session error:', err);
      await leave();
      setSessionEnded(true);
    } finally {
      setEnding(false);
    }
  };

  // --- Session ended screen ---
  if (sessionEnded) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#f4f7fb]">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/>
            </svg>
          </div>
          <h2 className="text-xl font-bold text-[#0f172a] mb-2">Session Complete!</h2>
          <p className="text-[#64748b] text-sm mb-5">The session has been ended successfully.</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2.5 bg-[#0054B8] text-white rounded-xl text-sm font-semibold hover:bg-[#003d87] transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // --- Pre-session lobby ---
  if (!isConnected) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#f4f7fb]">
        <div className="bg-white rounded-2xl border border-[#e2e8f0] shadow-lg p-8 max-w-md w-full mx-4">
          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-[#0054B8] flex items-center justify-center shadow">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M15 10l4.553-2.277A1 1 0 0 1 21 8.645v6.71a1 1 0 0 1-1.447.894L15 14M3 8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8z"/>
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0f172a]">Ready to start?</h2>
              <span className="text-xs font-semibold bg-green-50 text-green-700 px-2 py-0.5 rounded-full">TUTOR</span>
            </div>
          </div>

          {/* Session details */}
          {sessionInfo && (
            <div className="bg-[#f4f7fb] rounded-xl p-4 mb-5 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-[#64748b]">Child</span>
                <span className="font-semibold">{sessionInfo.child?.name || '—'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#64748b]">Duration</span>
                <span className="font-semibold">{sessionInfo.duration} min</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#64748b]">Type</span>
                <span className="font-semibold">{sessionInfo.isTrial ? 'Trial' : 'Standard'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#64748b]">Session ID</span>
                <span className="font-mono text-[11px] text-[#0054B8] truncate max-w-[140px]">{sessionId}</span>
              </div>
            </div>
          )}

          {/* Error */}
          {startError && (
            <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
              {startError}
            </div>
          )}

          {/* Start button */}
          <button
            onClick={handleStartSession}
            disabled={starting}
            className="w-full py-3.5 bg-[#0054B8] hover:bg-[#003d87] disabled:bg-[#94a3b8] text-white rounded-xl font-semibold transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
          >
            {starting ? (
              <>
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                Starting session…
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                Start Session
              </>
            )}
          </button>

          <button
            onClick={() => navigate('/')}
            className="mt-3 w-full text-sm text-[#64748b] hover:text-[#0f172a] transition-colors py-2"
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // --- Live session ---
  const mainUser = remoteUsers[0];

  return (
    <div className="flex-1 flex flex-col bg-[#0f172a] relative" style={{ minHeight: 0 }}>
      {/* Participant count badge */}
      <div className="absolute top-4 left-4 z-20">
        <span className="flex items-center gap-1.5 bg-black/40 backdrop-blur-sm text-white text-xs font-medium px-3 py-1.5 rounded-full border border-white/10">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          {remoteUsers.length} participant{remoteUsers.length !== 1 ? 's' : ''} in session
        </span>
      </div>

      {/* Video grid */}
      <div className="flex-1 p-4 grid gap-3 overflow-hidden" style={{
        gridTemplateColumns: remoteUsers.length > 1 ? 'repeat(2, 1fr)' : '1fr',
      }}>
        {remoteUsers.length === 0 ? (
          <div className="flex items-center justify-center text-white/40 text-sm">
            Waiting for parent to join…
          </div>
        ) : (
          remoteUsers.map((u) => (
            <div key={u.uid} className="rounded-2xl overflow-hidden bg-[#1e293b]">
              <VideoPlayer track={u.videoTrack} label="Parent / Participant" />
            </div>
          ))
        )}
      </div>

      {/* Tutor self PiP */}
      <div className="absolute top-16 right-4 w-44 h-32 rounded-xl overflow-hidden shadow-2xl border-2 border-[#0054B8]/50 z-10">
        <VideoPlayer track={localVideoTrack} label="You (Tutor)" isSelf />
      </div>

      {/* Provider error */}
      {providerError && (
        <div className="mx-4 mb-2 px-4 py-2 bg-red-500/20 border border-red-500/40 rounded-xl text-red-300 text-sm">
          {providerError}
        </div>
      )}

      {/* Controls */}
      <div className="bg-[#1e293b]/80 backdrop-blur-sm border-t border-white/10 px-4 py-4 relative z-20">
        <Controls
          audioTrack={localAudioTrack}
          videoTrack={localVideoTrack}
          onEndSession={handleEndSession}
          isTutor
        />
        {ending && (
          <p className="text-center text-white/50 text-xs mt-2">Ending session…</p>
        )}
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getJoinToken, getRoomStatus } from '../services/sessions';
import { useVideoProvider } from '../hooks/useVideoProvider';
import VideoPlayer from './VideoPlayer';
import Controls from './Controls';

export default function ParentRoom({ sessionId, sessionInfo }) {
  const navigate = useNavigate();
  const [waitingForTutor, setWaitingForTutor] = useState(true);
  const [pollCount, setPollCount] = useState(0);
  const [joining, setJoining] = useState(false);
  const [ended, setEnded] = useState(false);

  // Use provider-agnostic hook based on session's liveProvider
  const provider = sessionInfo?.liveProvider || 'AGORA';
  const { join, leave, localVideoTrack, localAudioTrack, remoteUsers, isConnected, error: providerError } = useVideoProvider(provider);

  // Poll for tutor starting the session
  useEffect(() => {
    if (!waitingForTutor || isConnected) return;

    const checkStatus = async () => {
      try {
        const res = await getRoomStatus(sessionId);
        if (res.data.data.isActive) {
          setWaitingForTutor(false);
        } else {
          setPollCount((c) => c + 1);
        }
      } catch {
        // silently ignore poll errors
      }
    };

    checkStatus();
    const interval = setInterval(checkStatus, 3000);
    return () => clearInterval(interval);
  }, [sessionId, waitingForTutor, isConnected]);

  // Join once tutor has started
  useEffect(() => {
    if (waitingForTutor || isConnected || joining) return;

    const doJoin = async () => {
      setJoining(true);
      try {
        const res = await getJoinToken(sessionId);
        const data = res.data.data;
        // Handle both Agora (metadata.appId) and Stream (metadata.apiKey)
        const appId = data.metadata?.appId || data.metadata?.apiKey;
        // For Agora, use numeric UID; for Stream, use string UID
        const uid = data.metadata?.numericUid || data.uid;
        await join({ appId, channelName: data.channelName, token: data.token, uid });
      } catch (err) {
        console.error('Parent join error:', err);
      } finally {
        setJoining(false);
      }
    };

    doJoin();
  }, [waitingForTutor, isConnected, joining, sessionId, join]);

  // Listen for tutor leaving (no remote users left)
  useEffect(() => {
    if (isConnected && remoteUsers.length === 0 && !waitingForTutor) {
      // Small delay — allow for reconnect
      const t = setTimeout(() => {
        if (remoteUsers.length === 0) setEnded(true);
      }, 8000);
      return () => clearTimeout(t);
    }
  }, [isConnected, remoteUsers, waitingForTutor]);

  const handleLeave = async () => {
    await leave();
    navigate('/');
  };

  // --- Session ended screen ---
  if (ended) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#f4f7fb]">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/>
            </svg>
          </div>
          <h2 className="text-xl font-bold text-[#0f172a] mb-2">Session Ended</h2>
          <p className="text-[#64748b] text-sm mb-5">The tutor has ended the session. Thank you!</p>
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

  // --- Waiting room ---
  if (waitingForTutor || joining || !isConnected) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#f4f7fb]">
        <div className="text-center max-w-sm">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-[#0054B8]/20 animate-ping" />
            <div className="absolute inset-2 rounded-full border-4 border-[#0054B8]/40 animate-pulse" />
            <div className="absolute inset-4 rounded-full bg-[#0054B8] flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M15 10l4.553-2.277A1 1 0 0 1 21 8.645v6.71a1 1 0 0 1-1.447.894L15 14M3 8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8z"/>
              </svg>
            </div>
          </div>
          <h2 className="text-xl font-bold text-[#0f172a] mb-2">
            {joining ? 'Joining session…' : 'Waiting for tutor'}
          </h2>
          <p className="text-[#64748b] text-sm mb-1">
            {joining
              ? 'Setting up your camera and microphone…'
              : 'You will automatically join when the tutor starts the session.'}
          </p>
          {!joining && (
            <p className="text-[11px] text-[#94a3b8] mb-6">
              Checked {pollCount} time{pollCount !== 1 ? 's' : ''}…
            </p>
          )}
          {sessionInfo && (
            <div className="bg-white rounded-xl border border-[#e2e8f0] p-4 text-left mb-4">
              <p className="text-xs text-[#64748b] mb-2 font-medium">Session Info</p>
              {sessionInfo.child && (
                <p className="text-sm"><span className="text-[#64748b]">Child:</span> <strong>{sessionInfo.child.name}</strong></p>
              )}
              {sessionInfo.tutor && (
                <p className="text-sm mt-1"><span className="text-[#64748b]">Tutor:</span> <strong>{sessionInfo.tutor.firstName} {sessionInfo.tutor.lastName}</strong></p>
              )}
            </div>
          )}
          <button
            onClick={handleLeave}
            className="text-sm text-[#64748b] hover:text-[#ef4444] transition-colors"
          >
            Cancel &amp; go back
          </button>
        </div>
      </div>
    );
  }

  // --- Live session ---
  const tutorUser = remoteUsers[0];

  return (
    <div className="flex-1 flex flex-col bg-[#0f172a] h-full">
      {/* Video grid */}
      <div className="flex-1 p-4 grid gap-3" style={{
        gridTemplateColumns: remoteUsers.length > 1 ? 'repeat(2, 1fr)' : '1fr',
        gridTemplateRows: '1fr',
      }}>
        {/* Tutor (remote) — large */}
        <div className="relative rounded-2xl overflow-hidden bg-[#1e293b]"
          style={{ gridColumn: '1', gridRow: '1' }}>
          {tutorUser && (
            <VideoPlayer track={tutorUser.videoTrack} label="Tutor" />
          )}
        </div>

        {/* Additional remote users */}
        {remoteUsers.slice(1).map((u) => (
          <div key={u.uid} className="rounded-2xl overflow-hidden bg-[#1e293b]">
            <VideoPlayer track={u.videoTrack} label="Participant" />
          </div>
        ))}
      </div>

      {/* Self PiP */}
      <div className="absolute top-20 right-4 w-40 h-28 rounded-xl overflow-hidden shadow-2xl border-2 border-white/20 z-10">
        <VideoPlayer track={localVideoTrack} label="You (Parent)" isSelf />
      </div>

      {/* Error */}
      {providerError && (
        <div className="mx-4 mb-2 px-4 py-2 bg-red-500/20 border border-red-500/40 rounded-xl text-red-300 text-sm">
          {providerError}
        </div>
      )}

      {/* Controls bar */}
      <div className="bg-[#1e293b]/80 backdrop-blur-sm border-t border-white/10 px-4 py-4">
        <Controls
          audioTrack={localAudioTrack}
          videoTrack={localVideoTrack}
          onEndSession={handleLeave}
          isTutor={false}
        />
      </div>
    </div>
  );
}

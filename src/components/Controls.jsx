import { useState } from 'react';

export default function Controls({ audioTrack, videoTrack, onEndSession, isTutor = false }) {
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);

  const handleMic = () => {
    const next = !micOn;
    audioTrack?.setEnabled(next);
    setMicOn(next);
  };

  const handleCam = () => {
    const next = !camOn;
    videoTrack?.setEnabled(next);
    setCamOn(next);
  };

  return (
    <div className="flex items-center justify-center gap-3">
      {/* Mic */}
      <button
        onClick={handleMic}
        className={`w-12 h-12 rounded-full flex items-center justify-center transition-all shadow-md hover:scale-105 active:scale-95 ${
          micOn ? 'bg-white text-[#0054B8] border border-[#e2e8f0]' : 'bg-red-500 text-white'
        }`}
        title={micOn ? 'Mute microphone' : 'Unmute microphone'}
      >
        {micOn ? (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8"/>
          </svg>
        ) : (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <line x1="1" y1="1" x2="23" y2="23" strokeWidth={2} strokeLinecap="round"/>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"/>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23M12 19v4M8 23h8"/>
          </svg>
        )}
      </button>

      {/* Camera */}
      <button
        onClick={handleCam}
        className={`w-12 h-12 rounded-full flex items-center justify-center transition-all shadow-md hover:scale-105 active:scale-95 ${
          camOn ? 'bg-white text-[#0054B8] border border-[#e2e8f0]' : 'bg-red-500 text-white'
        }`}
        title={camOn ? 'Turn off camera' : 'Turn on camera'}
      >
        {camOn ? (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M15 10l4.553-2.277A1 1 0 0 1 21 8.645v6.71a1 1 0 0 1-1.447.894L15 14M3 8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8z"/>
          </svg>
        ) : (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M16 16v1a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2m5.66 0H14a2 2 0 0 1 2 2v3.34l1 1L23 7v10M1 1l22 22"/>
          </svg>
        )}
      </button>

      {/* End Session — tutor only */}
      {isTutor && onEndSession && (
        <button
          onClick={onEndSession}
          className="px-5 h-12 rounded-full bg-red-500 hover:bg-red-600 text-white text-sm font-semibold flex items-center gap-2 transition-all shadow-md hover:scale-105 active:scale-95"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M16 8l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M5 3a2 2 0 00-2 2v1c0 8.284 6.716 15 15 15h1a2 2 0 002-2v-3.28a1 1 0 00-.684-.948l-4.493-1.498a1 1 0 00-1.21.502l-1.13 2.257a11.042 11.042 0 01-5.516-5.517l2.257-1.128a1 1 0 00.502-1.21L9.228 3.683A1 1 0 008.279 3H5z"/>
          </svg>
          End Session
        </button>
      )}

      {/* Leave — parent */}
      {!isTutor && onEndSession && (
        <button
          onClick={onEndSession}
          className="px-5 h-12 rounded-full bg-[#64748b] hover:bg-[#475569] text-white text-sm font-semibold flex items-center gap-2 transition-all shadow-md hover:scale-105 active:scale-95"
        >
          Leave
        </button>
      )}
    </div>
  );
}

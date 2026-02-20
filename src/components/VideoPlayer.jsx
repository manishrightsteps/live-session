import { useEffect, useRef } from 'react';

export default function VideoPlayer({ track, label, isSelf = false }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (track && containerRef.current) {
      track.play(containerRef.current);
    }
    return () => {
      track?.stop();
    };
  }, [track]);

  return (
    <div className="relative w-full h-full rounded-xl overflow-hidden bg-[#0f172a]">
      <div ref={containerRef} className="w-full h-full" />
      {!track && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-[#0054B8]/20 border-2 border-[#0054B8]/40 flex items-center justify-center mx-auto mb-2">
              <svg className="w-8 h-8 text-[#0054B8]/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
              </svg>
            </div>
            <p className="text-white/40 text-xs">Camera off</p>
          </div>
        </div>
      )}
      {label && (
        <div className="absolute bottom-2 left-2">
          <span className={`text-xs font-medium px-2 py-0.5 rounded-md ${
            isSelf
              ? 'bg-[#0054B8] text-white'
              : 'bg-black/50 text-white backdrop-blur-sm'
          }`}>
            {label}
          </span>
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function TokenEntry() {
  const { saveToken, loading, error } = useAuth();
  const [input, setInput] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    // Token will call /auth/me via useEffect in AuthContext
    // We just save it and let AuthContext redirect on success
    saveToken(input.trim());
  };

  // Watch for user being set (auth success) and redirect
  const { user } = useAuth();
  if (user) {
    navigate('/');
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-[#e6f0ff] to-[#f4f7fb] px-4">
      <div className="w-full max-w-md">
        {/* Logo card */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#0054B8] shadow-xl mb-4">
            <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
                stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h1 className="text-2xl font-extrabold text-[#0f172a]">Rightsteps</h1>
          <p className="text-[#64748b] text-sm mt-1">Live Session Playground</p>
        </div>

        {/* Form card */}
        <div className="bg-white rounded-2xl border border-[#e2e8f0] shadow-xl p-8">
          <h2 className="text-lg font-bold text-[#0f172a] mb-1">Enter your token</h2>
          <p className="text-sm text-[#64748b] mb-6">
            Paste a Bearer token for either a <strong>Parent</strong> or <strong>Tutor</strong> account to test the live session flow.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-[#64748b] uppercase tracking-wide block mb-2">
                Bearer Token
              </label>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9…"
                rows={4}
                className="w-full rounded-xl border border-[#e2e8f0] px-4 py-3 text-sm font-mono text-[#0f172a] placeholder:text-[#cbd5e1] focus:outline-none focus:ring-2 focus:ring-[#0054B8]/30 focus:border-[#0054B8] resize-none transition-all"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2.5 px-4 py-3 bg-red-50 border border-red-200 rounded-xl">
                <svg className="w-4 h-4 text-red-500 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"/>
                </svg>
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="w-full py-3.5 bg-[#0054B8] hover:bg-[#003d87] disabled:bg-[#94a3b8] text-white rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 shadow-sm hover:shadow-md"
            >
              {loading ? (
                <>
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Verifying…
                </>
              ) : (
                'Connect →'
              )}
            </button>
          </form>

          {/* How it works */}
          <div className="mt-6 pt-6 border-t border-[#f1f5f9]">
            <p className="text-xs font-semibold text-[#64748b] mb-3">HOW TO TEST</p>
            <div className="space-y-2">
              {[
                ['1', 'Open two browser windows'],
                ['2', 'Enter a Tutor token in one, Parent token in the other'],
                ['3', 'Tutor clicks Start Session → Parent auto-joins'],
              ].map(([n, text]) => (
                <div key={n} className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#e6f0ff] text-[#0054B8] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {n}
                  </span>
                  <p className="text-xs text-[#64748b]">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

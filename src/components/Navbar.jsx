import { useAuth } from '../context/AuthContext';

const ROLE_COLORS = {
  PARENT: 'bg-blue-100 text-blue-700',
  TUTOR:  'bg-green-100 text-green-700',
  ADMIN:  'bg-purple-100 text-purple-700',
};

export default function Navbar() {
  const { user, parentProfile, role, logout } = useAuth();

  const displayName = parentProfile
    ? `${parentProfile.firstName} ${parentProfile.surname}`
    : user?.email || '';

  const initials = displayName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-[#e2e8f0] shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#0054B8] flex items-center justify-center shadow-md">
            <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white"
                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
            </svg>
          </div>
          <div>
            <p className="text-sm font-bold text-[#0054B8] leading-none">Rightsteps</p>
            <p className="text-[11px] text-[#64748b] leading-none mt-0.5">Live Session Playground</p>
          </div>
        </div>

        {/* Right side */}
        {user && (
          <div className="flex items-center gap-3">
            {/* Role badge */}
            {role && (
              <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${ROLE_COLORS[role] || 'bg-gray-100 text-gray-600'}`}>
                {role}
              </span>
            )}
            {/* Avatar */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#0054B8] text-white text-xs font-bold flex items-center justify-center shadow">
                {initials || '?'}
              </div>
              <span className="text-sm font-medium text-[#0f172a] hidden sm:block">{displayName}</span>
            </div>
            {/* Logout */}
            <button
              onClick={logout}
              className="text-xs text-[#64748b] hover:text-[#ef4444] transition-colors px-2 py-1 rounded-lg hover:bg-red-50"
            >
              Sign out
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}

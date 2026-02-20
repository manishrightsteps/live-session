import { useNavigate } from 'react-router-dom';

const STATUS_STYLES = {
  PENDING:     { dot: 'bg-yellow-400', label: 'Pending',     badge: 'bg-yellow-50 text-yellow-700' },
  CONFIRMED:   { dot: 'bg-blue-500',   label: 'Confirmed',   badge: 'bg-blue-50 text-blue-700' },
  IN_PROGRESS: { dot: 'bg-green-500 animate-pulse', label: 'Live', badge: 'bg-green-50 text-green-700' },
  COMPLETED:   { dot: 'bg-gray-400',   label: 'Completed',   badge: 'bg-gray-100 text-gray-600' },
  CANCELLED:   { dot: 'bg-red-400',    label: 'Cancelled',   badge: 'bg-red-50 text-red-600' },
};

function formatTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function SessionCard({ session }) {
  const navigate = useNavigate();
  const style = STATUS_STYLES[session.status] || STATUS_STYLES.PENDING;
  const canJoin = ['CONFIRMED', 'IN_PROGRESS'].includes(session.status);

  const childName = session.child?.name || '—';

  // Determine if viewing as parent (sees tutor) or tutor (sees parent)
  const hasTutor = session.tutor?.firstName;
  const hasParent = session.parent?.firstName;

  const otherPartyLabel = hasTutor ? 'Tutor' : hasParent ? 'Parent' : 'Parent';
  const otherPartyName = hasTutor
    ? `${session.tutor.firstName} ${session.tutor.lastName}`.trim()
    : hasParent
    ? `${session.parent.firstName} ${session.parent.lastName}`.trim()
    : '—';

  return (
    <div className="bg-white rounded-2xl border border-[#e2e8f0] shadow-sm hover:shadow-md transition-all p-5 flex flex-col gap-3 group">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-[#64748b] font-medium mb-1">Session ID</p>
          <p className="text-[11px] font-mono text-[#0054B8] bg-[#e6f0ff] px-2 py-0.5 rounded-md truncate max-w-[200px]">
            {session.id}
          </p>
        </div>
        <span className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${style.badge}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
          {style.label}
        </span>
      </div>

      {/* Details */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-[11px] text-[#64748b] font-medium">Child</p>
          <p className="text-sm font-semibold text-[#0f172a] mt-0.5">{childName}</p>
        </div>
        <div>
          <p className="text-[11px] text-[#64748b] font-medium">{otherPartyLabel}</p>
          <p className="text-sm font-semibold text-[#0f172a] mt-0.5">{otherPartyName}</p>
        </div>
        <div>
          <p className="text-[11px] text-[#64748b] font-medium">Start Time</p>
          <p className="text-sm font-medium text-[#0f172a] mt-0.5">{formatTime(session.startTime)}</p>
        </div>
        <div>
          <p className="text-[11px] text-[#64748b] font-medium">Duration</p>
          <p className="text-sm font-medium text-[#0f172a] mt-0.5">{session.duration} min</p>
        </div>
      </div>

      {/* Trial badge */}
      {session.isTrial && (
        <span className="self-start text-[11px] font-semibold bg-purple-50 text-purple-700 px-2.5 py-0.5 rounded-full">
          Trial Session
        </span>
      )}

      {/* CTA */}
      <button
        disabled={!canJoin}
        onClick={() => navigate(`/session/${session.id}`)}
        className={`mt-1 w-full py-2.5 rounded-xl text-sm font-semibold transition-all ${
          canJoin
            ? 'bg-[#0054B8] text-white hover:bg-[#003d87] shadow-sm hover:shadow-md active:scale-[.99]'
            : 'bg-[#f1f5f9] text-[#94a3b8] cursor-not-allowed'
        }`}
      >
        {canJoin ? 'Join Session →' : 'Not Available'}
      </button>
    </div>
  );
}

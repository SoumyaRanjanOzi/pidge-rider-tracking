export default function RiderList({ riders, selectedRider, onSelectRider, loading, error }) {
  if (loading) {
    return (
      <div style={styles.center}>
        <div style={styles.spinner} />
        <p style={styles.hint}>Fetching riders...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div style={styles.center}>
        <div style={{ fontSize: 32 }}>⚠️</div>
        <p style={{ color: '#f87171', marginTop: 8, fontSize: 13, textAlign: 'center', padding: '0 16px' }}>
          {error}
        </p>
      </div>
    )
  }

  if (riders.length === 0) {
    return (
      <div style={styles.center}>
        <div style={{ fontSize: 32 }}>🏍️</div>
        <p style={styles.hint}>No riders found for this FC</p>
      </div>
    )
  }

  return (
    <div style={styles.wrapper}>
      <div style={styles.heading}>
        <span>Riders</span>
        <span style={styles.count}>{riders.length}</span>
      </div>
      <div style={styles.list}>
        {riders.map(rider => (
          <RiderCard
            key={rider.id}
            rider={rider}
            selected={selectedRider?.id === rider.id}
            onClick={() => onSelectRider(rider)}
          />
        ))}
      </div>
    </div>
  )
}

function RiderCard({ rider, selected, onClick }) {
  const initials = `${rider.first_name?.[0] ?? ''}${rider.last_name?.[0] ?? ''}`.toUpperCase()

  const statusColor = !rider.is_online ? '#64748b' : rider.on_task ? '#f59e0b' : '#10b981'
  const statusLabel = !rider.is_online ? 'Offline' : rider.on_task ? 'On Task' : 'Available'

  return (
    <div
      onClick={onClick}
      style={{
        ...styles.card,
        ...(selected ? styles.cardSelected : {}),
      }}
    >
      <div style={{ ...styles.avatar, background: avatarColor(rider.id) }}>
        {initials}
      </div>
      <div style={styles.info}>
        <div style={styles.name}>
          {rider.first_name} {rider.last_name}
          <span style={styles.rid}>#{rider.id}</span>
        </div>
        <div style={styles.mobile}>{rider.mobile}</div>
        <div style={styles.meta}>
          <span style={{ ...styles.badge, background: statusColor + '22', color: statusColor }}>
            {statusLabel}
          </span>
          {rider.current_location && (
            <span style={styles.coords}>
              {parseFloat(rider.current_location.latitude).toFixed(4)},&nbsp;
              {parseFloat(rider.current_location.longitude).toFixed(4)}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

function avatarColor(id) {
  const palette = [
    '#6366f1', '#8b5cf6', '#ec4899', '#f59e0b',
    '#10b981', '#3b82f6', '#ef4444', '#14b8a6',
  ]
  return palette[id % palette.length]
}

const styles = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    overflow: 'hidden',
  },
  heading: {
    padding: '12px 16px',
    fontSize: 13,
    fontWeight: 600,
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    borderBottom: '1px solid #2d3348',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexShrink: 0,
  },
  count: {
    background: '#6366f1',
    color: '#fff',
    borderRadius: 20,
    padding: '1px 8px',
    fontSize: 12,
    fontWeight: 700,
  },
  list: {
    flex: 1,
    overflowY: 'auto',
    padding: '8px 0',
  },
  card: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 12,
    padding: '12px 16px',
    cursor: 'pointer',
    borderBottom: '1px solid #1a1f2e',
    transition: 'background 0.15s',
  },
  cardSelected: {
    background: 'rgba(99,102,241,0.12)',
    borderLeft: '3px solid #6366f1',
    paddingLeft: 13,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 14,
    fontWeight: 700,
    color: '#fff',
    flexShrink: 0,
  },
  info: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    fontSize: 14,
    fontWeight: 600,
    color: '#e2e8f0',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  },
  rid: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: 400,
  },
  mobile: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  meta: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  badge: {
    fontSize: 11,
    fontWeight: 600,
    borderRadius: 4,
    padding: '2px 7px',
  },
  coords: {
    fontSize: 10,
    color: '#475569',
  },
  center: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  spinner: {
    width: 32,
    height: 32,
    border: '3px solid #2d3348',
    borderTop: '3px solid #6366f1',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  hint: {
    color: '#64748b',
    fontSize: 13,
    marginTop: 10,
  },
}

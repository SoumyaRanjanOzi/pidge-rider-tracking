import { useState, useEffect, useCallback, useMemo } from 'react'
import { fetchRiders, FC_IDS, FC_LOCATIONS } from '../services/api.js'
import RiderMap from './RiderMap.jsx'
import RiderList from './RiderList.jsx'

const DEFAULT_RADIUS = 100

function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371000
  const toRad = d => d * Math.PI / 180
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export default function Dashboard({ onLogout }) {
  const [selectedFc, setSelectedFc] = useState(FC_IDS[0])
  const [riders, setRiders] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [selectedRider, setSelectedRider] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)
  const [radius, setRadius] = useState(DEFAULT_RADIUS)

  const loadRiders = useCallback(async (fcId) => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchRiders(fcId)
      setRiders(data.data ?? [])
      setLastUpdated(new Date())
    } catch (err) {
      setError(err.message)
      setRiders([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadRiders(selectedFc)
    const interval = setInterval(() => loadRiders(selectedFc), 30_000)
    return () => clearInterval(interval)
  }, [selectedFc, loadRiders])

  function handleFcChange(fcId) {
    setSelectedFc(fcId)
    setSelectedRider(null)
  }

  const fcLocation = FC_LOCATIONS[selectedFc]

  // Riders whose current_location falls within the radius of the FC warehouse
  const inRadius = useMemo(() => {
    if (!fcLocation) return []
    return riders.filter(r => {
      const lat = parseFloat(r.current_location?.latitude)
      const lng = parseFloat(r.current_location?.longitude)
      if (isNaN(lat) || isNaN(lng)) return false
      return haversine(fcLocation.lat, fcLocation.lng, lat, lng) <= radius
    })
  }, [riders, fcLocation, radius])

  const onlineCount  = riders.filter(r => r.is_online).length
  const onTaskCount  = riders.filter(r => r.is_online && r.on_task).length

  const inRadiusAvailable = inRadius.filter(r => r.is_online && !r.on_task).length
  const inRadiusOnTask    = inRadius.filter(r => r.is_online && r.on_task).length

  const radiusLabel = radius >= 1000
    ? `${(radius / 1000).toFixed(1)} km`
    : `${radius} m`

  return (
    <div style={styles.shell}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerLeft}>
          <div style={styles.logoMini}>P</div>
          <span style={styles.appName}>Pidge Rider Tracking</span>
        </div>

        <div style={styles.headerCenter}>
          <div style={styles.stats}>
            <Stat label="Total"   value={riders.length} color="#6366f1" />
            <Stat label="Online"  value={onlineCount}   color="#10b981" />
            <Stat label="On Task" value={onTaskCount}   color="#f59e0b" />
          </div>
        </div>

        <div style={styles.headerRight}>
          <div style={styles.fcWrapper}>
            <span style={styles.fcLabel}>FC</span>
            <div style={styles.fcButtons}>
              {FC_IDS.map(id => (
                <button
                  key={id}
                  onClick={() => handleFcChange(id)}
                  style={{ ...styles.fcBtn, ...(selectedFc === id ? styles.fcBtnActive : {}) }}
                >
                  {id}
                </button>
              ))}
            </div>
          </div>

          <button onClick={() => loadRiders(selectedFc)} style={styles.refreshBtn} title="Refresh">
            {loading ? '⏳' : '↺'}
          </button>

          <button onClick={onLogout} style={styles.logoutBtn}>Logout</button>
        </div>
      </header>

      {/* Radius control bar */}
      <div style={styles.radiusBar}>
        <div style={styles.radiusControl}>
          <span style={styles.radiusIcon}>◎</span>
          <span style={styles.radiusTitle}>Zone Radius</span>
          <input
            type="range"
            min={100}
            max={5000}
            step={50}
            value={radius}
            onChange={e => setRadius(Number(e.target.value))}
            style={styles.slider}
          />
          <span style={styles.radiusValue}>{radiusLabel}</span>
        </div>

        <div style={styles.divider} />

        <div style={styles.zoneStats}>
          <ZoneStat label="In Zone"   value={inRadius.length}    color="#6366f1" />
          <ZoneStat label="Available" value={inRadiusAvailable}  color="#10b981" />
          <ZoneStat label="On Task"   value={inRadiusOnTask}     color="#f59e0b" />
        </div>

        <div style={styles.fcNameTag}>
          {fcLocation?.name}
        </div>
      </div>

      {/* Status bar */}
      {lastUpdated && (
        <div style={styles.statusBar}>
          {loading
            ? `Fetching riders for FC ${selectedFc}...`
            : `FC ${selectedFc} · ${riders.length} riders · Last updated ${lastUpdated.toLocaleTimeString()} · auto-refresh 30s`}
          {error && <span style={styles.errText}> · Error: {error}</span>}
        </div>
      )}

      {/* Body */}
      <div style={styles.body}>
        <div style={styles.mapArea}>
          <RiderMap
            riders={riders}
            selectedRider={selectedRider}
            onSelectRider={setSelectedRider}
            fcLocation={fcLocation}
            radius={radius}
          />
        </div>
        <div style={styles.listArea}>
          <RiderList
            riders={riders}
            selectedRider={selectedRider}
            onSelectRider={setSelectedRider}
            loading={loading}
            error={error}
          />
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value, color }) {
  return (
    <div style={styles.stat}>
      <span style={{ ...styles.statValue, color }}>{value}</span>
      <span style={styles.statLabel}>{label}</span>
    </div>
  )
}

function ZoneStat({ label, value, color }) {
  return (
    <div style={styles.zoneStat}>
      <span style={{ ...styles.zoneStatValue, color }}>{value}</span>
      <span style={styles.zoneStatLabel}>{label}</span>
    </div>
  )
}

const styles = {
  shell: {
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    background: '#0f1117',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 20px',
    height: 60,
    background: '#1e2130',
    borderBottom: '1px solid #2d3348',
    flexShrink: 0,
    gap: 16,
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    minWidth: 200,
  },
  logoMini: {
    width: 32,
    height: 32,
    borderRadius: 8,
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 16,
    fontWeight: 700,
    color: '#fff',
  },
  appName: {
    fontWeight: 600,
    fontSize: 16,
    color: '#e2e8f0',
  },
  headerCenter: {
    flex: 1,
    display: 'flex',
    justifyContent: 'center',
  },
  stats: {
    display: 'flex',
    gap: 28,
  },
  stat: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 700,
    lineHeight: 1,
  },
  statLabel: {
    fontSize: 11,
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginTop: 2,
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    minWidth: 200,
    justifyContent: 'flex-end',
  },
  fcWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  fcLabel: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  fcButtons: {
    display: 'flex',
    gap: 4,
  },
  fcBtn: {
    width: 32,
    height: 32,
    borderRadius: 6,
    border: '1px solid #2d3348',
    background: '#0f1117',
    color: '#94a3b8',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
  },
  fcBtnActive: {
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    border: '1px solid #6366f1',
    color: '#fff',
  },
  refreshBtn: {
    width: 32,
    height: 32,
    borderRadius: 6,
    border: '1px solid #2d3348',
    background: '#0f1117',
    color: '#94a3b8',
    fontSize: 18,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutBtn: {
    padding: '6px 14px',
    borderRadius: 6,
    border: '1px solid #2d3348',
    background: '#0f1117',
    color: '#94a3b8',
    fontSize: 13,
    fontWeight: 500,
    cursor: 'pointer',
  },
  // Radius control bar
  radiusBar: {
    display: 'flex',
    alignItems: 'center',
    gap: 20,
    padding: '0 20px',
    height: 48,
    background: '#161926',
    borderBottom: '1px solid #2d3348',
    flexShrink: 0,
  },
  radiusControl: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  radiusIcon: {
    fontSize: 16,
    color: '#6366f1',
  },
  radiusTitle: {
    fontSize: 12,
    fontWeight: 600,
    color: '#94a3b8',
    whiteSpace: 'nowrap',
  },
  slider: {
    width: 160,
    accentColor: '#6366f1',
    cursor: 'pointer',
  },
  radiusValue: {
    fontSize: 13,
    fontWeight: 700,
    color: '#6366f1',
    minWidth: 52,
  },
  divider: {
    width: 1,
    height: 28,
    background: '#2d3348',
    flexShrink: 0,
  },
  zoneStats: {
    display: 'flex',
    gap: 20,
  },
  zoneStat: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  },
  zoneStatValue: {
    fontSize: 16,
    fontWeight: 700,
  },
  zoneStatLabel: {
    fontSize: 11,
    color: '#64748b',
  },
  fcNameTag: {
    marginLeft: 'auto',
    fontSize: 12,
    color: '#475569',
    fontStyle: 'italic',
  },
  statusBar: {
    padding: '5px 20px',
    background: '#0f1117',
    borderBottom: '1px solid #1a1f2e',
    fontSize: 11,
    color: '#475569',
    flexShrink: 0,
  },
  errText: {
    color: '#f87171',
  },
  body: {
    flex: 1,
    display: 'flex',
    overflow: 'hidden',
  },
  mapArea: {
    flex: 1,
    position: 'relative',
  },
  listArea: {
    width: 340,
    flexShrink: 0,
    borderLeft: '1px solid #2d3348',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },
}

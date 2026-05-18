import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix default icon paths broken by Vite bundling
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

function makeRiderIcon(color) {
  return L.divIcon({
    className: '',
    html: `<div style="
      width:26px;height:26px;border-radius:50% 50% 50% 0;
      background:${color};border:3px solid #fff;
      transform:rotate(-45deg);
      box-shadow:0 2px 6px rgba(0,0,0,0.4);
    "></div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 26],
    popupAnchor: [0, -28],
  })
}

const warehouseIcon = L.divIcon({
  className: '',
  html: `<div style="
    width:36px;height:36px;border-radius:8px;
    background:linear-gradient(135deg,#6366f1,#8b5cf6);
    border:3px solid #fff;
    display:flex;align-items:center;justify-content:center;
    font-size:18px;line-height:1;
    box-shadow:0 3px 10px rgba(99,102,241,0.5);
  ">🏭</div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 18],
  popupAnchor: [0, -20],
})

const onTaskIcon   = makeRiderIcon('#f59e0b')
const availableIcon = makeRiderIcon('#10b981')
const offlineIcon   = makeRiderIcon('#64748b')

function FlyToFC({ fcLocation }) {
  const map = useMap()
  useEffect(() => {
    if (fcLocation) {
      map.flyTo([fcLocation.lat, fcLocation.lng], 14, { duration: 1.2 })
    }
  }, [fcLocation, map])
  return null
}

function FlyToRider({ rider }) {
  const map = useMap()
  useEffect(() => {
    if (!rider?.current_location) return
    const lat = parseFloat(rider.current_location.latitude)
    const lng = parseFloat(rider.current_location.longitude)
    if (!isNaN(lat) && !isNaN(lng)) {
      map.flyTo([lat, lng], 15, { duration: 1.2 })
    }
  }, [rider, map])
  return null
}

export default function RiderMap({ riders, selectedRider, onSelectRider, fcLocation, radius }) {
  const DEFAULT_CENTER = [28.4595, 77.0266]

  const validRiders = riders.filter(r => {
    const lat = parseFloat(r.current_location?.latitude)
    const lng = parseFloat(r.current_location?.longitude)
    return !isNaN(lat) && !isNaN(lng)
  })

  function getIcon(rider) {
    if (!rider.is_online) return offlineIcon
    if (rider.on_task)    return onTaskIcon
    return availableIcon
  }

  return (
    <div style={{ height: '100%', width: '100%', position: 'relative' }}>
      <MapContainer
        center={fcLocation ? [fcLocation.lat, fcLocation.lng] : DEFAULT_CENTER}
        zoom={14}
        style={{ height: '100%', width: '100%' }}
        zoomControl={true}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />

        {/* Fly to FC when FC changes */}
        {fcLocation && <FlyToFC fcLocation={fcLocation} />}

        {/* Fly to selected rider */}
        {selectedRider && !fcLocation && <FlyToRider rider={selectedRider} />}

        {/* Warehouse radius circle */}
        {fcLocation && (
          <Circle
            center={[fcLocation.lat, fcLocation.lng]}
            radius={radius}
            pathOptions={{
              color: '#6366f1',
              fillColor: '#6366f1',
              fillOpacity: 0.08,
              weight: 2,
              dashArray: '6 4',
            }}
          />
        )}

        {/* Warehouse marker */}
        {fcLocation && (
          <Marker position={[fcLocation.lat, fcLocation.lng]} icon={warehouseIcon}>
            <Popup>
              <div style={{ minWidth: 160 }}>
                <strong>{fcLocation.name}</strong>
                <hr style={{ margin: '5px 0', borderColor: '#eee' }} />
                <div style={{ fontSize: 12, color: '#555' }}>
                  {fcLocation.lat.toFixed(6)}, {fcLocation.lng.toFixed(6)}
                </div>
                <div style={{ fontSize: 12, marginTop: 4 }}>
                  Zone radius: <strong>{radius >= 1000 ? `${(radius/1000).toFixed(1)} km` : `${radius} m`}</strong>
                </div>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Rider markers */}
        {validRiders.map(rider => {
          const lat = parseFloat(rider.current_location.latitude)
          const lng = parseFloat(rider.current_location.longitude)
          const isSelected = selectedRider?.id === rider.id

          return (
            <Marker
              key={rider.id}
              position={[lat, lng]}
              icon={getIcon(rider)}
              eventHandlers={{ click: () => onSelectRider(rider) }}
              zIndexOffset={isSelected ? 1000 : 0}
            >
              <Popup>
                <div style={{ minWidth: 180 }}>
                  <strong style={{ fontSize: 14 }}>
                    {rider.first_name} {rider.last_name}
                  </strong>
                  <br />
                  <span style={{ color: '#555', fontSize: 12 }}>{rider.mobile}</span>
                  <hr style={{ margin: '6px 0', borderColor: '#eee' }} />
                  <div style={{ fontSize: 12 }}>
                    <Row
                      label="Status"
                      value={
                        !rider.is_online
                          ? '⚫ Offline'
                          : rider.on_task
                          ? '🟡 On Task'
                          : '🟢 Available'
                      }
                    />
                    <Row label="Rider ID" value={`#${rider.id}`} />
                    <Row label="Type" value={rider.type_of_rider} />
                    {rider.home_location && (
                      <Row
                        label="Home"
                        value={
                          rider.home_location.address_line_1 ||
                          rider.home_location.name ||
                          rider.home_location.city ||
                          '—'
                        }
                      />
                    )}
                  </div>
                </div>
              </Popup>
            </Marker>
          )
        })}
      </MapContainer>

      {/* Legend */}
      <div style={legendStyle}>
        <LegendDot color="#10b981" label="Available (online)" />
        <LegendDot color="#f59e0b" label="On Task (online)" />
        <LegendDot color="#64748b" label="Offline" />
        <LegendDot color="#6366f1" label="Warehouse" square />
      </div>
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 2 }}>
      <span style={{ color: '#888' }}>{label}:</span>
      <span style={{ fontWeight: 500 }}>{value}</span>
    </div>
  )
}

function LegendDot({ color, label, square }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <div style={{
        width: 10, height: 10,
        borderRadius: square ? 2 : '50%',
        background: color,
      }} />
      <span>{label}</span>
    </div>
  )
}

const legendStyle = {
  position: 'absolute',
  bottom: 24,
  left: 16,
  zIndex: 1000,
  background: 'rgba(15,17,23,0.88)',
  border: '1px solid #2d3348',
  borderRadius: 8,
  padding: '8px 12px',
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
  fontSize: 12,
  color: '#e2e8f0',
  pointerEvents: 'none',
}

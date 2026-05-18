const FC_TOKENS = {
  1: import.meta.env.VITE_FC_TOKEN_1,
  2: import.meta.env.VITE_FC_TOKEN_2,
  3: import.meta.env.VITE_FC_TOKEN_3,
  4: import.meta.env.VITE_FC_TOKEN_4,
}

export const FC_LOCATIONS = {
  1: { name: import.meta.env.VITE_FC_1_NAME, lat: parseFloat(import.meta.env.VITE_FC_1_LAT), lng: parseFloat(import.meta.env.VITE_FC_1_LNG) },
  2: { name: import.meta.env.VITE_FC_2_NAME, lat: parseFloat(import.meta.env.VITE_FC_2_LAT), lng: parseFloat(import.meta.env.VITE_FC_2_LNG) },
  3: { name: import.meta.env.VITE_FC_3_NAME, lat: parseFloat(import.meta.env.VITE_FC_3_LAT), lng: parseFloat(import.meta.env.VITE_FC_3_LNG) },
  4: { name: import.meta.env.VITE_FC_4_NAME, lat: parseFloat(import.meta.env.VITE_FC_4_LAT), lng: parseFloat(import.meta.env.VITE_FC_4_LNG) },
}

export const FC_IDS = Object.keys(FC_TOKENS).map(Number)

export async function fetchRiders(fcId) {
  const token = FC_TOKENS[fcId]
  if (!token) throw new Error(`No token configured for FC ${fcId}`)

  const res = await fetch('/api/v1.0/store/channel/vendor/rider/list', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: token,
    },
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`API error ${res.status}: ${text}`)
  }

  return res.json()
}

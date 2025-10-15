// -----------------------------
// Read the ?type= parameter
// -----------------------------
const urlParams = new URLSearchParams(window.location.search);
const type = urlParams.get('type'); // "hospital" | "pharmacy" | "police"

// -----------------------------
// Ask for user's location
// -----------------------------
navigator.geolocation.getCurrentPosition(
  success => {
    const userLat = success.coords.latitude;
    const userLon = success.coords.longitude;
    initMapWithType(type, userLat, userLon);
  },
  error => {
    console.warn("Location access denied. Using fallback center.");
    initMapWithType(type, 17.0, 78.0); // fallback center
  }
);

// -----------------------------
// Initialize map with type + coords
// -----------------------------
function initMapWithType(type, lat, lon) {
  // Reset the map container if already initialized
  const mapEl = L.DomUtil.get('map');
  if (mapEl && mapEl._leaflet_id) {
    mapEl._leaflet_id = null;
  }

  // Create the map
  const map = L.map('map').setView([lat, lon], 13);

  // Add base tiles
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  // Decide what to search for
  let query = '';
  if (type === 'hospital') query = 'hospital';
  else if (type === 'pharmacy') query = 'pharmacy';
  else if (type === 'police') query = 'police station';
  else query = 'hospital'; // default

  // Simple Nominatim search (no bounding box, no Overpass)
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=15`;

  // Fetch places and add markers
  fetch(url)
    .then(res => res.json())
    .then(data => {
      if (!Array.isArray(data) || data.length === 0) {
        L.marker([lat, lon]).addTo(map).bindPopup(`No ${query} found nearby.`);
        return;
      }

      data.forEach(place => {
        const pLat = parseFloat(place.lat);
        const pLon = parseFloat(place.lon);
        if (Number.isFinite(pLat) && Number.isFinite(pLon)) {
          L.marker([pLat, pLon])
            .addTo(map)
            .bindPopup(place.display_name);
        }
      });
    })
    .catch(err => console.error("Error fetching places:", err));
}
export function initHomepageMap() {
  const mapEl = document.getElementById('map');
  if (!mapEl) return;

  // Initialize map with a default view (India as fallback)
  const map = L.map('map').setView([20.5937, 78.9629], 5);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
  }).addTo(map);

  // ✅ Ask for geolocation permission
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        // Center map on user location
        map.setView([lat, lng], 13);

        // Add marker for user location
        L.marker([lat, lng])
          .addTo(map)
          .bindPopup("📍 You are here")
          .openPopup();
      },
      (error) => {
        console.warn("Geolocation error:", error.message);
        // fallback view stays as default
      }
    );
  } else {
    console.warn("Geolocation not supported by this browser.");
  }

  // Custom control with buttons
  const MapActions = L.Control.extend({
    options: { position: 'topright' },
    onAdd: function () {
      const container = L.DomUtil.create('div', 'ct-map-actions');
      container.innerHTML = `
        <button class="ct-btn ct-btn-primary" id="btnHospital">🏥 Hospital Finder</button>
        <button class="ct-btn ct-btn-danger" id="btnDonorLocator">🩸 Donor Locator</button>
      `;
      L.DomEvent.disableClickPropagation(container);

      container.querySelector('#btnHospital')
        .addEventListener('click', () => window.open('map-page.html', '_blank'));

      container.querySelector('#btnDonorLocator')
        .addEventListener('click', () => window.open('donor.html', '_blank'));

      return container;
    }
  });

  map.addControl(new MapActions());
}
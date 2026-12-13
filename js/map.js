/**
  map.js Leaflet map initialisation, markers, popups, layers

 */

const MapManager = (() => {
            let map = null;
            let markerClusterGroup = null;
            let markers = {}; // { pubId: L.marker }
            let geoJsonLayer = null;

            /**
              Initialise the Leaflet map with basemap layers and controls.
             */
            function init() {
                // Create the map
                map = L.map('map', {
                    center: CONFIG.map.center,
                    zoom: CONFIG.map.zoom,
                    minZoom: CONFIG.map.minZoom,
                    maxZoom: CONFIG.map.maxZoom,
                    zoomControl: false,
                });

                // Add zoom control on the right
                L.control.zoom({ position: 'topright' }).addTo(map);

                // Create basemap layers
                const baseLayers = {};
                Object.entries(CONFIG.tiles).forEach(([key, tile]) => {
                    const layer = L.tileLayer(tile.url, {
                        attribution: tile.attribution,
                        maxZoom: 19,
                    });
                    baseLayers[tile.name] = layer;

                    // Set OpenStreetMap as default (CartoDB requires API key)
                    if (key === 'osm') layer.addTo(map);
                });

                // Layer control
                L.control.layers(baseLayers, null, {
                    position: 'topright',
                    collapsed: true,
                }).addTo(map);

                // Scale bar (Lesson 9: Web Cartography -- always include a scale)
                L.control.scale({
                    position: 'bottomright',
                    metric: true,
                    imperial: false,
                }).addTo(map);

                // Create marker cluster group
                markerClusterGroup = L.markerClusterGroup({
                    maxClusterRadius: 40,
                    spiderfyOnMaxZoom: true,
                    showCoverageOnHover: false,
                    iconCreateFunction: function(cluster) {
                        const count = cluster.getChildCount();
                        let size = 'small';
                        if (count > 20) size = 'large';
                        else if (count > 10) size = 'medium';

                        return L.divIcon({
                            html: `<div class="cluster-icon cluster-${size}">${count}</div>`,
                            className: 'marker-cluster-custom',
                            iconSize: L.point(40, 40),
                        });
                    }
                });
                map.addLayer(markerClusterGroup);

                return map;
            }

            /**
              Create a custom DivIcon marker for a pub.
             */
            function createMarkerIcon(amenity) {
                const color = CONFIG.markerColors[amenity] || CONFIG.markerColors.pub;
                const emoji = CONFIG.markerEmojis[amenity] || '🍻';

                return L.divIcon({
                    html: `<div class="custom-marker ${amenity}">${emoji}</div>`,
                    className: '',
                    iconSize: [32, 32],
                    iconAnchor: [16, 16],
                    popupAnchor: [0, -18],
                });
            }

            /**
             Build the popup HTML for a pub.
             */
            function buildPopupContent(pub) {
                const avgRating = Storage.getAverageRating(pub.id);
                const reviewCount = Storage.getReviews(pub.id).length;

                let ratingHtml = '<span class="popup-rating">No ratings yet</span>';
                if (avgRating !== null) {
                    const stars = '★'.repeat(Math.round(avgRating)) + '☆'.repeat(5 - Math.round(avgRating));
                    ratingHtml = `<span class="popup-rating">${stars} ${avgRating.toFixed(1)}/5 (${reviewCount} review${reviewCount > 1 ? 's' : ''})</span>`;
                }

                let detailsHtml = '';
                if (pub.address) detailsHtml += `<span>📍 ${pub.address}</span>`;
                if (pub.openingHours) detailsHtml += `<span>🕐 ${pub.openingHours}</span>`;
                if (pub.phone) detailsHtml += `<span>📞 ${pub.phone}</span>`;
                if (pub.website) detailsHtml += `<span>🌐 <a href="${pub.website}" target="_blank" rel="noopener">Website</a></span>`;

                return `
            <div class="popup-title">${escapeHtml(pub.name)}</div>
            <div class="popup-type">${pub.amenity}</div>
            ${ratingHtml}
            ${detailsHtml ? `<div class="popup-details">${detailsHtml}</div>` : ''}
            <button class="btn-review" onclick="UI.openReviewModal('${pub.id}')">
                🍺 Rate the Pilsner
            </button>
        `;
    }

    /**
     * Add all pubs as markers on the map.
     * @param {Array} pubs
     */
    function addPubs(pubs) {
        markerClusterGroup.clearLayers();
        markers = {};

        pubs.forEach(pub => {
            const icon = createMarkerIcon(pub.amenity);
            const marker = L.marker([pub.lat, pub.lon], { icon });

            marker.bindPopup(() => buildPopupContent(pub), {
                maxWidth: 280,
                className: 'pub-popup',
            });

            marker.pubData = pub;
            markers[pub.id] = marker;
            markerClusterGroup.addLayer(marker);
        });
    }

    /**
      Fly to a specific pub and open its popup.
     */
    function flyToPub(pubId) {
        const marker = markers[pubId];
        if (!marker) return;

        map.flyTo(marker.getLatLng(), 17, { duration: 0.8 });

        // Spiderfy cluster if needed, then open popup
        setTimeout(() => {
            markerClusterGroup.zoomToShowLayer(marker, () => {
                marker.openPopup();
            });
        }, 900);
    }

    /**
      Refresh popup content for a specific pub (after adding a review).
     */
    function refreshPopup(pubId) {
        const marker = markers[pubId];
        if (!marker) return;
        // Re-bind popup with updated content
        const pub = marker.pubData;
        marker.setPopupContent(buildPopupContent(pub));
    }

    /**
      Get the map instance.
     */
    function getMap() {
        return map;
    }

    /**
     Helper: escape HTML entities.
     */
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Public API
    return {
        init,
        addPubs,
        flyToPub,
        refreshPopup,
        getMap,
    };
})();
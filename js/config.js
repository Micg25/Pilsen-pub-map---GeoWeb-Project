/** config.js Application configuration and constants
 */
const CONFIG = {
    // Map defaults centered on Plzeň main square (náměstí Republiky)
    map: {
        center: [49.7475, 13.3776],
        zoom: 14,
        minZoom: 12,
        maxZoom: 19,
    },

    // Tile layers (basemaps)- all free, no API key required
    tiles: {
        osm: {
            url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            name: 'OpenStreetMap',
        },
        // OpenTopoMap topographic style
        topo: {
            url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://opentopomap.org">OpenTopoMap</a>',
            name: 'Topo',
        },
        // Stadia Alidade Smooth - clean minimal (no key needed for low usage)
        stadia: {
            url: 'https://tiles.stadiamaps.com/tiles/alidade_smooth/{z}/{x}/{y}{r}.png',
            attribution: '&copy; <a href="https://stadiamaps.com/">Stadia Maps</a> &copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>',
            name: 'Stadia Light',
        },
    },

    // Overpass API
    overpass: {
        endpoint: 'https://overpass-api.de/api/interpreter',
        // Bounding box for Plzeň area (SW lat, SW lon, NE lat, NE lon)
        bbox: [49.70, 13.30, 49.80, 13.45],
        amenities: ['pub', 'bar', 'biergarten'],
    },

    // Marker colors per amenity type
    markerColors: {
        pub: '#10b981',
        bar: '#f59e0b',
        biergarten: '#3b82f6',
    },

    // Marker emojis per amenity type
    markerEmojis: {
        pub: '🍻',
        bar: '🍺',
        biergarten: '🌿',
    },

    // LocalStorage keys
    storageKeys: {
        reviews: 'pilsner_pub_reviews',
        cache: 'pilsner_pub_cache',
        cacheTimestamp: 'pilsner_pub_cache_ts',
    },

    // Cache duration: 24 hours in milliseconds
    cacheDuration: 24 * 60 * 60 * 1000,
};
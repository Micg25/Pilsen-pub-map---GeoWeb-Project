/**
 overpass.js Fetch bars/pubs/biergartens from OpenStreetMap via the Overpass API
 
 Uses Overpass QL to query all amenity=pub|bar|biergarten in the Plzeň area.
  Returns an array of normalised pub objects with coordinates, name, and OSM tags.

 */

const OverpassService = (() => {

    /**
     * Build the Overpass QL query string for Plzeň pubs/bars.
     * Uses a named area search so the results follow the actual city boundary.
     */
    function buildQuery() {
        const amenities = CONFIG.overpass.amenities;
        const bbox = CONFIG.overpass.bbox;
        const bboxStr = `${bbox[0]},${bbox[1]},${bbox[2]},${bbox[3]}`;

        // Use both area search AND bounding box for reliability
        const amenityStatements = amenities.map(a =>
            `node["amenity"="${a}"](${bboxStr});\n  way["amenity"="${a}"](${bboxStr});`
        ).join('\n  ');

        return `[out:json][timeout:30];
(
  ${amenityStatements}
);
out center;`;
    }

    /**
     * Normalise a raw Overpass element into our pub object format.
     */
    function normaliseElement(el) {
        // For ways/relations, coordinates come from the "center" property
        const lat = el.lat || (el.center && el.center.lat);
        const lon = el.lon || (el.center && el.center.lon);

        if (!lat || !lon) return null;

        const tags = el.tags || {};

        return {
            id: `osm_${el.type}_${el.id}`,
            osmId: el.id,
            osmType: el.type,
            name: tags.name || tags['name:en'] || tags['name:cs'] || 'Unnamed place',
            amenity: tags.amenity || 'pub',
            lat: lat,
            lon: lon,
            address: formatAddress(tags),
            phone: tags.phone || tags['contact:phone'] || null,
            website: tags.website || tags['contact:website'] || null,
            openingHours: tags.opening_hours || null,
            wheelchair: tags.wheelchair || null,
            cuisine: tags.cuisine || null,
            brewery: tags.brewery || tags.microbrewery || null,
        };
    }

    /**
     * Build a human-readable address from OSM addr:* tags.
     */
    function formatAddress(tags) {
        const parts = [];
        if (tags['addr:street']) {
            parts.push(tags['addr:street']);
            if (tags['addr:housenumber']) parts[0] += ' ' + tags['addr:housenumber'];
        }
        if (tags['addr:city']) parts.push(tags['addr:city']);
        if (tags['addr:postcode']) parts.push(tags['addr:postcode']);
        return parts.join(', ') || null;
    }

    /**
     * Fetch pubs from Overpass API.
     * @returns {Promise<Array>} Array of normalised pub objects
     */
    async function fetchPubs() {
        const query = buildQuery();
        console.log('[Overpass] Fetching pubs with query:', query);

        const response = await fetch(CONFIG.overpass.endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: 'data=' + encodeURIComponent(query),
        });

        if (!response.ok) {
            throw new Error(`Overpass API error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        console.log(`[Overpass] Received ${data.elements.length} raw elements`);

        const pubs = data.elements
            .map(normaliseElement)
            .filter(p => p !== null);

        // Deduplicate by name + proximity (within ~50m)
        const deduped = deduplicatePubs(pubs);

        console.log(`[Overpass] ${deduped.length} pubs after normalisation and dedup`);
        return deduped;
    }

    /**
     * Remove near-duplicates (same name within ~50m).
     */
    function deduplicatePubs(pubs) {
        const seen = new Set();
        return pubs.filter(pub => {
            const key = `${pub.name}_${pub.lat.toFixed(4)}_${pub.lon.toFixed(4)}`;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        });
    }

    /**
     * Convert the pubs array to GeoJSON FeatureCollection.
     */
    function toGeoJSON(pubs) {
        return {
            type: 'FeatureCollection',
            features: pubs.map(pub => ({
                type: 'Feature',
                geometry: {
                    type: 'Point',
                    coordinates: [pub.lon, pub.lat], // GeoJSON = [lon, lat]
                },
                properties: {
                    id: pub.id,
                    name: pub.name,
                    amenity: pub.amenity,
                    address: pub.address,
                    phone: pub.phone,
                    website: pub.website,
                    openingHours: pub.openingHours,
                    wheelchair: pub.wheelchair,
                },
            })),
        };
    }

    // Public API
    return {
        fetchPubs,
        toGeoJSON,
        buildQuery,
    };
})();
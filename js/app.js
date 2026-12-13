/**
 * app.js Main application entry point
 *
 *sequence:
 *   1. Initialise the Leaflet map
 *   2. Try to load pubs from cache, or fetch from Overpass API
 *   3. Add markers to the map
 *   4. Populate the sidebar
 *   5. Wire up all event handlers
 */

(async function main() {
    'use strict';

    console.log('🍺 Pilsner Pub Map – Initialising...');

    // 1. Initialise map
    const map = MapManager.init();
    console.log('[App] Map initialised');

    // 2. Setup UI handlers
    UI.setupSearch();
    UI.setupFilters();
    UI.setupStarRating();
    UI.setupReviewForm();
    UI.setupModals();

    // 3. Load pubs (cache-first strategy)
    let pubs = null;

    try {
        // Try cache first
        pubs = Storage.getCachedPubs();

        if (!pubs) {
            console.log('[App] No valid cache, fetching from Overpass API...');
            pubs = await OverpassService.fetchPubs();

            // Cache the results
            Storage.cachePubs(pubs);
            console.log(`[App] Fetched and cached ${pubs.length} pubs`);
        }
    } catch (error) {
        console.error('[App] Error loading pubs:', error);
        UI.showToast('⚠️ Could not load pubs. Please refresh the page.');

        // Show error in sidebar
        document.getElementById('pub-list').innerHTML = `
            <div class="loading-spinner">
                <p style="color: #dc2626;">❌ Failed to load pubs from OpenStreetMap.</p>
                <p style="font-size: 0.8rem; margin-top: 8px;">
                    Check your internet connection and refresh the page.
                    <br><br>
                    Error: ${error.message}
                </p>
            </div>
        `;
        return;
    }

    // 4. Sort pubs: named first, then alphabetically
    pubs.sort((a, b) => {
        const aName = a.name === 'Unnamed place' ? 1 : 0;
        const bName = b.name === 'Unnamed place' ? 1 : 0;
        if (aName !== bName) return aName - bName;
        return a.name.localeCompare(b.name, 'cs');
    });

    // 5. Pass pubs to all modules
    UI.setPubs(pubs);
    MapManager.addPubs(pubs);

    // 6. Render sidebar and stats
    UI.renderPubList(pubs);
    UI.updateStats();

    console.log(`🍺 Pilsner Pub Map ready! ${pubs.length} pubs loaded.`);

})();
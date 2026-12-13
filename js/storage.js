/**
 storage.js Persistence layer using localStorage
 
  Stores:
   - Reviews: keyed by pub ID, each pub has an array of review objects
 - Pub cache: caches the Overpass response for 24h to avoid spamming the API
 */

const Storage = (() => {

    /* ---- Reviews ---- */

    /**
      Get all reviews: { [pubId]: [ { name, rating, comment, date }, ... ] }
     */
    function getAllReviews() {
        try {
            const raw = localStorage.getItem(CONFIG.storageKeys.reviews);
            return raw ? JSON.parse(raw) : {};
        } catch (e) {
            console.error('[Storage] Error reading reviews:', e);
            return {};
        }
    }

    /**
     * Get reviews for a specific pub.
     * @param {string} pubId
     * @returns {Array}
     */
    function getReviews(pubId) {
        const all = getAllReviews();
        return all[pubId] || [];
    }

    /**
      Add a review for a pub.
     * @param {string} pubId
     * @param {{ name: string, rating: number, comment: string }} review
     */
    function addReview(pubId, review) {
        const all = getAllReviews();
        if (!all[pubId]) all[pubId] = [];
        all[pubId].push({
            ...review,
            date: new Date().toISOString(),
        });
        localStorage.setItem(CONFIG.storageKeys.reviews, JSON.stringify(all));
    }

    /**
      Get average rating for a pub.
     * @param {string} pubId
     * @returns {number|null}
     */
    function getAverageRating(pubId) {
        const reviews = getReviews(pubId);
        if (reviews.length === 0) return null;
        const sum = reviews.reduce((s, r) => s + r.rating, 0);
        return sum / reviews.length;
    }

    /**
      Get total review count across all pubs.
     */
    function getTotalReviewCount() {
        const all = getAllReviews();
        return Object.values(all).reduce((total, arr) => total + arr.length, 0);
    }

    /*Pub Cache */

    /**
      Cache the pub list.
      @param {Array} pubs
     */
    function cachePubs(pubs) {
        try {
            localStorage.setItem(CONFIG.storageKeys.cache, JSON.stringify(pubs));
            localStorage.setItem(CONFIG.storageKeys.cacheTimestamp, Date.now().toString());
        } catch (e) {
            console.warn('[Storage] Could not cache pubs:', e);
        }
    }

    /**
      Get cached pubs if still valid.
      @returns {Array|null}
     */
    function getCachedPubs() {
        try {
            const ts = localStorage.getItem(CONFIG.storageKeys.cacheTimestamp);
            if (!ts) return null;

            const age = Date.now() - parseInt(ts);
            if (age > CONFIG.cacheDuration) {
                console.log('[Storage] Cache expired');
                return null;
            }

            const raw = localStorage.getItem(CONFIG.storageKeys.cache);
            if (!raw) return null;

            const pubs = JSON.parse(raw);
            console.log(`[Storage] Using cached pubs (${pubs.length} items, age: ${Math.round(age / 60000)}min)`);
            return pubs;
        } catch (e) {
            console.warn('[Storage] Error reading cache:', e);
            return null;
        }
    }

    /**
      Export all data as a combined object (for GeoJSON export).
     */
    function exportAll(pubs) {
        const allReviews = getAllReviews();
        return pubs.map(pub => ({
            ...pub,
            reviews: allReviews[pub.id] || [],
            averageRating: getAverageRating(pub.id),
        }));
    }

    // Public API
    return {
        getAllReviews,
        getReviews,
        addReview,
        getAverageRating,
        getTotalReviewCount,
        cachePubs,
        getCachedPubs,
        exportAll,
    };
})();
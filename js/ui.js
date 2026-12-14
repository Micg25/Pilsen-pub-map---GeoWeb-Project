/**
  ui.js - UI interactions: sidebar, modals, search, filters, star rating
 */

const UI = (() => {
            let allPubs = [];
            let currentPubId = null;

            /**
              Render the pub list in the sidebar.
             */
            function renderPubList(pubs) {
                const container = document.getElementById('pub-list');
                const visibleCount = document.getElementById('visible-count');

                if (pubs.length === 0) {
                    container.innerHTML = '<p class="no-reviews" style="padding:20px;">No pubs match your criteria.</p>';
                    visibleCount.textContent = '(0)';
                    return;
                }

                visibleCount.textContent = `(${pubs.length})`;

                container.innerHTML = pubs.map(pub => {
                            const avg = Storage.getAverageRating(pub.id);
                            const reviewCount = Storage.getReviews(pub.id).length;
                            let starsHtml = '';
                            if (avg !== null) {
                                starsHtml = `<span class="pub-stars">${'★'.repeat(Math.round(avg))}${'☆'.repeat(5 - Math.round(avg))} (${reviewCount})</span>`;
                            }

                            return `
                <div class="pub-card" data-pub-id="${pub.id}" onclick="UI.onPubCardClick('${pub.id}')">
                    <div class="pub-name">${escapeHtml(pub.name)}</div>
                    <div class="pub-meta">
                        <span class="pub-type-badge ${pub.amenity}">${pub.amenity}</span>
                        ${starsHtml}
                        ${pub.address ? `<span>📍 ${escapeHtml(pub.address)}</span>` : ''}
                    </div>
                </div>
            `;
        }).join('');
    }

    /**
      Handle click on a pub card in the sidebar.
     */
    function onPubCardClick(pubId) {
        MapManager.flyToPub(pubId);
    }

    /**
      Setup search functionality.
     */
    function setupSearch() {
        const input = document.getElementById('search-input');
        input.addEventListener('input', () => {
            applyFilters();
        });
    }

    /**
      Setup filter buttons.
     */
    function setupFilters() {
        const buttons = document.querySelectorAll('.filter-btn[data-rating]');
        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                buttons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                applyFilters();
            });
        });
    }

    /**
      Apply search + rating filters and re-render the list.
     */
    function applyFilters() {
        const query = document.getElementById('search-input').value.toLowerCase().trim();
        const activeBtn = document.querySelector('.filter-btn[data-rating].active');
        const activeFilter = activeBtn ? activeBtn.dataset.rating : 'all';

        let filtered = allPubs;

        // Search filter
        if (query) {
            filtered = filtered.filter(pub =>
                pub.name.toLowerCase().includes(query) ||
                (pub.address && pub.address.toLowerCase().includes(query))
            );
        }

        // Rating filter
        if (activeFilter === 'unrated') {
            filtered = filtered.filter(pub => Storage.getAverageRating(pub.id) === null);
        } else if (activeFilter !== 'all') {
            const minRating = parseFloat(activeFilter);
            filtered = filtered.filter(pub => {
                const avg = Storage.getAverageRating(pub.id);
                return avg !== null && avg >= minRating;
            });
        }

        renderPubList(filtered);
    }

    /**
      Open the review modal for a given pub.
     */
    function openReviewModal(pubId) {
        const pub = allPubs.find(p => p.id === pubId);
        if (!pub) return;

        currentPubId = pubId;

        // Set modal header
        document.getElementById('modal-pub-name').textContent = pub.name;
        document.getElementById('modal-pub-type').textContent = pub.amenity;
        document.getElementById('review-pub-id').value = pubId;

        // Render existing reviews
        renderModalReviews(pubId);

        // Reset form
        document.getElementById('reviewer-name').value = '';
        document.getElementById('review-comment').value = '';
        document.getElementById('rating-value').value = '';
        document.querySelectorAll('#star-rating .star').forEach(s => s.classList.remove('selected'));

        // Show modal
        document.getElementById('review-modal').classList.remove('hidden');
    }

    /**
      Render the reviews list inside the modal.
     */
    function renderModalReviews(pubId) {
        const reviews = Storage.getReviews(pubId);
        const listEl = document.getElementById('modal-reviews-list');
        const countEl = document.getElementById('modal-review-count');
        const avgDisplay = document.getElementById('avg-rating-display');
        const avgStars = document.getElementById('avg-stars');
        const avgValue = document.getElementById('avg-value');

        countEl.textContent = `(${reviews.length})`;

        if (reviews.length === 0) {
            listEl.innerHTML = '<p class="no-reviews">No reviews yet. Be the first to rate the Pilsner here!</p>';
            avgDisplay.classList.remove('visible');
            return;
        }

        // Show average
        const avg = Storage.getAverageRating(pubId);
        avgStars.textContent = '★'.repeat(Math.round(avg)) + '☆'.repeat(5 - Math.round(avg));
        avgValue.textContent = avg.toFixed(1) + '/5';
        avgDisplay.classList.add('visible');

        // Render reviews (newest first)
        listEl.innerHTML = reviews
            .slice()
            .reverse()
            .map(r => {
                const date = new Date(r.date).toLocaleDateString('en-GB', {
                    day: 'numeric', month: 'short', year: 'numeric'
                });
                const stars = '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating);
                return `
                    <div class="review-item">
                        <span class="review-author">${escapeHtml(r.name)}</span>
                        <span class="review-stars">${stars}</span>
                        <span class="review-date">${date}</span>
                        ${r.comment ? `<div class="review-comment">"${escapeHtml(r.comment)}"</div>` : ''}
                    </div>
                `;
            }).join('');
    }

    /**
      Close the review modal.
     */
    function closeReviewModal() {
        document.getElementById('review-modal').classList.add('hidden');
        currentPubId = null;
    }

    /**
      Setup the star rating interactive widget.
     */
    function setupStarRating() {
        const container = document.getElementById('star-rating');
        const stars = container.querySelectorAll('.star');
        const hiddenInput = document.getElementById('rating-value');

        stars.forEach(star => {
            star.addEventListener('mouseenter', () => {
                const val = parseInt(star.dataset.value);
                stars.forEach(s => {
                    s.classList.toggle('hovered', parseInt(s.dataset.value) <= val);
                });
            });

            star.addEventListener('mouseleave', () => {
                stars.forEach(s => s.classList.remove('hovered'));
            });

            star.addEventListener('click', () => {
                const val = parseInt(star.dataset.value);
                hiddenInput.value = val;
                stars.forEach(s => {
                    s.classList.toggle('selected', parseInt(s.dataset.value) <= val);
                });
            });
        });
    }

    /**
     Setup the review form submission.
     */
    function setupReviewForm() {
        document.getElementById('review-form').addEventListener('submit', (e) => {
            e.preventDefault();

            const pubId = document.getElementById('review-pub-id').value;
            const name = document.getElementById('reviewer-name').value.trim();
            const rating = parseInt(document.getElementById('rating-value').value);
            const comment = document.getElementById('review-comment').value.trim();

            if (!name) {
                showToast('⚠️ Please enter your name');
                return;
            }
            if (!rating || rating < 1 || rating > 5) {
                showToast('⚠️ Please select a rating (1–5 stars)');
                return;
            }

            // Save review
            Storage.addReview(pubId, { name, rating, comment });

            // Update UI
            renderModalReviews(pubId);
            updateStats();
            applyFilters();
            MapManager.refreshPopup(pubId);

            // Reset form
            document.getElementById('reviewer-name').value = '';
            document.getElementById('review-comment').value = '';
            document.getElementById('rating-value').value = '';
            document.querySelectorAll('#star-rating .star').forEach(s => s.classList.remove('selected'));

            showToast('✅ Review submitted! Na zdraví! 🍺');
        });
    }

    /**
     Setup modal close buttons.
     */
    function setupModals() {
        // Review modal
        document.getElementById('modal-close').addEventListener('click', closeReviewModal);
        document.querySelector('#review-modal .modal-overlay').addEventListener('click', closeReviewModal);

        // Open export modal button
        const openExportBtn = document.getElementById('btn-open-export');
        if (openExportBtn) {
            openExportBtn.addEventListener('click', () => {
                document.getElementById('export-modal').classList.remove('hidden');
            });
        }

        // Export modal
        document.getElementById('export-modal-close').addEventListener('click', () => {
            document.getElementById('export-modal').classList.add('hidden');
        });
        document.querySelector('#export-modal .modal-overlay').addEventListener('click', () => {
            document.getElementById('export-modal').classList.add('hidden');
        });

        // GeoJSON export button
        document.getElementById('btn-export-geojson').addEventListener('click', () => {
            exportGeoJSON();
            document.getElementById('export-modal').classList.add('hidden');
        });

        // ESC key closes modals
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeReviewModal();
                document.getElementById('export-modal').classList.add('hidden');
            }
        });
    }

    /**
     Export data as GeoJSON file download.
     */
    function exportGeoJSON() {
        const enriched = Storage.exportAll(allPubs);
        const geojson = {
            type: 'FeatureCollection',
            features: enriched.map(pub => ({
                type: 'Feature',
                geometry: {
                    type: 'Point',
                    coordinates: [pub.lon, pub.lat],
                },
                properties: {
                    name: pub.name,
                    amenity: pub.amenity,
                    address: pub.address,
                    averageRating: pub.averageRating,
                    reviewCount: pub.reviews.length,
                    reviews: pub.reviews,
                },
            })),
        };

        const blob = new Blob([JSON.stringify(geojson, null, 2)], { type: 'application/geo+json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'pilsner_pub_reviews.geojson';
        a.click();
        URL.revokeObjectURL(url);

        showToast('📥 GeoJSON downloaded!');
    }

    /**
     Update the header stats.
     */
    function updateStats() {
        document.getElementById('pub-count').textContent = allPubs.length;
        document.getElementById('review-count').textContent = Storage.getTotalReviewCount();
    }

    /**
     Show a toast notification.
     */
    function showToast(message) {
        const existing = document.querySelector('.toast');
        if (existing) existing.remove();

        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }

    /**
     Set the full pubs array for the UI to work with.
     */
    function setPubs(pubs) {
        allPubs = pubs;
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
        setPubs,
        renderPubList,
        onPubCardClick,
        openReviewModal,
        closeReviewModal,
        setupSearch,
        setupFilters,
        setupStarRating,
        setupReviewForm,
        setupModals,
        updateStats,
        applyFilters,
        showToast,
        exportGeoJSON,
    };
})();
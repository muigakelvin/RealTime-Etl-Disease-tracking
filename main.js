// Disease Outbreak Monitor - Main Application
class DiseaseOutbreakMonitor {
    constructor() {
        this.map = null;
        this.markers = [];
        this.outbreakData = null;
        this.categoryData = null;
        this.filters = {
            categories: new Set(['viral', 'bacterial', 'parasitic', 'fungal']),
            severity: [1, 2, 3],
            status: new Set(['active', 'contained', 'monitoring', 'preparedness']),
            dateRange: { start: null, end: null }
        };
        this.isRealTimeActive = false;
        this.updateInterval = null;
        
        this.init();
    }

    async init() {
        try {
            await this.loadData();
            await this.initializeMap();
            this.setupEventListeners();
            this.renderOutbreaks();
            this.startRealTimeUpdates();
            this.initializeAnimations();
        } catch (error) {
            console.error('Failed to initialize application:', error);
        }
    }

    async loadData() {
        try {
            const [outbreakResponse, categoryResponse] = await Promise.all([
                fetch('./outbreak-data.json'),
                fetch('./disease-categories.json')
            ]);
            
            this.outbreakData = await outbreakResponse.json();
            this.categoryData = await categoryResponse.json();
        } catch (error) {
            console.error('Failed to load data files:', error);
            // Fallback to mock data
            this.outbreakData = this.generateMockOutbreakData();
            this.categoryData = this.generateMockCategoryData();
        }
    }

    async initializeMap() {
        const mapContainer = document.getElementById('map');
        if (!mapContainer) return;

        // Initialize Google Map
        this.map = new google.maps.Map(mapContainer, {
            center: { lat: 20, lng: 0 },
            zoom: 2,
            minZoom: 2,
            maxZoom: 8,
            styles: this.getMapStyles(),
            disableDefaultUI: false,
            zoomControl: true,
            mapTypeControl: false,
            scaleControl: true,
            streetViewControl: false,
            rotateControl: false,
            fullscreenControl: true
        });

        // Add custom map controls
        this.addMapControls();
    }

    getMapStyles() {
        return [
            {
                featureType: 'all',
                elementType: 'geometry',
                stylers: [{ color: '#f5f5f5' }]
            },
            {
                featureType: 'all',
                elementType: 'labels.text.fill',
                stylers: [{ color: '#2d3748' }]
            },
            {
                featureType: 'water',
                elementType: 'geometry',
                stylers: [{ color: '#e2e8f0' }]
            },
            {
                featureType: 'landscape',
                elementType: 'geometry',
                stylers: [{ color: '#f7fafc' }]
            },
            {
                featureType: 'administrative',
                elementType: 'geometry.stroke',
                stylers: [{ color: '#cbd5e0', weight: 1 }]
            }
        ];
    }

    addMapControls() {
        // Real-time toggle control
        const realTimeControl = document.createElement('div');
        realTimeControl.className = 'map-control';
        realTimeControl.innerHTML = `
            <button id="realTimeToggle" class="control-button">
                <span class="pulse-dot"></span>
                Real-time Updates
            </button>
        `;
        this.map.controls[google.maps.ControlPosition.TOP_RIGHT].push(realTimeControl);

        // Filter control
        const filterControl = document.createElement('div');
        filterControl.className = 'map-control';
        filterControl.innerHTML = `
            <button id="filterToggle" class="control-button">
                🔍 Filters
            </button>
        `;
        this.map.controls[google.maps.ControlPosition.TOP_LEFT].push(filterControl);
    }

    renderOutbreaks() {
        this.clearMarkers();
        
        const filteredOutbreaks = this.getFilteredOutbreaks();
        
        filteredOutbreaks.forEach(outbreak => {
            const marker = this.createOutbreakMarker(outbreak);
            this.markers.push(marker);
        });

        this.updateStatistics();
        this.updateRecentAlerts();
    }

    createOutbreakMarker(outbreak) {
        const category = this.categoryData.categories.find(cat => cat.id === outbreak.category);
        const severity = this.categoryData.severity_levels.find(level => level.level === outbreak.severity);
        
        // Create custom marker
        const markerElement = document.createElement('div');
        markerElement.className = `outbreak-marker severity-${outbreak.severity}`;
        markerElement.style.backgroundColor = category?.color || '#666';
        markerElement.innerHTML = `
            <div class="marker-icon">${category?.icon || '📍'}</div>
            <div class="marker-pulse"></div>
        `;

        const marker = new google.maps.marker.AdvancedMarkerElement({
            position: {
                lat: outbreak.location.coordinates[0],
                lng: outbreak.location.coordinates[1]
            },
            map: this.map,
            content: markerElement,
            title: outbreak.name
        });

        // Add click listener for info window
        marker.addListener('click', () => {
            this.showOutbreakDetails(outbreak);
        });

        // Add hover effects
        markerElement.addEventListener('mouseenter', () => {
            markerElement.classList.add('hover');
        });

        markerElement.addEventListener('mouseleave', () => {
            markerElement.classList.remove('hover');
        });

        return marker;
    }

    showOutbreakDetails(outbreak) {
        const category = this.categoryData.categories.find(cat => cat.id === outbreak.category);
        const severity = this.categoryData.severity_levels.find(level => level.level === outbreak.severity);
        
        const infoWindow = new google.maps.InfoWindow({
            content: `
                <div class="outbreak-info-window">
                    <div class="info-header">
                        <h3>${outbreak.name}</h3>
                        <span class="severity-badge severity-${outbreak.severity}">
                            ${severity?.name || 'Unknown'}
                        </span>
                    </div>
                    <div class="info-content">
                        <div class="info-row">
                            <strong>Location:</strong> ${outbreak.location.city}, ${outbreak.location.country}
                        </div>
                        <div class="info-row">
                            <strong>Category:</strong> ${category?.name || outbreak.category}
                        </div>
                        <div class="info-row">
                            <strong>Cases:</strong> ${outbreak.cases.toLocaleString()}
                        </div>
                        <div class="info-row">
                            <strong>Deaths:</strong> ${outbreak.deaths.toLocaleString()}
                        </div>
                        <div class="info-row">
                            <strong>Status:</strong> <span class="status-${outbreak.status}">${outbreak.status}</span>
                        </div>
                        <div class="info-row">
                            <strong>Last Updated:</strong> ${new Date(outbreak.last_updated).toLocaleDateString()}
                        </div>
                        <div class="info-description">
                            ${outbreak.description}
                        </div>
                    </div>
                </div>
            `,
            maxWidth: 400
        });

        infoWindow.open(this.map, this.markers.find(m => 
            m.position.lat === outbreak.location.coordinates[0] &&
            m.position.lng === outbreak.location.coordinates[1]
        ));
    }

    getFilteredOutbreaks() {
        return this.outbreakData.outbreaks.filter(outbreak => {
            // Category filter
            if (!this.filters.categories.has(outbreak.category)) return false;
            
            // Severity filter
            if (!this.filters.severity.includes(outbreak.severity)) return false;
            
            // Status filter
            if (!this.filters.status.has(outbreak.status)) return false;
            
            // Date range filter
            if (this.filters.dateRange.start && this.filters.dateRange.end) {
                const outbreakDate = new Date(outbreak.date);
                if (outbreakDate < this.filters.dateRange.start || outbreakDate > this.filters.dateRange.end) {
                    return false;
                }
            }
            
            return true;
        });
    }

    setupEventListeners() {
        // Real-time toggle
        const realTimeToggle = document.getElementById('realTimeToggle');
        if (realTimeToggle) {
            realTimeToggle.addEventListener('click', () => {
                this.toggleRealTimeUpdates();
            });
        }

        // Filter toggle
        const filterToggle = document.getElementById('filterToggle');
        if (filterToggle) {
            filterToggle.addEventListener('click', () => {
                this.toggleFilterPanel();
            });
        }

        // Category filters
        document.querySelectorAll('.category-filter').forEach(filter => {
            filter.addEventListener('change', (e) => {
                this.updateCategoryFilter(e.target.value, e.target.checked);
            });
        });

        // Severity filters
        document.querySelectorAll('.severity-filter').forEach(filter => {
            filter.addEventListener('change', (e) => {
                this.updateSeverityFilter(parseInt(e.target.value), e.target.checked);
            });
        });

        // Search functionality
        const searchInput = document.getElementById('outbreakSearch');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchOutbreaks(e.target.value);
            });
        }

        // Date range picker
        const dateRangePicker = document.getElementById('dateRangePicker');
        if (dateRangePicker) {
            dateRangePicker.addEventListener('change', (e) => {
                this.updateDateRange(e.target.value);
            });
        }
    }

    updateCategoryFilter(category, checked) {
        if (checked) {
            this.filters.categories.add(category);
        } else {
            this.filters.categories.delete(category);
        }
        this.renderOutbreaks();
    }

    updateSeverityFilter(severity, checked) {
        if (checked) {
            if (!this.filters.severity.includes(severity)) {
                this.filters.severity.push(severity);
            }
        } else {
            this.filters.severity = this.filters.severity.filter(s => s !== severity);
        }
        this.renderOutbreaks();
    }

    searchOutbreaks(query) {
        if (!query.trim()) {
            this.renderOutbreaks();
            return;
        }

        const searchTerm = query.toLowerCase();
        this.clearMarkers();
        
        const filteredOutbreaks = this.outbreakData.outbreaks.filter(outbreak =>
            outbreak.name.toLowerCase().includes(searchTerm) ||
            outbreak.location.country.toLowerCase().includes(searchTerm) ||
            outbreak.location.city.toLowerCase().includes(searchTerm) ||
            outbreak.category.toLowerCase().includes(searchTerm)
        );

        filteredOutbreaks.forEach(outbreak => {
            const marker = this.createOutbreakMarker(outbreak);
            this.markers.push(marker);
        });

        this.updateStatistics(filteredOutbreaks);
    }

    updateStatistics(outbreaks = null) {
        const data = outbreaks || this.getFilteredOutbreaks();
        const summary = {
            total_outbreaks: data.length,
            active_cases: data.reduce((sum, outbreak) => sum + outbreak.cases, 0),
            total_deaths: data.reduce((sum, outbreak) => sum + outbreak.deaths, 0),
            countries_affected: new Set(data.map(o => o.location.country)).size,
            grade_3_emergencies: data.filter(o => o.severity === 3).length,
            grade_2_emergencies: data.filter(o => o.severity === 2).length,
            grade_1_emergencies: data.filter(o => o.severity === 1).length
        };

        this.updateStatisticsDisplay(summary);
    }

    updateStatisticsDisplay(summary) {
        const elements = {
            'total-outbreaks': summary.total_outbreaks,
            'active-cases': summary.active_cases.toLocaleString(),
            'total-deaths': summary.total_deaths.toLocaleString(),
            'countries-affected': summary.countries_affected,
            'grade-3-count': summary.grade_3_emergencies,
            'grade-2-count': summary.grade_2_emergencies,
            'grade-1-count': summary.grade_1_emergencies
        };

        Object.entries(elements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value;
                this.animateValueChange(element);
            }
        });
    }

    updateRecentAlerts() {
        const activeOutbreaks = this.outbreakData.outbreaks
            .filter(outbreak => outbreak.status === 'active' && outbreak.severity >= 2)
            .sort((a, b) => new Date(b.last_updated) - new Date(a.last_updated))
            .slice(0, 5);

        const alertsContainer = document.getElementById('recent-alerts');
        if (alertsContainer) {
            alertsContainer.innerHTML = activeOutbreaks.map(outbreak => `
                <div class="alert-item">
                    <div class="alert-severity severity-${outbreak.severity}"></div>
                    <div class="alert-content">
                        <h4>${outbreak.name}</h4>
                        <p>${outbreak.location.country} • ${outbreak.cases} cases</p>
                        <small>${new Date(outbreak.last_updated).toLocaleDateString()}</small>
                    </div>
                </div>
            `).join('');
        }
    }

    toggleRealTimeUpdates() {
        this.isRealTimeActive = !this.isRealTimeActive;
        const toggle = document.getElementById('realTimeToggle');
        
        if (this.isRealTimeActive) {
            toggle.classList.add('active');
            this.startRealTimeUpdates();
        } else {
            toggle.classList.remove('active');
            this.stopRealTimeUpdates();
        }
    }

    startRealTimeUpdates() {
        if (this.updateInterval) return;
        
        this.updateInterval = setInterval(() => {
            this.simulateDataUpdate();
        }, 30000); // Update every 30 seconds
    }

    stopRealTimeUpdates() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
            this.updateInterval = null;
        }
    }

    simulateDataUpdate() {
        // Simulate small changes in case numbers
        this.outbreakData.outbreaks.forEach(outbreak => {
            if (outbreak.status === 'active' && Math.random() > 0.7) {
                const change = Math.floor(Math.random() * 20) - 10;
                outbreak.cases = Math.max(0, outbreak.cases + change);
                outbreak.last_updated = new Date().toISOString();
            }
        });

        this.renderOutbreaks();
        this.showUpdateNotification();
    }

    showUpdateNotification() {
        const notification = document.createElement('div');
        notification.className = 'update-notification';
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-icon">📊</span>
                <span class="notification-text">Data updated</span>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    clearMarkers() {
        this.markers.forEach(marker => {
            marker.map = null;
        });
        this.markers = [];
    }

    animateValueChange(element) {
        element.classList.add('value-updated');
        setTimeout(() => {
            element.classList.remove('value-updated');
        }, 1000);
    }

    initializeAnimations() {
        // Initialize Anime.js animations
        if (typeof anime !== 'undefined') {
            // Stagger animation for statistics cards
            anime({
                targets: '.stat-card',
                translateY: [20, 0],
                opacity: [0, 1],
                delay: anime.stagger(100),
                duration: 800,
                easing: 'easeOutQuart'
            });

            // Floating animation for map controls
            anime({
                targets: '.map-control',
                translateY: [-2, 2],
                duration: 2000,
                direction: 'alternate',
                loop: true,
                easing: 'easeInOutSine'
            });
        }
    }

    generateMockOutbreakData() {
        return {
            outbreaks: [
                {
                    id: "MOCK-001",
                    name: "Influenza A Outbreak",
                    category: "viral",
                    severity: 2,
                    location: {
                        country: "United States",
                        region: "North America",
                        coordinates: [39.8283, -98.5795],
                        city: "Multiple States"
                    },
                    date: "2025-12-01",
                    cases: 1250,
                    deaths: 15,
                    status: "active",
                    description: "Seasonal influenza outbreak with increased activity",
                    transmission: "airborne",
                    who_response: "Grade 2 Emergency",
                    last_updated: new Date().toISOString()
                }
            ],
            summary: {
                total_outbreaks: 1,
                active_cases: 1250,
                total_deaths: 15,
                countries_affected: 1,
                grade_3_emergencies: 0,
                grade_2_emergencies: 1,
                grade_1_emergencies: 0
            }
        };
    }

    generateMockCategoryData() {
        return {
            categories: [
                {
                    id: "viral",
                    name: "Viral Infections",
                    description: "Diseases caused by viruses",
                    icon: "🦠",
                    color: "#c48a8a"
                }
            ],
            severity_levels: [
                {
                    level: 1,
                    name: "Limited Response",
                    color: "#9caf88"
                },
                {
                    level: 2,
                    name: "Moderate Response",
                    color: "#d4a574"
                },
                {
                    level: 3,
                    name: "Major Response",
                    color: "#c48a8a"
                }
            ]
        };
    }
}

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Load Google Maps API
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=YOUR_API_KEY&callback=initializeApp&libraries=marker`;
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
});

// Global callback for Google Maps
window.initializeApp = function() {
    window.diseaseMonitor = new DiseaseOutbreakMonitor();
};
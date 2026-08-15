/* ==========================================================================
   GINIGATHHENA INTERACTIVE GEO-PORTAL — Spatial Layer Engine
   --------------------------------------------------------------------------
   Powers the "Spatial Layers" panel with a real Leaflet.js map:
     - Waterfalls & Basins  (rivers + waterfall points)
     - Tea Estates Boundary (polygon overlays)
     - Hydropower Reservoirs (markers with popups)
     - Trekking & Hiking Trails (route lines)

   All geographic data below is stored as GeoJSON. The coordinates are
   REALISTIC SAMPLE DATA modelled on the actual geography around
   Ginigathhena, Sri Lanka (approx. 6.9833°N, 80.4833°E) — swap the
   `SAMPLE_GEOJSON` object for real survey / open GIS data when available.
   Each section below is clearly marked for that replacement.
   ========================================================================== */

(function () {
    'use strict';

    /* ----------------------------------------------------------------------
       1. MAP BOOTSTRAP
       ---------------------------------------------------------------------- */
    var GINIGATHHENA_CENTER = [6.9833, 80.4833]; // Town centre (lat, lng)

    var map = L.map('geoportal-map', {
        zoomControl: false,     // custom-positioned zoom control added below
        attributionControl: true,
        scrollWheelZoom: true,
    }).setView(GINIGATHHENA_CENTER, 13);

    // Zoom control moved to the top-right so it never overlaps the
    // "GIS LIVE LAYER ACTIVE" badge that sits top-left.
    L.control.zoom({ position: 'topright' }).addTo(map);

    // Standard OpenStreetMap basemap, rendered dark via a CSS color-invert
    // filter (applied to the tile pane only, in style.css) — this keeps
    // the rich road-shield colours, forest greens, and place labels from
    // standard OSM cartography while giving it the dark dashboard look.
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        subdomains: 'abc',
        maxZoom: 19,
        minZoom: 10,
    }).addTo(map);

    // Ginigathhena town location marker (kept from the original design intent)
    var townIcon = L.divIcon({
        className: 'gis-town-marker',
        html: '<i class="fa-solid fa-location-dot"></i>',
        iconSize: [24, 24],
        iconAnchor: [12, 24],
        popupAnchor: [0, -22],
    });
    L.marker(GINIGATHHENA_CENTER, { icon: townIcon, zIndexOffset: 1000 })
        .addTo(map)
        .bindPopup('<strong>Ginigathhena</strong><br>Central Province, Sri Lanka<br>Elevation: 680m');

    /* ----------------------------------------------------------------------
       2. SAMPLE GEOJSON DATA
       Replace each FeatureCollection's `features` array with real datasets
       (e.g. from the Survey Department of Sri Lanka, OpenStreetMap extracts,
       or CEB/Mahaweli Authority reservoir records) when available. The
       structure (FeatureCollection -> Feature -> geometry/properties) should
       stay the same so the layer-building functions below keep working.
       ---------------------------------------------------------------------- */
    var SAMPLE_GEOJSON = {

        // --- Layer 1: Waterfalls & Basins (rivers + waterfall points) -----
        water: {
            type: 'FeatureCollection',
            features: [
                {
                    type: 'Feature',
                    properties: { name: 'Aberdeen Falls', kind: 'waterfall', info: '98m waterfall on the Maskeliya Oya, near Ginigathhena.' },
                    geometry: { type: 'Point', coordinates: [80.4695, 6.9958] }
                },
                {
                    type: 'Feature',
                    properties: { name: 'Laxapana Falls', kind: 'waterfall', info: '126m waterfall feeding the Laxapana hydro complex.' },
                    geometry: { type: 'Point', coordinates: [80.4588, 6.9807] }
                },
                {
                    type: 'Feature',
                    properties: { name: 'Maskeliya Oya', kind: 'river', info: 'Major tributary flowing toward the Laxapana hydro complex.' },
                    geometry: {
                        type: 'LineString',
                        coordinates: [
                            [80.4920, 7.0080], [80.4830, 7.0010], [80.4770, 6.9950],
                            [80.4720, 6.9900], [80.4695, 6.9958], [80.4650, 6.9860],
                            [80.4600, 6.9820], [80.4588, 6.9807]
                        ]
                    }
                },
                {
                    type: 'Feature',
                    properties: { name: 'Kehelgamu Oya', kind: 'river', info: 'Confluence river passing through the Ginigathhena valley.' },
                    geometry: {
                        type: 'LineString',
                        coordinates: [
                            [80.5150, 6.9700], [80.5050, 6.9720], [80.4950, 6.9760],
                            [80.4870, 6.9790], [80.4790, 6.9800], [80.4700, 6.9790],
                            [80.4610, 6.9780], [80.4560, 6.9760]
                        ]
                    }
                },
                {
                    type: 'Feature',
                    properties: { name: 'Ginigathhena Catchment Basin', kind: 'basin', info: 'Approximate rainfall catchment / drainage basin boundary feeding local reservoirs.' },
                    geometry: {
                        type: 'Polygon',
                        coordinates: [[
                            [80.5250, 6.9550], [80.5100, 6.9500], [80.4900, 6.9520],
                            [80.4700, 6.9600], [80.4550, 6.9750], [80.4520, 6.9900],
                            [80.4600, 7.0050], [80.4800, 7.0130], [80.5000, 7.0080],
                            [80.5180, 6.9950], [80.5280, 6.9780], [80.5250, 6.9550]
                        ]]
                    }
                }
            ]
        },

        // --- Layer 2: Tea Estates Boundary (polygon overlays) -------------
        tea: {
            type: 'FeatureCollection',
            features: [
                {
                    type: 'Feature',
                    properties: { name: 'Ginigathhena Tea Estate', info: 'High-altitude Ceylon tea plantation surrounding the town centre.' },
                    geometry: {
                        type: 'Polygon',
                        coordinates: [[
                            [80.4880, 6.9880], [80.4950, 6.9860], [80.5010, 6.9800],
                            [80.4990, 6.9740], [80.4900, 6.9720], [80.4820, 6.9760],
                            [80.4800, 6.9830], [80.4880, 6.9880]
                        ]]
                    }
                },
                {
                    type: 'Feature',
                    properties: { name: 'Norwood Estate', info: 'Established tea estate along the A7 highway corridor.' },
                    geometry: {
                        type: 'Polygon',
                        coordinates: [[
                            [80.4700, 6.9700], [80.4770, 6.9670], [80.4820, 6.9600],
                            [80.4780, 6.9540], [80.4690, 6.9550], [80.4630, 6.9610],
                            [80.4650, 6.9670], [80.4700, 6.9700]
                        ]]
                    }
                },
                {
                    type: 'Feature',
                    properties: { name: 'Bogawana Estate', info: 'Mid-elevation tea gardens on the slopes above the Kehelgamu Oya.' },
                    geometry: {
                        type: 'Polygon',
                        coordinates: [[
                            [80.5000, 6.9650], [80.5080, 6.9620], [80.5120, 6.9550],
                            [80.5060, 6.9490], [80.4970, 6.9500], [80.4930, 6.9570],
                            [80.4960, 6.9620], [80.5000, 6.9650]
                        ]]
                    }
                }
            ]
        },

        // --- Layer 3: Hydropower Reservoirs (markers with info popups) ----
        hydro: {
            type: 'FeatureCollection',
            features: [
                {
                    type: 'Feature',
                    properties: {
                        name: 'Old Laxapana Reservoir',
                        info: 'Feeds the Old Laxapana Power Station (commissioned 1950, ~50MW). Part of the historic Laxapana hydro complex.'
                    },
                    geometry: { type: 'Point', coordinates: [80.4555, 6.9770] }
                },
                {
                    type: 'Feature',
                    properties: {
                        name: 'New Laxapana Reservoir',
                        info: 'Supplies the New Laxapana Power Station (commissioned 1974, ~100MW installed capacity).'
                    },
                    geometry: { type: 'Point', coordinates: [80.4500, 6.9700] }
                },
                {
                    type: 'Feature',
                    properties: {
                        name: 'Canyon Hydro Reservoir',
                        info: 'Small headworks reservoir regulating flow into the Laxapana canal system.'
                    },
                    geometry: { type: 'Point', coordinates: [80.4650, 6.9930] }
                }
            ]
        },

        // --- Layer 4: Trekking & Hiking Trails (route lines) --------------
        trails: {
            type: 'FeatureCollection',
            features: [
                {
                    type: 'Feature',
                    properties: { name: 'Aberdeen Falls Trail', info: 'Popular ~2.5km hiking route through tea estates to the falls viewpoint.' },
                    geometry: {
                        type: 'LineString',
                        coordinates: [
                            [80.4833, 6.9833], [80.4790, 6.9870], [80.4745, 6.9910],
                            [80.4710, 6.9940], [80.4695, 6.9958]
                        ]
                    }
                },
                {
                    type: 'Feature',
                    properties: { name: 'Laxapana Falls Trail', info: 'Scenic ridge-line trail descending toward the Laxapana gorge.' },
                    geometry: {
                        type: 'LineString',
                        coordinates: [
                            [80.4833, 6.9833], [80.4770, 6.9820], [80.4700, 6.9815],
                            [80.4640, 6.9810], [80.4588, 6.9807]
                        ]
                    }
                },
                {
                    type: 'Feature',
                    properties: { name: 'Bomburu Ella Ridge Trail', info: 'Moderate ridge trail with panoramic highland views.' },
                    geometry: {
                        type: 'LineString',
                        coordinates: [
                            [80.4900, 6.9750], [80.4950, 6.9700], [80.5010, 6.9660],
                            [80.5060, 6.9610]
                        ]
                    }
                }
            ]
        }
    };

    /* ----------------------------------------------------------------------
       3. LAYER FACTORY — one small builder per GIS layer type, so styling
          and popup logic stays modular and non-duplicated.
       ---------------------------------------------------------------------- */

    function popupHtml(props) {
        if (!props || !props.name) return '';
        var body = '<strong>' + props.name + '</strong>';
        if (props.info) body += '<br>' + props.info;
        return body;
    }

    // Waterfalls (points, blue) + rivers (lines, blue) + basin (polygon, faint blue)
    function buildWaterLayer(data) {
        return L.geoJSON(data, {
            style: function (feature) {
                if (feature.geometry.type === 'Polygon') {
                    return { color: '#38BDF8', weight: 1.5, opacity: 0.6, fillColor: '#38BDF8', fillOpacity: 0.08, dashArray: '4 4' };
                }
                if (feature.geometry.type === 'LineString') {
                    return { color: '#38BDF8', weight: 3, opacity: 0.9 };
                }
                return {};
            },
            pointToLayer: function (feature, latlng) {
                return L.circleMarker(latlng, {
                    radius: 6, color: '#0EA5E9', weight: 2, fillColor: '#7DD3FC', fillOpacity: 0.9
                });
            },
            onEachFeature: function (feature, layer) {
                var html = popupHtml(feature.properties);
                if (html) layer.bindPopup(html);
            }
        });
    }

    // Tea estate boundaries (transparent green polygons with visible borders)
    function buildTeaLayer(data) {
        return L.geoJSON(data, {
            style: function () {
                return { color: '#10B981', weight: 2, opacity: 0.9, fillColor: '#00FF87', fillOpacity: 0.15 };
            },
            onEachFeature: function (feature, layer) {
                var html = popupHtml(feature.properties);
                if (html) layer.bindPopup(html);
            }
        });
    }

    // Hydropower reservoirs (amber markers with info popups)
    function buildHydroLayer(data) {
        var hydroIcon = L.divIcon({
            className: 'gis-hydro-marker',
            html: '<i class="fa-solid fa-bolt"></i>',
            iconSize: [22, 22],
            iconAnchor: [11, 20],
            popupAnchor: [0, -18],
        });
        return L.geoJSON(data, {
            pointToLayer: function (feature, latlng) {
                return L.marker(latlng, { icon: hydroIcon });
            },
            onEachFeature: function (feature, layer) {
                var html = popupHtml(feature.properties);
                if (html) layer.bindPopup(html);
            }
        });
    }

    // Trekking / hiking trails (dashed orange lines — visually distinct from roads)
    function buildTrailsLayer(data) {
        return L.geoJSON(data, {
            style: function () {
                return { color: '#FB923C', weight: 3, opacity: 0.95, dashArray: '2 8', lineCap: 'round' };
            },
            onEachFeature: function (feature, layer) {
                var html = popupHtml(feature.properties);
                if (html) layer.bindPopup(html);
            }
        });
    }

    /* ----------------------------------------------------------------------
       4. LAYER REGISTRY — single source of truth mapping each toggle's
          data-layer key to its Leaflet layer group and source GeoJSON.
       ---------------------------------------------------------------------- */
    var layerRegistry = {
        water:  { group: buildWaterLayer(SAMPLE_GEOJSON.water),   data: SAMPLE_GEOJSON.water,   label: 'Waterfalls & Basins' },
        tea:    { group: buildTeaLayer(SAMPLE_GEOJSON.tea),       data: SAMPLE_GEOJSON.tea,     label: 'Tea Estates Boundary' },
        hydro:  { group: buildHydroLayer(SAMPLE_GEOJSON.hydro),   data: SAMPLE_GEOJSON.hydro,   label: 'Hydropower Reservoirs' },
        trails: { group: buildTrailsLayer(SAMPLE_GEOJSON.trails), data: SAMPLE_GEOJSON.trails,  label: 'Trekking & Hiking Trails' }
    };

    // Initial visibility mirrors the checkboxes already marked "checked" in the HTML.
    Object.keys(layerRegistry).forEach(function (key) {
        var checkbox = document.querySelector('[data-layer="' + key + '"]');
        if (checkbox && checkbox.checked) {
            layerRegistry[key].group.addTo(map);
        }
    });

    /* ----------------------------------------------------------------------
       5. TOGGLE WIRING — each checkbox independently adds/removes its
          Leaflet layer group. Multiple layers can be active simultaneously,
          and layers stay correctly georeferenced through pan/zoom because
          Leaflet re-projects vector layers automatically.
       ---------------------------------------------------------------------- */
    Object.keys(layerRegistry).forEach(function (key) {
        var checkbox = document.querySelector('[data-layer="' + key + '"]');
        if (!checkbox) return;
        checkbox.addEventListener('change', function () {
            var entry = layerRegistry[key];
            var listItem = checkbox.closest('.layer-item');
            if (checkbox.checked) {
                entry.group.addTo(map);
                if (listItem) listItem.classList.add('active');
            } else {
                map.removeLayer(entry.group);
                if (listItem) listItem.classList.remove('active');
            }
        });
    });

    /* ----------------------------------------------------------------------
       6. LEGEND CONTROL
       ---------------------------------------------------------------------- */
    var legend = L.control({ position: 'bottomright' });
    legend.onAdd = function () {
        var div = L.DomUtil.create('div', 'gis-legend');
        div.innerHTML =
            '<div class="gis-legend-title">Map Legend</div>' +
            '<div class="gis-legend-row"><span class="legend-swatch swatch-water"></span> Waterfalls & Basins</div>' +
            '<div class="gis-legend-row"><span class="legend-swatch swatch-tea"></span> Tea Estates</div>' +
            '<div class="gis-legend-row"><span class="legend-swatch swatch-hydro"></span> Hydropower Reservoirs</div>' +
            '<div class="gis-legend-row"><span class="legend-swatch swatch-trail"></span> Trekking Trails</div>';
        L.DomEvent.disableClickPropagation(div);
        return div;
    };
    legend.addTo(map);

    /* ----------------------------------------------------------------------
       7. DOWNLOAD SPATIAL GEOJSON — exports whichever layers are currently
          switched ON as a single valid .geojson FeatureCollection.
       ---------------------------------------------------------------------- */
    function showToast(message) {
        var mapFrame = document.querySelector('.map-frame');
        if (!mapFrame) return;
        var toast = document.createElement('div');
        toast.className = 'gis-toast';
        toast.textContent = message;
        mapFrame.appendChild(toast);
        setTimeout(function () { toast.remove(); }, 2600);
    }

    var downloadBtn = document.getElementById('download-geojson-btn');
    if (downloadBtn) {
        downloadBtn.addEventListener('click', function () {
            var activeFeatures = [];
            var activeLabels = [];

            Object.keys(layerRegistry).forEach(function (key) {
                var checkbox = document.querySelector('[data-layer="' + key + '"]');
                if (checkbox && checkbox.checked) {
                    activeFeatures = activeFeatures.concat(layerRegistry[key].data.features);
                    activeLabels.push(layerRegistry[key].label);
                }
            });

            if (activeFeatures.length === 0) {
                showToast('No spatial layers are active — switch on a layer first.');
                return;
            }

            var featureCollection = {
                type: 'FeatureCollection',
                name: 'ginigathhena_spatial_layers',
                properties: {
                    generated: new Date().toISOString(),
                    source: 'Ginigathhena Interactive Geo-Portal',
                    included_layers: activeLabels
                },
                features: activeFeatures
            };

            var blob = new Blob([JSON.stringify(featureCollection, null, 2)], { type: 'application/geo+json' });
            var url = URL.createObjectURL(blob);
            var link = document.createElement('a');
            link.href = url;
            link.download = 'ginigathhena-spatial-layers.geojson';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            showToast('Downloaded ' + activeFeatures.length + ' features from ' + activeLabels.length + ' layer(s).');
        });
    }

    /* ----------------------------------------------------------------------
       8. WATERSHED CATCHMENT PROGRESS BAR
          Keeps the fill width and label in sync from a single value, so the
          figure can later be wired to a live data feed without touching the
          markup — just update WATERSHED_FILL_PERCENT below.
       ---------------------------------------------------------------------- */
    var WATERSHED_FILL_PERCENT = 88;
    var fillEl = document.getElementById('watershed-progress-fill');
    var labelEl = document.getElementById('watershed-progress-label');
    if (fillEl) fillEl.style.width = WATERSHED_FILL_PERCENT + '%';
    if (labelEl) labelEl.textContent = WATERSHED_FILL_PERCENT + '% Annual Rainfall Catchment';

    /* ----------------------------------------------------------------------
       9. Keep the map correctly sized if the layout shifts (e.g. responsive
          breakpoints resizing the sidebar/map grid).
       ---------------------------------------------------------------------- */
    window.addEventListener('resize', function () {
        map.invalidateSize();
    });

})();

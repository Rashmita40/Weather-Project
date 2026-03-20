import { useState, useEffect, useRef } from 'react';
import { MapPin, Layers, X, Navigation, Thermometer, Wind, Eye } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const EmbeddedWeatherMap = ({ weather, onClose }) => {
  const [layer, setLayer] = useState('temperature');
  const [isLoading, setIsLoading] = useState(true);
  const [mapInstance, setMapInstance] = useState(null);
  const [showControls, setShowControls] = useState(true);
  const mapContainerRef = useRef(null);

  if (!weather || !weather.coord) {
    console.error('EmbeddedWeatherMap: Missing weather data or coordinates', weather);
    return null;
  }

  const { coord, name, main, wind, weather: weatherData } = weather;
  const lat = coord.lat || coord.latitude;
  const lon = coord.lon || coord.longitude;
  const condition = weatherData[0]?.main || 'Clear';

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstance) return;

    try {
      const map = L.map(mapContainerRef.current, {
        center: [lat, lon],
        zoom: 8,
        zoomControl: false,
      });

      // Add base tile layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(map);

      // Add weather marker
      const marker = L.marker([lat, lon]).addTo(map);
      marker.bindPopup(`
        <div class="p-2">
          <h3 class="font-bold text-lg">${name}</h3>
          <p class="text-sm">${Math.round(main.temp)}°C</p>
          <p class="text-sm capitalize">${condition}</p>
        </div>
      `).openPopup();

      setMapInstance(map);
      setIsLoading(false);

      return () => {
        map.remove();
      };
    } catch (error) {
      console.error('Error initializing map:', error);
      setIsLoading(false);
    }
  }, [lat, lon, name, main.temp, condition]);

  // Layer switching functionality
  const switchLayer = (newLayer) => {
    if (!mapInstance) return;
    
    setLayer(newLayer);
    
    // Clear existing layers
    mapInstance.eachLayer((layer) => {
      if (layer instanceof L.TileLayer && layer.options.layerType) {
        mapInstance.removeLayer(layer);
      }
    });

    // Add new layer based on selection
    switch (newLayer) {
      case 'temperature':
        // Temperature overlay would require a weather API service
        break;
      case 'wind':
        // Wind flow visualization
        break;
      case 'satellite':
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
          attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community',
          layerType: 'satellite'
        }).addTo(mapInstance);
        break;
      default:
        break;
    }
  };

  // Add weather data markers
  useEffect(() => {
    if (!mapInstance) return;

    // Add wind direction indicator
    const windDirection = L.circleMarker([lat, lon], {
      radius: 20,
      color: '#4ade80',
      fillColor: '#4ade80',
      fillOpacity: 0.3,
      weight: 2
    }).addTo(mapInstance);

    windDirection.bindTooltip(`
      <div class="text-sm">
        <div>Wind: ${wind.speed} m/s</div>
        <div>Direction: ${wind.deg || 'N/A'}°</div>
      </div>
    `);

    // Add temperature indicator
    const tempIndicator = L.circleMarker([lat + 0.1, lon], {
      radius: 15,
      color: '#f87171',
      fillColor: '#f87171',
      fillOpacity: 0.3,
      weight: 2
    }).addTo(mapInstance);

    tempIndicator.bindTooltip(`
      <div class="text-sm">
        <div>Temp: ${Math.round(main.temp)}°C</div>
        <div>Feels like: ${Math.round(main.feels_like)}°C</div>
      </div>
    `);

    // Add humidity indicator
    const humidityIndicator = L.circleMarker([lat - 0.1, lon], {
      radius: 15,
      color: '#60a5fa',
      fillColor: '#60a5fa',
      fillOpacity: 0.3,
      weight: 2
    }).addTo(mapInstance);

    humidityIndicator.bindTooltip(`
      <div class="text-sm">
        <div>Humidity: ${main.humidity}%</div>
        <div>Pressure: ${main.pressure} hPa</div>
      </div>
    `);

  }, [mapInstance, lat, lon, wind.speed, wind.deg, main.temp, main.feels_like, main.humidity, main.pressure]);

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-white/90 backdrop-blur-md rounded-2xl p-8 text-center shadow-2xl">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-700 font-medium">Loading weather map...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="relative w-full max-w-6xl h-full max-h-[90vh] bg-gray-900 rounded-2xl overflow-hidden shadow-2xl">
        
        {/* Header */}
        <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-gray-900/90 to-transparent p-4 z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">
                <Navigation className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Weather Map</h2>
                <p className="text-sm text-gray-300">{name} • {lat.toFixed(4)}°, {lon.toFixed(4)}°</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowControls(!showControls)}
                className="px-3 py-2 bg-gray-800/50 backdrop-blur-sm rounded-lg text-white hover:bg-gray-700/50 transition-colors"
              >
                {showControls ? 'Hide Controls' : 'Show Controls'}
              </button>
              <button
                onClick={onClose}
                className="p-2 bg-red-500/20 backdrop-blur-sm rounded-lg text-white hover:bg-red-500/30 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Map Container */}
        <div 
          ref={mapContainerRef} 
          className="w-full h-full"
          style={{ height: '100%' }}
        />

        {/* Weather Data Tooltip */}
        <div className="absolute top-20 right-4 bg-gray-800/90 backdrop-blur-md rounded-xl p-4 text-white z-10">
          <h3 className="font-bold mb-2 flex items-center gap-2">
            <Eye className="w-4 h-4" />
            Current Conditions
          </h3>
          <div className="space-y-1 text-sm">
            <div className="flex items-center gap-2">
              <Wind className="w-3 h-3 text-green-400" />
              <span>Wind: {wind.speed} m/s</span>
            </div>
            <div className="flex items-center gap-2">
              <Thermometer className="w-3 h-3 text-red-400" />
              <span>Humidity: {main.humidity}%</span>
            </div>
            <div className="text-xs text-gray-300 mt-2">
              Temp: {Math.round(main.temp)}°C
            </div>
          </div>
        </div>

        {/* Layer Controls */}
        {showControls && (
          <div className="absolute bottom-4 left-4 bg-gray-800/90 backdrop-blur-md rounded-xl p-4 z-10">
            <h3 className="text-white font-bold mb-3 flex items-center gap-2">
              <Layers className="w-4 h-4" />
              Map Layers
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => switchLayer('temperature')}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  layer === 'temperature'
                    ? 'bg-red-500 text-white shadow-lg'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                Temperature
              </button>
              <button
                onClick={() => switchLayer('wind')}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  layer === 'wind'
                    ? 'bg-green-500 text-white shadow-lg'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                Wind Flow
              </button>
              <button
                onClick={() => switchLayer('satellite')}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all col-span-2 ${
                  layer === 'satellite'
                    ? 'bg-blue-500 text-white shadow-lg'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                Satellite View
              </button>
            </div>
          </div>
        )}

        {/* Legend */}
        <div className="absolute bottom-4 right-4 bg-gray-800/90 backdrop-blur-md rounded-xl p-3 z-10">
          <div className="text-xs text-gray-300 space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span>Wind Data</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span>Temperature</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span>Humidity</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmbeddedWeatherMap;
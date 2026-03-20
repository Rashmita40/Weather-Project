import { useState, useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { MapPin, Layers, X, Navigation, ExternalLink, Radar, Thermometer, Wind } from 'lucide-react';

// Mapbox access token (you should get your own from mapbox.com)
mapboxgl.accessToken = 'pk.eyJ1IjoibWFwYm94IiwiYSI6ImNpejY4M29iazA2Z2gycXA4N2pmbDZmangifQ.-g_vE53SD2WrJ6tFX7QHmA';

const WeatherMap = ({ weather, onClose }) => {
  const [layer, setLayer] = useState('radar');
  const [isLoading, setIsLoading] = useState(true);
  const [mapInstance, setMapInstance] = useState(null);
  const [showControls, setShowControls] = useState(true);
  const mapContainerRef = useRef(null);
  
  if (!weather || !weather.coord) {
    console.error('WeatherMap: Missing weather data or coordinates', weather);
    return null;
  }

  const { coord, name, main, wind: windData } = weather;
  const lat = coord.lat;
  const lon = coord.lon;
  const API_KEY = "2e0a5d979e860ec39518da754525fda2";
  
  console.log('WeatherMap: Rendering with coordinates:', { lat, lon, name });

  const layers = [
    { 
      id: 'radar', 
      name: 'Live Radar', 
      icon: <Radar className="w-4 h-4" />, 
      color: 'from-blue-500 to-cyan-500', 
      description: 'Real-time precipitation movement' 
    },
    { 
      id: 'heatmap', 
      name: 'Temperature', 
      icon: <Thermometer className="w-4 h-4" />, 
      color: 'from-red-500 to-orange-500', 
      description: 'Temperature distribution layers' 
    },
    { 
      id: 'wind', 
      name: 'Wind Flow', 
      icon: <Wind className="w-4 h-4" />, 
      color: 'from-green-500 to-teal-500', 
      description: 'Animated wind direction vectors' 
    },
    { 
      id: 'satellite', 
      name: 'Satellite', 
      icon: '🛰️', 
      color: 'from-gray-500 to-slate-500', 
      description: 'Satellite imagery view' 
    }
  ];

  // Initialize Mapbox map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstance) return;
    
    try {
      const map = new mapboxgl.Map({
        container: mapContainerRef.current,
        style: 'mapbox://styles/mapbox/dark-v11',
        center: [lon, lat],
        zoom: 8,
        attributionControl: false
      });
      
      // Add navigation controls
      map.addControl(new mapboxgl.NavigationControl(), 'top-right');
      
      // Add fullscreen control
      map.addControl(new mapboxgl.FullscreenControl(), 'top-right');
      
      // Add scale control
      map.addControl(new mapboxgl.ScaleControl());
      
      // Add geolocate control
      map.addControl(
        new mapboxgl.GeolocateControl({
          positionOptions: {
            enableHighAccuracy: true
          },
          trackUserLocation: true,
          showUserHeading: true
        }),
        'top-right'
      );
      
      map.on('load', () => {
        console.log('Map loaded successfully');
        setIsLoading(false);
        setMapInstance(map);
        
        // Add weather layers
        addWeatherLayers(map);
      });
      
      map.on('error', (e) => {
        console.error('Map error:', e);
        setIsLoading(false);
      });
      
      return () => {
        if (map) {
          map.remove();
        }
      };
    } catch (error) {
      console.error('Failed to initialize map:', error);
      setIsLoading(false);
    }
  }, [lat, lon]);

  // Add weather visualization layers
  const addWeatherLayers = (map) => {
    // Add marker for current location
    new mapboxgl.Marker({ color: '#3b82f6' })
      .setLngLat([lon, lat])
      .setPopup(new mapboxgl.Popup().setHTML(`<h3 class="font-bold">${name}</h3><p>${Math.round(main?.temp || 0)}°C</p>`))
      .addTo(map);
    
    // Add precipitation radar layer
    map.addSource('precipitation-radar', {
      type: 'raster',
      tiles: [`https://tile.openweathermap.org/map/precipitation_new/{z}/{x}/{y}.png?appid=${API_KEY}`],
      tileSize: 256
    });
    
    map.addLayer({
      id: 'precipitation-layer',
      type: 'raster',
      source: 'precipitation-radar',
      paint: { 'raster-opacity': 0.7 }
    });
    
    // Add temperature heatmap
    map.addSource('temperature-heatmap', {
      type: 'raster',
      tiles: [`https://tile.openweathermap.org/map/temp_new/{z}/{x}/{y}.png?appid=${API_KEY}`],
      tileSize: 256
    });
    
    map.addLayer({
      id: 'temperature-layer',
      type: 'raster',
      source: 'temperature-heatmap',
      paint: { 'raster-opacity': 0.6 }
    });
    
    // Add wind layer
    map.addSource('wind-layer', {
      type: 'raster',
      tiles: [`https://tile.openweathermap.org/map/wind_new/{z}/{x}/{y}.png?appid=${API_KEY}`],
      tileSize: 256
    });
    
    map.addLayer({
      id: 'wind-flow',
      type: 'raster',
      source: 'wind-layer',
      paint: { 'raster-opacity': 0.5 }
    });
    
    // Hide all layers initially except radar
    map.setLayoutProperty('temperature-layer', 'visibility', 'none');
    map.setLayoutProperty('wind-flow', 'visibility', 'none');
  };

  // Switch between weather layers
  const switchLayer = (layerId) => {
    if (!mapInstance) return;
    
    setLayer(layerId);
    
    const visibility = (id) => layerId === id ? 'visible' : 'none';
    
    mapInstance.setLayoutProperty('precipitation-layer', 'visibility', visibility('radar'));
    mapInstance.setLayoutProperty('temperature-layer', 'visibility', visibility('heatmap'));
    mapInstance.setLayoutProperty('wind-flow', 'visibility', visibility('wind'));
    
    // Toggle satellite view
    if (layerId === 'satellite') {
      mapInstance.setStyle('mapbox://styles/mapbox/satellite-v9');
    } else {
      mapInstance.setStyle('mapbox://styles/mapbox/dark-v11');
    }
  };

  // Get external map URL
  const getExternalMapUrl = () => {
    return `https://www.windy.com/${lat}/${lon}?rain,${lat},${lon},8`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 md:p-4 bg-black/90 backdrop-blur-md">
      <div className="relative w-full max-w-7xl h-[95vh] bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl shadow-2xl overflow-hidden animate-slide-up border border-white/20">
        {/* Header */}
        <div className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between p-4 bg-gradient-to-r from-slate-800/95 to-slate-900/95 backdrop-blur-md border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl">
              <MapPin className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">Advanced Weather Map</h3>
              <p className="text-sm text-gray-400">{name} • {lat.toFixed(4)}°, {lon.toFixed(4)}°</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowControls(!showControls)}
              className="px-3 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-white text-sm transition-colors"
            >
              {showControls ? 'Hide Controls' : 'Show Controls'}
            </button>
            <a
              href={getExternalMapUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 rounded-lg text-white text-sm transition-all"
            >
              <ExternalLink className="w-4 h-4" />
              <span className="hidden sm:inline">Open Detailed</span>
            </a>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>

        {/* Map Container */}
        <div className="relative w-full h-full pt-20 pb-32">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-900 z-20">
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 border-4 border-gradient-to-r from-blue-500 to-cyan-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-white/80 text-lg font-medium">Loading Advanced Weather Map</p>
                <p className="text-white/60 text-sm mt-2">Initializing Mapbox GL JS with weather layers...</p>
              </div>
            </div>
          )}
          
          <div 
            ref={mapContainerRef} 
            className="w-full h-full rounded-b-2xl overflow-hidden"
            style={{ minHeight: '400px' }}
          />
          
          {/* Current weather info overlay */}
          <div className="absolute top-4 right-4 z-10 bg-black/70 backdrop-blur-md rounded-xl p-4 text-white max-w-xs">
            <h4 className="font-bold text-lg mb-2">{name}</h4>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span>🌡️ Temperature:</span>
                <span className="font-medium">{Math.round(main?.temp || 0)}°C</span>
              </div>
              <div className="flex justify-between">
                <span>💨 Wind:</span>
                <span className="font-medium">{Math.round(windData?.speed || 0)} m/s</span>
              </div>
              <div className="flex justify-between">
                <span>💧 Humidity:</span>
                <span className="font-medium">{main?.humidity || 0}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Layer Controls */}
        {showControls && (
          <div className="absolute bottom-0 left-0 right-0 z-30 bg-gradient-to-t from-slate-900 via-slate-900/95 to-slate-900/80 backdrop-blur-md border-t border-white/10 p-4">
            <div className="flex items-center gap-2 mb-3">
              <Layers className="w-5 h-5 text-blue-400" />
              <span className="text-sm font-medium text-white">Advanced Weather Visualization</span>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
              {layers.map((l) => (
                <button
                  key={l.id}
                  onClick={() => switchLayer(l.id)}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl text-sm font-medium transition-all duration-300 ${
                    layer === l.id
                      ? `bg-gradient-to-br ${l.color} text-white shadow-xl scale-105 border-2 border-white/30`
                      : 'bg-white/10 text-gray-300 hover:bg-white/20 hover:text-white border border-white/10'
                  }`}
                >
                  <div className="text-lg">
                    {typeof l.icon === 'string' ? l.icon : l.icon}
                  </div>
                  <span className="font-medium">{l.name}</span>
                  <span className="text-xs opacity-80 hidden md:block">{l.description}</span>
                </button>
              ))}
            </div>
            
            {/* Legend and Info */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-gray-400 gap-3 pt-3 border-t border-white/10">
              <div className="flex flex-wrap gap-3">
                <span className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span>Live Radar</span>
                </span>
                <span className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <span>Temperature</span>
                </span>
                <span className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span>Wind Flow</span>
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Navigation className="w-3 h-3" />
                <span>Zoom: Scroll • Pan: Drag • Rotate: Shift+Drag</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WeatherMap;

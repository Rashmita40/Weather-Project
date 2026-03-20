import { useState, useEffect } from 'react';
import { CalendarDays, Map as MapIcon, Globe2, Navigation, LocateFixed, Sparkles } from 'lucide-react';
import SearchBar from './SearchBar';
import WeatherCard from './WeatherCard';
import WeatherAdvice from './WeatherAdvice';
import WeatherAnimations from './WeatherAnimations';
import AirQuality from './AirQuality';
import DayNightCycle from './DayNightCycle';
import MoonPhase from './MoonPhase';
import WeatherMap from './WeatherMap';
import EmbeddedWeatherMap from './EmbeddedWeatherMap';
import VoiceAssistant from './VoiceAssistant';
import { useWeather } from '../hooks/useWeather';
import { useSpeech } from '../hooks/useSpeech';
import { getBackgroundGradient, formatDateTime, isDayTime, extractCityName } from '../utils/weatherHelpers';

const WeatherDashboard = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [hasSearched, setHasSearched] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [locationError, setLocationError] = useState(null);
  
  const { 
    weather, 
    airQuality,
    loading, 
    error, 
    lastUpdated, 
    city, 
    fetchWeather, 
    refreshWeather,
    setError 
  } = useWeather();

  // Language features removed
    
  // Voice assistant hooks
  const {
    isListening,
    isSpeaking,
    transcript,
    speechSupported,
    startListening,
    stopListening,
    speak,
    speakHelp,
    processVoiceCommand,
    stopSpeaking
  } = useSpeech();
    
  // Handle voice commands
  const handleVoiceCommand = (commandResult) => {
    console.log('Voice command received:', commandResult);
      
    switch (commandResult.type) {
      case 'SEARCH_CITY':
        if (commandResult.content) {
          handleSearch(commandResult.content);
          speak(`Searching for weather in ${commandResult.content}`);
        }
        break;
      case 'WEATHER_QUERY':
        if (weather) {
          speakWeather(
            weather.main.temp,
            weather.weather[0].description,
            weather.name
          );
        } else {
          speak('Please search for a city first to get weather information.');
        }
        break;
      case 'HELP_REQUEST':
        speakHelp();
        break;
      case 'STOP_LISTENING':
        stopListening();
        speak('Stopped listening.');
        break;
      default:
        speak('Sorry, I didn\'t understand that command. Say "help" for assistance.');
    }
  };
    
  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Auto-detect location on app load
  useEffect(() => {
    detectLocation();
  }, []);

  const handleSearch = async (cityName) => {
    setHasSearched(true);
    setLocationError(null);
    await fetchWeather(cityName);
  };

  // Detect user's live location
  const detectLocation = () => {
    setIsDetectingLocation(true);
    setLocationError(null);

    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser');
      setIsDetectingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          // Reverse geocoding to get city name from coordinates
          const response = await fetch(
            `https://api.openweathermap.org/geo/1.0/reverse?lat=${latitude}&lon=${longitude}&limit=1&appid=2e0a5d979e860ec39518da754525fda2`
          );
          const data = await response.json();
          
          if (data && data.length > 0) {
            // Extract clean city name from the geocoding result
            const cityName = extractCityName(data[0].name);
            await handleSearch(cityName);
          } else {
            // If reverse geocoding fails, try to get weather by coordinates
            await fetchWeatherByCoords(latitude, longitude);
          }
        } catch (err) {
          console.error('Location detection error:', err);
          setLocationError('Could not detect your location. Please search manually.');
        } finally {
          setIsDetectingLocation(false);
        }
      },
      (error) => {
        console.error('Geolocation error:', error);
        let errorMsg = 'Could not access your location';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMsg = 'Location access denied. Please enable location permissions or search manually.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMsg = 'Location information unavailable';
            break;
          case error.TIMEOUT:
            errorMsg = 'Location request timed out';
            break;
        }
        setLocationError(errorMsg);
        setIsDetectingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Fetch weather by coordinates (fallback)
  const fetchWeatherByCoords = async (lat, lon) => {
    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=2e0a5d979e860ec39518da754525fda2&units=metric`
      );
      if (response.ok) {
        const data = await response.json();
        setHasSearched(true);
        // Manually set weather data
        window.location.reload(); // Refresh to properly load weather
      }
    } catch (err) {
      console.error('Weather by coords error:', err);
    }
  };

  const isDay = weather?.sys ? isDayTime(weather.sys.sunrise, weather.sys.sunset) : true;

  const backgroundGradient = weather?.weather?.[0]?.main
    ? getBackgroundGradient(weather.weather[0].main, isDay, weather?.main?.temp)
    : isDay ? "from-cyan-400 to-blue-500" : "from-slate-800 to-purple-900";

  return (
    <div className={`min-h-screen bg-gradient-to-br ${backgroundGradient} transition-all duration-1000 p-2 md:p-4 relative overflow-hidden bg-white/15 backdrop-blur-2xl border border-white/30 shadow-2xl`}>
      {/* Weather Animations */}
      <WeatherAnimations condition={weather?.weather?.[0]?.main} isDay={isDay} temp={weather?.main?.temp} />
      
      <div className="max-w-7xl mx-auto relative z-20">
        {/* Header */}
        <header className="flex flex-col lg:flex-row items-center justify-between mb-4 animate-fade-in gap-3">
          <div className="flex items-center gap-4">
            <h1 className="text-3xl font-bold text-white drop-shadow-lg">Smart Weather</h1>
            <div className="flex items-center gap-2 text-white/90 bg-white/10 backdrop-blur-sm rounded-xl px-3 py-1.5 border border-white/20">
              <CalendarDays className="w-4 h-4 text-yellow-300" />
              <span className="text-sm font-medium">{formatDateTime(currentTime)}</span>
            </div>
          </div>
          
          {/* Streamlined Header Controls */}
          <div className="flex items-center gap-2 flex-wrap justify-center">
            {/* Detect Location Button */}
            <button
              onClick={detectLocation}
              disabled={isDetectingLocation}
              className="flex items-center gap-2 px-3 py-2 bg-white/10 backdrop-blur-md rounded-lg text-white hover:bg-white/20 transition-all duration-200 border border-white/20 text-sm disabled:opacity-50"
            >
              {isDetectingLocation ? (
                <>
                  <div className="w-3 h-3 border border-white/40 border-t-white rounded-full animate-spin" />
                  <span>Detecting</span>
                </>
              ) : (
                <>
                  <LocateFixed className="w-3 h-3" />
                  <span>My Location</span>
                </>
              )}
            </button>

            {/* View Map Button */}
            {weather && (
              <button
                onClick={() => setShowMap(true)}
                className="flex items-center gap-1.5 px-3 py-2 bg-white/10 backdrop-blur-md rounded-lg text-white hover:bg-white/20 transition-all duration-200 border border-white/20 text-sm"
              >
                <MapIcon className="w-3 h-3" />
                <span>Weather Map</span>
              </button>
            )}
          </div>
        </header>

        {/* Location Error Message */}
        {locationError && (
          <div className="mb-3 p-3 bg-amber-500/90 backdrop-blur-sm rounded-xl text-white animate-fade-in flex items-center gap-2">
            <Navigation className="w-4 h-4 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-medium text-sm">{locationError}</p>
            </div>
            <button 
              onClick={() => setLocationError(null)}
              className="text-xs underline hover:no-underline flex-shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Click outside to close dropdown */}
        {showLangDropdown && (
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setShowLangDropdown(false)}
          />
        )}

        {/* Search Section */}
        <div className="mb-4">
          <SearchBar
            onSearch={handleSearch}
          />
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-3 p-3 bg-red-500/90 backdrop-blur-sm rounded-xl text-white animate-fade-in">
            <p className="font-medium text-sm">{error}</p>
            <button 
              onClick={() => setError(null)}
              className="mt-1 text-xs underline hover:no-underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-6 animate-fade-in">
            <div className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full animate-spin mb-2"></div>
            <p className="text-white font-medium text-sm">Fetching weather data...</p>
          </div>
        )}

        {/* Weather Content */}
        {!loading && weather && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            {/* Main Weather Card - spans 2 columns */}
            <div className="lg:col-span-2 space-y-3">
              <WeatherCard
                weather={weather}
                lastUpdated={lastUpdated}
                onRefresh={refreshWeather}
                loading={loading}
                isNight={!isDay}
              />
              <WeatherAdvice condition={weather.weather[0].main} />
            </div>
            
            {/* Side Panel */}
            <div className="space-y-3">
              <DayNightCycle weather={weather} />
              <AirQuality airQuality={airQuality} />
              {!isDay && <MoonPhase />}
            </div>
          </div>
        )}

        {/* Initial State */}
        {!hasSearched && !loading && (
          <div className="text-center py-10 animate-fade-in">
            <div className="relative inline-flex items-center justify-center mb-4">
              <div className="absolute inset-0 bg-white/20 rounded-full blur-2xl animate-pulse"></div>
              <div className="relative inline-flex items-center justify-center w-32 h-32 bg-gradient-to-br from-white/30 to-white/10 backdrop-blur-md rounded-full border border-white/20 shadow-2xl">
                {isDetectingLocation ? (
                  <div className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <span className="text-6xl animate-bounce">🌤️</span>
                )}
              </div>
            </div>
            
            {isDetectingLocation ? (
              <>
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 drop-shadow-lg">Detecting Your Location...</h2>
                <p className="text-white/80 text-lg max-w-md mx-auto">Please allow location access to get weather for your current position</p>
              </>
            ) : (
              <>
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 drop-shadow-lg">Explore Weather Worldwide</h2>
                <p className="text-white/80 text-lg max-w-md mx-auto mb-8">Search any city to discover real-time weather conditions, air quality, and forecasts</p>
                
                {/* Quick city suggestions */}
                <div className="flex flex-wrap justify-center gap-3">
                  {['London', 'New York', 'Tokyo', 'Paris', 'Sydney'].map((city) => (
                    <button
                      key={city}
                      onClick={() => handleSearch(city)}
                      className="px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-full text-white/90 text-sm transition-all hover:scale-105 border border-white/10"
                    >
                      {city}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* Live Update Indicator */}
        {weather && (
          <div className="mt-8 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
              <span className="text-white/80 text-sm">
                Live updates every 5 minutes
              </span>
            </div>
          </div>
        )}
      </div>
      
      {/* Embedded Weather Map Modal */}
      {showMap && <EmbeddedWeatherMap weather={weather} onClose={() => setShowMap(false)} />}
      
      {/* Voice Assistant */}
      <VoiceAssistant
        isListening={isListening}
        isSpeaking={isSpeaking}
        transcript={transcript}
        speechSupported={speechSupported}
        startListening={startListening}
        stopListening={stopListening}
        speak={speak}
        speakHelp={speakHelp}
        processVoiceCommand={processVoiceCommand}
        onVoiceCommand={handleVoiceCommand}
      />
    </div>
  );
};

export default WeatherDashboard;

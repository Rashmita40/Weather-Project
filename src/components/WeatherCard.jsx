import { 
  ThermometerSun, 
  Droplets, 
  Wind, 
  RefreshCw,
  MapPin,
  Clock,
  Eye,
  GaugeCircle,
  Zap,
  Cloud,
  Sun,
  Moon
} from 'lucide-react';
import { getWeatherIconUrl, formatTime } from '../utils/weatherHelpers';
import RainParticles from './RainParticles';

// Night-time text color utility
const getTextColors = (isNight) => ({
  primary: isNight ? 'text-yellow-100' : 'text-white',
  secondary: isNight ? 'text-yellow-200' : 'text-white/90',
  tertiary: isNight ? 'text-yellow-300' : 'text-white/80',
  muted: isNight ? 'text-yellow-400' : 'text-white/70',
  accent: isNight ? 'text-amber-200' : 'text-white',
  // For better night visibility
  nightBright: 'text-yellow-50',
  nightBold: 'text-yellow-100 font-bold',
  nightShadow: isNight ? 'drop-shadow-lg drop-shadow-yellow-900/50' : 'drop-shadow-lg'
});

// Rain condition detection
const isRainyCondition = (condition) => {
  const rainyConditions = ['rain', 'drizzle', 'thunderstorm'];
  return rainyConditions.some(rainType => 
    condition.toLowerCase().includes(rainType)
  );
};

// Rain glass effect classes
const getRainGlassClasses = (isRaining) => ({
  container: isRaining 
    ? 'bg-blue-500/15 backdrop-blur-3xl border-2 border-blue-400/40 shadow-2xl shadow-blue-900/20'
    : 'bg-white/20 backdrop-blur-2xl border-2 border-white/40 shadow-2xl',
  innerGlow: isRaining 
    ? 'bg-gradient-to-br from-blue-400/10 to-cyan-400/10'
    : 'bg-gradient-to-br from-white/10 to-white/5',
  textGlow: isRaining 
    ? 'text-blue-100 drop-shadow-lg drop-shadow-blue-900/50'
    : 'text-white drop-shadow-lg'
});

const WeatherCard = ({ 
  weather, 
  lastUpdated, 
  onRefresh, 
  loading,
  isNight = false
}) => {
  if (!weather) return null;

  // Safely extract data with fallbacks
  const main = weather.main || {};
  const weatherData = weather.weather || [{}];
  const wind = weather.wind || {};
  const name = weather.name || 'Unknown';
  const sys = weather.sys || {};
  const visibility = weather.visibility || 0;
  
  const condition = weatherData[0]?.main || 'Clear';
  const description = weatherData[0]?.description || 'clear sky';
  const iconCode = weatherData[0]?.icon || '01d';
  const pressure = main.pressure || 1013;
  
  // Get adaptive text colors based on time of day
  const textColors = getTextColors(isNight);
  
  // Check for rainy conditions
  const isRaining = isRainyCondition(condition);
  const rainGlassClasses = getRainGlassClasses(isRaining);
  
  // Get condition-based styling
  const getConditionStyle = () => {
    const lowerCondition = condition.toLowerCase();
    if (lowerCondition.includes('rain')) return 'from-blue-500 to-cyan-500';
    if (lowerCondition.includes('cloud')) return 'from-gray-500 to-slate-600';
    if (lowerCondition.includes('sun') || lowerCondition.includes('clear')) return 'from-yellow-400 to-orange-500';
    if (lowerCondition.includes('snow')) return 'from-blue-200 to-blue-400';
    if (lowerCondition.includes('thunder')) return 'from-purple-600 to-indigo-700';
    return 'from-sky-400 to-blue-500';
  };
  
  const getConditionIcon = () => {
    const lowerCondition = condition.toLowerCase();
    if (lowerCondition.includes('rain')) return <Cloud className="w-8 h-8 text-blue-500" />;
    if (lowerCondition.includes('sun') || lowerCondition.includes('clear')) return <Sun className="w-8 h-8 text-yellow-500" />;
    if (lowerCondition.includes('cloud')) return <Cloud className="w-8 h-8 text-gray-500" />;
    if (lowerCondition.includes('snow')) return <Snow className="w-8 h-8 text-blue-300" />;
    if (lowerCondition.includes('thunder')) return <Zap className="w-8 h-8 text-purple-500" />;
    return <Sun className="w-8 h-8 text-yellow-500" />;
  };

  return (
    <div className={`relative overflow-hidden ${rainGlassClasses.container} rounded-3xl p-6 md:p-8 transform transition-all duration-1000 hover:scale-[1.02] group ${isRaining ? 'animate-pulse-glow' : ''}`}>
      
      {/* Rain particles effect when raining */}
      <RainParticles isActive={isRaining} intensity="medium" />
      
      {/* Inner glow effect */}
      <div className={`absolute inset-0 ${rainGlassClasses.innerGlow} rounded-3xl pointer-events-none opacity-50`}></div>
      
      {/* Minimal decorative elements for data focus */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-30">
        <div className="absolute top-4 right-4 w-24 h-24 bg-white/5 rounded-full blur-xl"></div>
        <div className="absolute bottom-4 left-4 w-16 h-16 bg-white/5 rounded-full blur-lg"></div>
      </div>
      
      {/* Ultra-clear header with maximum visibility */}
      <div className={`relative flex items-center justify-between mb-8 pb-5 border-b-2 ${isNight ? 'border-yellow-400/40' : 'border-white/40'}`}>
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 ${isNight ? 'bg-yellow-500/30' : 'bg-white/30'} backdrop-blur-lg rounded-2xl flex items-center justify-center shadow-xl ${isNight ? 'border-2 border-yellow-400/50' : 'border-2 border-white/50'}`}>
            <MapPin className={`w-6 h-6 ${isNight ? 'text-yellow-100' : 'text-white'} drop-shadow-2xl filter brightness-125`} />
          </div>
          <div>
            <h2 className={`text-3xl font-black ${textColors.primary} tracking-tight ${textColors.nightShadow} filter brightness-125`}>
              {name}
            </h2>
            <p className={`text-base ${textColors.secondary} uppercase tracking-widest font-bold mt-2 ${isNight ? 'drop-shadow-xl drop-shadow-yellow-900/30' : 'drop-shadow-xl'} filter brightness-110`}>
              {sys.country || 'GLOBAL'}
            </p>
          </div>
        </div>
        <button
          onClick={onRefresh}
          disabled={loading}
          className={`p-3 ${isNight ? 'bg-yellow-500/30 hover:bg-yellow-500/40' : 'bg-white/30 hover:bg-white/40'} backdrop-blur-lg rounded-xl transition-all duration-300 ${isNight ? 'border-2 border-yellow-400/50' : 'border-2 border-white/50'} shadow-xl hover:shadow-2xl`}
          title="Refresh weather"
        >
          <RefreshCw className={`w-5 h-5 ${isNight ? 'text-yellow-100' : 'text-white'} drop-shadow-2xl filter brightness-125 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Ultra-clear live status indicator */}
      {lastUpdated && (
        <div className="flex items-center gap-4 mb-8">
          <div className={`flex items-center gap-3 ${isNight ? 'bg-gradient-to-r from-yellow-500/40 to-amber-500/40' : 'bg-gradient-to-r from-green-500/30 to-emerald-500/30'} backdrop-blur-lg px-4 py-2 rounded-full ${isNight ? 'border-2 border-yellow-400/60' : 'border-2 border-green-400/50'} shadow-lg`}>
            <div className={`w-3 h-3 ${isNight ? 'bg-yellow-400' : 'bg-green-400'} rounded-full animate-pulse shadow-lg`}></div>
            <span className={`font-black uppercase tracking-widest text-base ${isNight ? 'text-yellow-100' : 'text-green-100'} drop-shadow-2xl filter brightness-125`}>Live</span>
          </div>
          <span className={`${textColors.muted} font-bold text-xl`}>•</span>
          <span className={`${textColors.accent} font-bold text-lg ${textColors.nightShadow} filter brightness-110`}>Last updated: {formatTime(lastUpdated)}</span>
        </div>
      )}

      {/* Ultra-clear weather information display */}
      <div className="flex flex-col md:flex-row items-center justify-center gap-10 mb-12">
        
        {/* Weather icon with rain-aware styling */}
        <div className={`w-40 h-40 md:w-48 md:h-48 ${isRaining ? 'bg-blue-500/30 backdrop-blur-3xl' : 'bg-white/25 backdrop-blur-2xl'} rounded-3xl flex items-center justify-center ${isRaining ? 'border-2 border-blue-400/60' : 'border-2 border-white/50'} shadow-2xl hover:shadow-3xl transition-all duration-300 ${isRaining ? 'animate-float' : ''}`}>
          <img
            src={getWeatherIconUrl(iconCode)}
            alt={description}
            className={`w-28 h-28 md:w-36 md:h-36 drop-shadow-3xl filter ${isRaining ? 'brightness-125 contrast-150 hue-rotate-180' : 'brightness-110 contrast-125'}`}
          />
        </div>
        
        {/* Temperature and condition with maximum clarity */}
        <div className="text-center md:text-left space-y-5">
          <div className={`text-9xl md:text-10xl font-light ${textColors.nightBright} tracking-tight ${textColors.nightShadow} filter ${isNight ? 'brightness-125 contrast-150' : 'brightness-110'}`}>
            {Math.round(main.temp)}°
          </div>
          <div className={`text-2xl ${textColors.primary} font-bold capitalize tracking-wide ${textColors.nightShadow} filter ${isNight ? 'brightness-125 contrast-125' : 'brightness-110'}`}>
            {description}
          </div>
          <div className={`text-lg ${textColors.secondary} font-semibold ${textColors.nightShadow} filter ${isNight ? 'brightness-125' : 'brightness-110'}`}>
            Feels like {Math.round(main.feels_like)}°
          </div>
        </div>
      </div>

      {/* Ultra-clear weather metrics with maximum visibility */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        
        {/* Temperature Metric */}
        <div className={`${isRaining ? 'bg-blue-500/20' : isNight ? 'bg-yellow-500/25' : 'bg-white/20'} backdrop-blur-xl rounded-2xl p-6 text-center ${isRaining ? 'border-2 border-blue-400/50' : isNight ? 'border-2 border-yellow-400/50' : 'border-2 border-white/40'} shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-105`}>
          <div className="w-14 h-14 mx-auto mb-4 bg-gradient-to-br from-orange-400 to-orange-600 rounded-xl flex items-center justify-center shadow-lg border-2 border-orange-300">
            <ThermometerSun className="w-7 h-7 text-white drop-shadow-2xl font-bold" />
          </div>
          <p className={`text-base ${isRaining ? 'text-blue-100' : textColors.primary} font-bold uppercase tracking-wider mb-3 ${isRaining ? 'drop-shadow-lg drop-shadow-blue-900/50' : textColors.nightShadow}`}>Feels Like</p>
          <p className={`text-3xl font-black ${isRaining ? 'text-blue-50' : textColors.nightBright} ${isRaining ? 'drop-shadow-lg drop-shadow-blue-900/50' : textColors.nightShadow} tracking-tight`}>{Math.round(main.feels_like)}°</p>
        </div>

        {/* Humidity Metric */}
        <div className={`${isRaining ? 'bg-cyan-500/20' : isNight ? 'bg-blue-500/25' : 'bg-white/20'} backdrop-blur-xl rounded-2xl p-6 text-center ${isRaining ? 'border-2 border-cyan-400/50' : isNight ? 'border-2 border-blue-400/50' : 'border-2 border-white/40'} shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-105`}>
          <div className="w-14 h-14 mx-auto mb-4 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center shadow-lg border-2 border-blue-300">
            <Droplets className="w-7 h-7 text-white drop-shadow-2xl font-bold" />
          </div>
          <p className={`text-base ${isRaining ? 'text-cyan-100' : textColors.primary} font-bold uppercase tracking-wider mb-3 ${isRaining ? 'drop-shadow-lg drop-shadow-cyan-900/50' : textColors.nightShadow}`}>Humidity</p>
          <p className={`text-3xl font-black ${isRaining ? 'text-cyan-50' : textColors.nightBright} ${isRaining ? 'drop-shadow-lg drop-shadow-cyan-900/50' : textColors.nightShadow} tracking-tight`}>{main.humidity}%</p>
        </div>

        {/* Wind Metric */}
        <div className={`${isRaining ? 'bg-emerald-500/20' : isNight ? 'bg-emerald-500/25' : 'bg-white/20'} backdrop-blur-xl rounded-2xl p-6 text-center ${isRaining ? 'border-2 border-emerald-400/50' : isNight ? 'border-2 border-emerald-400/50' : 'border-2 border-white/40'} shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-105`}>
          <div className="w-14 h-14 mx-auto mb-4 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg border-2 border-emerald-300">
            <Wind className="w-7 h-7 text-white drop-shadow-2xl font-bold" />
          </div>
          <p className={`text-base ${isRaining ? 'text-emerald-100' : textColors.primary} font-bold uppercase tracking-wider mb-3 ${isRaining ? 'drop-shadow-lg drop-shadow-emerald-900/50' : textColors.nightShadow}`}>Wind</p>
          <p className={`text-3xl font-black ${isRaining ? 'text-emerald-50' : textColors.nightBright} ${isRaining ? 'drop-shadow-lg drop-shadow-emerald-900/50' : textColors.nightShadow} tracking-tight`}>{wind.speed}<span className={`text-2xl ${isRaining ? 'text-emerald-200' : textColors.secondary} ml-2 font-bold`}>m/s</span></p>
        </div>

        {/* Pressure Metric */}
        <div className={`${isRaining ? 'bg-violet-500/20' : isNight ? 'bg-violet-500/25' : 'bg-white/20'} backdrop-blur-xl rounded-2xl p-6 text-center ${isRaining ? 'border-2 border-violet-400/50' : isNight ? 'border-2 border-violet-400/50' : 'border-2 border-white/40'} shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-105`}>
          <div className="w-14 h-14 mx-auto mb-4 bg-gradient-to-br from-violet-400 to-violet-600 rounded-xl flex items-center justify-center shadow-lg border-2 border-violet-300">
            <GaugeCircle className="w-7 h-7 text-white drop-shadow-2xl font-bold" />
          </div>
          <p className={`text-base ${isRaining ? 'text-violet-100' : textColors.primary} font-bold uppercase tracking-wider mb-3 ${isRaining ? 'drop-shadow-lg drop-shadow-violet-900/50' : textColors.nightShadow}`}>Pressure</p>
          <p className={`text-3xl font-black ${isRaining ? 'text-violet-50' : textColors.nightBright} ${isRaining ? 'drop-shadow-lg drop-shadow-violet-900/50' : textColors.nightShadow} tracking-tight`}>{pressure}<span className={`text-2xl ${isRaining ? 'text-violet-200' : textColors.secondary} ml-2 font-bold`}>hPa</span></p>
        </div>

        {/* Visibility Metric */}
        <div className={`${isRaining ? 'bg-amber-500/20' : isNight ? 'bg-amber-500/25' : 'bg-white/20'} backdrop-blur-xl rounded-2xl p-6 text-center ${isRaining ? 'border-2 border-amber-400/50' : isNight ? 'border-2 border-amber-400/50' : 'border-2 border-white/40'} shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-105`}>
          <div className="w-14 h-14 mx-auto mb-4 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center shadow-lg border-2 border-amber-300">
            <Eye className="w-7 h-7 text-white drop-shadow-2xl font-bold" />
          </div>
          <p className={`text-base ${isRaining ? 'text-amber-100' : textColors.primary} font-bold uppercase tracking-wider mb-3 ${isRaining ? 'drop-shadow-lg drop-shadow-amber-900/50' : textColors.nightShadow}`}>Visibility</p>
          <p className={`text-3xl font-black ${isRaining ? 'text-amber-50' : textColors.nightBright} ${isRaining ? 'drop-shadow-lg drop-shadow-amber-900/50' : textColors.nightShadow} tracking-tight`}>{(visibility / 1000).toFixed(1)}<span className={`text-2xl ${isRaining ? 'text-amber-200' : textColors.secondary} ml-2 font-bold`}>km</span></p>
        </div>
      </div>
      
      {/* Floating decorative elements */}
      <div className="absolute top-4 right-4 w-3 h-3 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full animate-bounce opacity-20"></div>
      <div className="absolute bottom-4 left-4 w-2 h-2 bg-gradient-to-br from-yellow-400 to-orange-400 rounded-full animate-ping opacity-30"></div>
    </div>
  );
};

export default WeatherCard;

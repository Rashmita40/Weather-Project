import { Sun, Moon, Sunrise, Sunset } from 'lucide-react';
import { formatTime } from '../utils/weatherHelpers';

const DayNightCycle = ({ weather }) => {
  if (!weather || !weather.sys) return null;

  const { sunrise, sunset } = weather.sys;
  const sunriseTime = new Date(sunrise * 1000);
  const sunsetTime = new Date(sunset * 1000);
  const currentTime = new Date();
  
  // Calculate day progress
  const totalDayMinutes = (sunset - sunrise) / 60;
  const elapsedMinutes = (currentTime.getTime() / 1000 - sunrise) / 60;
  const dayProgress = Math.max(0, Math.min(100, (elapsedMinutes / totalDayMinutes) * 100));
  
  const isDay = currentTime.getTime() / 1000 >= sunrise && currentTime.getTime() / 1000 < sunset;

  return (
    <div className="animate-slide-up bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-6">
      <div className="flex items-center gap-3 mb-4">
        {isDay ? (
          <Sun className="w-6 h-6 text-orange-500" />
        ) : (
          <Moon className="w-6 h-6 text-indigo-500" />
        )}
        <h3 className="text-xl font-bold text-gray-800">
          {isDay ? 'Daytime' : 'Nighttime'}
        </h3>
      </div>

      {/* Sun/Moon Position Arc */}
      <div className="relative h-32 mb-4">
        {/* Arc path */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 200 100" preserveAspectRatio="none">
          <path
            d="M 10 90 Q 100 10 190 90"
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="2"
            strokeDasharray="5,5"
          />
          {/* Progress arc */}
          <path
            d="M 10 90 Q 100 10 190 90"
            fill="none"
            stroke={isDay ? "#fbbf24" : "#818cf8"}
            strokeWidth="3"
            strokeDasharray={`${dayProgress * 2.8}, 1000`}
            className="transition-all duration-1000"
          />
        </svg>

        {/* Sun/Moon Icon */}
        <div 
          className="absolute w-10 h-10 transform -translate-x-1/2 -translate-y-1/2 transition-all duration-1000"
          style={{
            left: `${10 + dayProgress * 0.8}%`,
            top: `${90 - Math.sin((dayProgress / 100) * Math.PI) * 80}%`
          }}
        >
          {isDay ? (
            <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full shadow-lg flex items-center justify-center">
              <Sun className="w-6 h-6 text-white" />
            </div>
          ) : (
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-full shadow-lg flex items-center justify-center">
              <Moon className="w-6 h-6 text-white" />
            </div>
          )}
        </div>

        {/* Horizon line */}
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-300" />
      </div>

      {/* Sunrise/Sunset Times */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-orange-100 rounded-xl">
            <Sunrise className="w-5 h-5 text-orange-500" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Sunrise</p>
            <p className="text-lg font-semibold text-gray-800">{formatTime(sunriseTime)}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="text-right">
            <p className="text-xs text-gray-500">Sunset</p>
            <p className="text-lg font-semibold text-gray-800">{formatTime(sunsetTime)}</p>
          </div>
          <div className="p-2 bg-indigo-100 rounded-xl">
            <Sunset className="w-5 h-5 text-indigo-500" />
          </div>
        </div>
      </div>

      {/* Day Length */}
      <div className="mt-4 pt-4 border-t border-gray-100">
        <p className="text-center text-sm text-gray-600">
          Daylight: <span className="font-semibold">{Math.round(totalDayMinutes / 60)}h {Math.round(totalDayMinutes % 60)}m</span>
        </p>
      </div>
    </div>
  );
};

export default DayNightCycle;

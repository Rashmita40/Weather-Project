import { Wind, AlertCircle } from 'lucide-react';
import { getAirQualityInfo } from '../utils/weatherHelpers';

const AirQuality = ({ airQuality }) => {
  if (!airQuality || !airQuality.list || airQuality.list.length === 0) {
    return null;
  }

  const aqi = airQuality.list[0].main.aqi;
  const components = airQuality.list[0].components;
  const info = getAirQualityInfo(aqi);

  const pollutants = [
    { key: 'pm2_5', label: 'PM2.5', value: components.pm2_5, unit: 'μg/m³' },
    { key: 'pm10', label: 'PM10', value: components.pm10, unit: 'μg/m³' },
    { key: 'no2', label: 'NO₂', value: components.no2, unit: 'μg/m³' },
    { key: 'o3', label: 'O₃', value: components.o3, unit: 'μg/m³' },
  ];

  return (
    <div className="animate-slide-up bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-6">
      <div className="flex items-center gap-3 mb-4">
        <Wind className="w-6 h-6 text-gray-600" />
        <h3 className="text-xl font-bold text-gray-800">Air Quality</h3>
      </div>

      {/* AQI Main Display */}
      <div className={`${info.bgColor} rounded-2xl p-4 mb-4`}>
        <div className="flex items-center justify-between">
          <div>
            <p className={`text-3xl font-bold ${info.color}`}>{aqi}</p>
            <p className={`text-lg font-semibold ${info.color}`}>{info.label}</p>
          </div>
          <div className="text-right">
            <AlertCircle className={`w-8 h-8 ${info.color} ml-auto mb-1`} />
            <p className="text-sm text-gray-600 max-w-xs">{info.description}</p>
          </div>
        </div>
      </div>

      {/* Pollutants Grid */}
      <div className="grid grid-cols-2 gap-3">
        {pollutants.map((pollutant) => (
          <div key={pollutant.key} className="bg-gray-50 rounded-xl p-3">
            <p className="text-xs text-gray-500 uppercase">{pollutant.label}</p>
            <p className="text-lg font-semibold text-gray-800">
              {Math.round(pollutant.value)}
              <span className="text-xs text-gray-500 ml-1">{pollutant.unit}</span>
            </p>
          </div>
        ))}
      </div>

      {/* AQI Scale */}
      <div className="mt-4">
        <div className="flex h-2 rounded-full overflow-hidden">
          <div className="flex-1 bg-green-400" />
          <div className="flex-1 bg-yellow-400" />
          <div className="flex-1 bg-orange-400" />
          <div className="flex-1 bg-red-400" />
          <div className="flex-1 bg-purple-400" />
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>Good</span>
          <span>Hazardous</span>
        </div>
        {/* Indicator */}
        <div 
          className="w-3 h-3 bg-gray-800 rounded-full border-2 border-white shadow-lg -mt-4 transition-all duration-500"
          style={{ marginLeft: `${((aqi - 1) / 4) * 100}%` }}
        />
      </div>
    </div>
  );
};

export default AirQuality;

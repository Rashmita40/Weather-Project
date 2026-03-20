import { Lightbulb, Umbrella, Sun, Cloud, Snowflake, CloudLightning, Wind } from 'lucide-react';
import { getWeatherAdvice } from '../utils/weatherHelpers';

const WeatherAdvice = ({ condition }) => {
  const advice = getWeatherAdvice(condition);

  const getAdviceIcon = () => {
    if (!condition) return <Lightbulb className="w-6 h-6" />;
    
    const conditionLower = condition.toLowerCase();
    
    if (conditionLower.includes("rain")) return <Umbrella className="w-6 h-6" />;
    if (conditionLower.includes("clear")) return <Sun className="w-6 h-6" />;
    if (conditionLower.includes("cloud")) return <Cloud className="w-6 h-6" />;
    if (conditionLower.includes("snow")) return <Snowflake className="w-6 h-6" />;
    if (conditionLower.includes("thunder") || conditionLower.includes("storm")) return <CloudLightning className="w-6 h-6" />;
    if (conditionLower.includes("mist") || conditionLower.includes("fog")) return <Wind className="w-6 h-6" />;
    
    return <Lightbulb className="w-6 h-6" />;
  };

  const getAdviceColor = () => {
    if (!condition) return "from-yellow-400 to-orange-500";
    
    const conditionLower = condition.toLowerCase();
    
    if (conditionLower.includes("rain")) return "from-blue-400 to-blue-600";
    if (conditionLower.includes("clear")) return "from-yellow-400 to-orange-500";
    if (conditionLower.includes("cloud")) return "from-gray-400 to-gray-600";
    if (conditionLower.includes("snow")) return "from-blue-200 to-blue-400";
    if (conditionLower.includes("thunder") || conditionLower.includes("storm")) return "from-purple-600 to-purple-800";
    if (conditionLower.includes("mist") || conditionLower.includes("fog")) return "from-gray-300 to-gray-500";
    
    return "from-yellow-400 to-orange-500";
  };

  const gradientClass = getAdviceColor();

  return (
    <div className={`animate-slide-up bg-gradient-to-r ${gradientClass} rounded-2xl p-5 shadow-lg text-white`}>
      <div className="flex items-start gap-4">
        <div className="p-3 rounded-xl bg-white/20 backdrop-blur-sm">
          {getAdviceIcon()}
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-white/90 mb-1">Weather Advice</h3>
          <p className="text-white">{advice}</p>
        </div>
      </div>
    </div>
  );
};

export default WeatherAdvice;

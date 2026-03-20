import { getMoonPhase } from '../utils/weatherHelpers';

const MoonPhase = () => {
  const moon = getMoonPhase();

  return (
    <div className="animate-slide-up bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-6">
      <div className="text-center">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Moon Phase</h3>
        
        {/* Moon Icon */}
        <div className="text-8xl mb-4 animate-pulse-slow">
          {moon.icon}
        </div>
        
        {/* Moon Phase Name */}
        <p className="text-2xl font-semibold text-gray-800 mb-2">
          {moon.name}
        </p>
        
        {/* Decorative stars */}
        <div className="flex justify-center gap-2 mt-4">
          <span className="text-yellow-400 text-lg animate-twinkle">✦</span>
          <span className="text-yellow-300 text-sm animate-twinkle" style={{ animationDelay: '0.5s' }}>✦</span>
          <span className="text-yellow-400 text-lg animate-twinkle" style={{ animationDelay: '1s' }}>✦</span>
          <span className="text-yellow-300 text-sm animate-twinkle" style={{ animationDelay: '1.5s' }}>✦</span>
          <span className="text-yellow-400 text-lg animate-twinkle" style={{ animationDelay: '2s' }}>✦</span>
        </div>
      </div>
    </div>
  );
};

export default MoonPhase;

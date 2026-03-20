import { useEffect, useState } from 'react';

// Rain animation component with enhanced raindrops
const RainAnimation = () => {
  const [drops, setDrops] = useState([]);

  useEffect(() => {
    const generateDrops = () => {
      const newDrops = [];
      // Create more drops for denser rain
      for (let i = 0; i < 150; i++) {
        newDrops.push({
          id: i,
          left: Math.random() * 100,
          delay: Math.random() * 3,
          duration: 0.4 + Math.random() * 0.6,
          opacity: 0.4 + Math.random() * 0.6,
          length: 15 + Math.random() * 25,
          width: 1 + Math.random() * 2
        });
      }
      setDrops(newDrops);
    };
    generateDrops();
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-10">
      {/* Rain drops */}
      {drops.map((drop) => (
        <div
          key={drop.id}
          className="absolute rounded-full"
          style={{
            left: `${drop.left}%`,
            top: '-30px',
            width: `${drop.width}px`,
            height: `${drop.length}px`,
            opacity: drop.opacity,
            background: 'linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(173,216,230,0.8) 20%, rgba(255,255,255,0.6) 100%)',
            boxShadow: '0 0 4px rgba(173,216,230,0.5)',
            animation: `rain ${drop.duration}s linear ${drop.delay}s infinite`
          }}
        />
      ))}
      
      {/* Splash effects at bottom */}
      {drops.slice(0, 30).map((drop) => (
        <div
          key={`splash-${drop.id}`}
          className="absolute rounded-full bg-white/30"
          style={{
            left: `${drop.left}%`,
            bottom: `${Math.random() * 20}%`,
            width: '4px',
            height: '2px',
            opacity: 0,
            animation: `splash ${drop.duration}s linear ${drop.delay + drop.duration}s infinite`
          }}
        />
      ))}
      
      <style>{`
        @keyframes rain {
          0% { 
            transform: translateY(-30px) translateX(0); 
          }
          100% { 
            transform: translateY(100vh) translateX(10px); 
          }
        }
        @keyframes splash {
          0% { 
            opacity: 0;
            transform: scale(0) translateY(0);
          }
          10% { 
            opacity: 0.8;
            transform: scale(1) translateY(0);
          }
          100% { 
            opacity: 0;
            transform: scale(2) translateY(-10px);
          }
        }
      `}</style>
    </div>
  );
};

// Snow animation component
const SnowAnimation = () => {
  const [flakes, setFlakes] = useState([]);

  useEffect(() => {
    const generateFlakes = () => {
      const newFlakes = [];
      for (let i = 0; i < 50; i++) {
        newFlakes.push({
          id: i,
          left: Math.random() * 100,
          delay: Math.random() * 5,
          duration: 3 + Math.random() * 4,
          size: 2 + Math.random() * 4,
          opacity: 0.4 + Math.random() * 0.6
        });
      }
      setFlakes(newFlakes);
    };
    generateFlakes();
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-10">
      {flakes.map((flake) => (
        <div
          key={flake.id}
          className="absolute bg-white rounded-full"
          style={{
            left: `${flake.left}%`,
            top: '-10px',
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            animation: `snow ${flake.duration}s linear ${flake.delay}s infinite`
          }}
        />
      ))}
      <style>{`
        @keyframes snow {
          0% { 
            transform: translateY(-10px) translateX(0px); 
          }
          25% { 
            transform: translateY(25vh) translateX(10px); 
          }
          50% { 
            transform: translateY(50vh) translateX(-10px); 
          }
          75% { 
            transform: translateY(75vh) translateX(10px); 
          }
          100% { 
            transform: translateY(100vh) translateX(0px); 
          }
        }
      `}</style>
    </div>
  );
};

// Wind animation component
const WindAnimation = () => {
  const [lines, setLines] = useState([]);

  useEffect(() => {
    const generateLines = () => {
      const newLines = [];
      for (let i = 0; i < 20; i++) {
        newLines.push({
          id: i,
          top: Math.random() * 100,
          delay: Math.random() * 3,
          duration: 2 + Math.random() * 2,
          width: 50 + Math.random() * 100,
          opacity: 0.1 + Math.random() * 0.3
        });
      }
      setLines(newLines);
    };
    generateLines();
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-10">
      {lines.map((line) => (
        <div
          key={line.id}
          className="absolute h-0.5 bg-gradient-to-r from-transparent via-white/40 to-transparent rounded-full"
          style={{
            top: `${line.top}%`,
            left: '-200px',
            width: `${line.width}px`,
            opacity: line.opacity,
            animation: `wind ${line.duration}s linear ${line.delay}s infinite`
          }}
        />
      ))}
      <style>{`
        @keyframes wind {
          0% { transform: translateX(-200px); }
          100% { transform: translateX(calc(100vw + 200px)); }
        }
      `}</style>
    </div>
  );
};

// Cloud animation component
const CloudAnimation = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-10">
      <div 
        className="absolute top-10 left-0 opacity-20"
        style={{ animation: 'float 20s ease-in-out infinite' }}
      >
        <svg width="200" height="100" viewBox="0 0 200 100" fill="white">
          <path d="M50 70 Q30 70 30 50 Q30 30 50 30 Q60 10 90 10 Q120 10 130 30 Q160 30 160 50 Q160 70 130 70 Z" />
        </svg>
      </div>
      <div 
        className="absolute top-20 right-0 opacity-15"
        style={{ animation: 'float 25s ease-in-out infinite reverse' }}
      >
        <svg width="150" height="75" viewBox="0 0 200 100" fill="white">
          <path d="M50 70 Q30 70 30 50 Q30 30 50 30 Q60 10 90 10 Q120 10 130 30 Q160 30 160 50 Q160 70 130 70 Z" />
        </svg>
      </div>
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateX(0) translateY(0); }
          25% { transform: translateX(20px) translateY(-10px); }
          50% { transform: translateX(-10px) translateY(5px); }
          75% { transform: translateX(15px) translateY(-5px); }
        }
      `}</style>
    </div>
  );
};

// Lightning animation for thunderstorms
const LightningAnimation = () => {
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setFlash(true);
      setTimeout(() => setFlash(false), 200);
    }, 3000 + Math.random() * 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div 
      className={`absolute inset-0 pointer-events-none z-20 transition-opacity duration-200 ${
        flash ? 'opacity-30 bg-white' : 'opacity-0'
      }`}
    />
  );
};

// Enhanced Sun rays animation for clear day with glowing effect
const SunRaysAnimation = ({ temp }) => {
  // Intensity based on temperature
  const intensity = temp > 35 ? 'opacity-40' : temp > 25 ? 'opacity-30' : 'opacity-20';
  
  return (
    <div className="absolute top-0 right-0 overflow-hidden pointer-events-none z-10">
      {/* Main sun glow */}
      <div 
        className={`w-80 h-80 rounded-full ${intensity}`}
        style={{
          background: 'radial-gradient(circle, rgba(255,255,200,0.9) 0%, rgba(255,200,100,0.6) 40%, transparent 70%)',
          boxShadow: '0 0 100px 40px rgba(255,200,100,0.4)',
          animation: 'sunPulse 4s ease-in-out infinite'
        }}
      />
      
      {/* Secondary glow rings */}
      <div 
        className="absolute w-96 h-96 rounded-full opacity-10"
        style={{
          background: 'radial-gradient(circle, rgba(255,255,200,0.5) 0%, transparent 60%)',
          animation: 'sunRing 6s ease-in-out infinite reverse'
        }}
      />
      
      <style>{`
        @keyframes sunPulse {
          0%, 100% { 
            transform: scale(1); 
            opacity: ${intensity === 'opacity-40' ? '0.4' : intensity === 'opacity-30' ? '0.3' : '0.2'}; 
          }
          50% { 
            transform: scale(1.1); 
            opacity: ${intensity === 'opacity-40' ? '0.5' : intensity === 'opacity-30' ? '0.4' : '0.3'}; 
          }
        }
        @keyframes sunRing {
          0%, 100% { transform: scale(1); opacity: 0.1; }
          50% { transform: scale(1.2); opacity: 0.15; }
        }
      `}</style>
    </div>
  );
};

// Stars animation for night
const StarsAnimation = () => {
  const [stars, setStars] = useState([]);

  useEffect(() => {
    const generateStars = () => {
      const newStars = [];
      for (let i = 0; i < 100; i++) {
        newStars.push({
          id: i,
          left: Math.random() * 100,
          top: Math.random() * 60,
          delay: Math.random() * 3,
          duration: 1 + Math.random() * 2,
          size: 1 + Math.random() * 2
        });
      }
      setStars(newStars);
    };
    generateStars();
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-10">
      {stars.map((star) => (
        <div
          key={star.id}
          className="absolute bg-white rounded-full"
          style={{
            left: `${star.left}%`,
            top: `${star.top}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            animation: `twinkle ${star.duration}s ease-in-out ${star.delay}s infinite`
          }}
        />
      ))}
      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.2); }
        }
      `}</style>
    </div>
  );
};

// Moon glow animation
const MoonGlowAnimation = () => {
  return (
    <div className="absolute top-10 right-10 overflow-hidden pointer-events-none z-10">
      <div 
        className="w-24 h-24 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(255,255,220,0.9) 0%, rgba(255,255,220,0.3) 50%, transparent 70%)',
          boxShadow: '0 0 60px 20px rgba(255,255,220,0.3)',
          animation: 'moonGlow 4s ease-in-out infinite'
        }}
      />
      <style>{`
        @keyframes moonGlow {
          0%, 100% { transform: scale(1); opacity: 0.8; }
          50% { transform: scale(1.05); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

// Fog/Mist animation component
const FogAnimation = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-10">
      <div 
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(to bottom, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.3) 50%, rgba(255,255,255,0.1) 100%)',
          animation: 'fogMove 8s ease-in-out infinite'
        }}
      />
      <div 
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(to right, transparent 0%, rgba(255,255,255,0.2) 50%, transparent 100%)',
          animation: 'fogMove 12s ease-in-out infinite reverse'
        }}
      />
      <style>{`
        @keyframes fogMove {
          0%, 100% { transform: translateX(-10%) translateY(0); opacity: 0.3; }
          50% { transform: translateX(10%) translateY(-5%); opacity: 0.6; }
        }
      `}</style>
    </div>
  );
};

// Heat haze animation for hot/sunny weather
const HeatHazeAnimation = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-10">
      {[...Array(5)].map((_, i) => (
        <div
          key={i}
          className="absolute w-full h-1 bg-gradient-to-r from-transparent via-white/10 to-transparent"
          style={{
            top: `${20 + i * 15}%`,
            animation: `heatHaze ${3 + i * 0.5}s ease-in-out ${i * 0.3}s infinite`
          }}
        />
      ))}
      <style>{`
        @keyframes heatHaze {
          0%, 100% { transform: translateY(0) scaleY(1); opacity: 0.1; }
          50% { transform: translateY(-20px) scaleY(1.5); opacity: 0.3; }
        }
      `}</style>
    </div>
  );
};

// Rainbow animation for after rain
const RainbowAnimation = () => {
  return (
    <div className="absolute top-0 left-1/2 transform -translate-x-1/2 overflow-hidden pointer-events-none z-10">
      <div 
        className="w-96 h-48 opacity-30"
        style={{
          background: 'conic-gradient(from 180deg at 50% 100%, transparent, red, orange, yellow, green, blue, indigo, violet, transparent)',
          borderRadius: '50% 50% 0 0',
          animation: 'rainbowFade 4s ease-in-out infinite'
        }}
      />
      <style>{`
        @keyframes rainbowFade {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </div>
  );
};

// Main WeatherAnimations component
const WeatherAnimations = ({ condition, isDay, temp }) => {
  if (!condition) return null;

  const conditionLower = condition.toLowerCase();
  const isHot = temp > 30;

  return (
    <>
      {/* Day/Night base animations */}
      {isDay ? <SunRaysAnimation temp={temp} /> : <><StarsAnimation /><MoonGlowAnimation /></>}
      
      {/* Weather-specific animations */}
      {conditionLower.includes('rain') && <RainAnimation />}
      {conditionLower.includes('snow') && <SnowAnimation />}
      {(conditionLower.includes('wind') || conditionLower.includes('mist')) && <WindAnimation />}
      {conditionLower.includes('cloud') && <CloudAnimation />}
      {(conditionLower.includes('thunder') || conditionLower.includes('storm')) && <><RainAnimation /><LightningAnimation /></>}
      {conditionLower.includes('fog') || conditionLower.includes('mist') ? <FogAnimation /> : null}
      {isDay && isHot && conditionLower.includes('clear') && <HeatHazeAnimation />}
      {conditionLower.includes('rain') && isDay && <RainbowAnimation />}
    </>
  );
};

export default WeatherAnimations;

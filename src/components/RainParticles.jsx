import { useState, useEffect, useMemo } from 'react';

const RainParticles = ({ isActive, intensity = 'medium' }) => {
  const [particles, setParticles] = useState([]);
  
  // Particle configuration based on intensity
  const intensityConfig = {
    light: { count: 30, speed: 2, size: 'w-0.5 h-2' },
    medium: { count: 60, speed: 3, size: 'w-1 h-3' },
    heavy: { count: 100, speed: 4, size: 'w-1.5 h-4' }
  };
  
  const config = intensityConfig[intensity] || intensityConfig.medium;
  
  // Generate initial particles
  useEffect(() => {
    if (!isActive) {
      setParticles([]);
      return;
    }
    
    const newParticles = Array.from({ length: config.count }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      speed: config.speed + Math.random() * 2,
      delay: Math.random() * 5,
      opacity: 0.4 + Math.random() * 0.4
    }));
    
    setParticles(newParticles);
  }, [isActive, config.count, config.speed]);
  
  // Animation effect
  useEffect(() => {
    if (!isActive) return;
    
    const interval = setInterval(() => {
      setParticles(prev => 
        prev.map(particle => ({
          ...particle,
          y: particle.y > 100 ? -10 : particle.y + particle.speed,
          x: particle.x + (Math.sin(particle.y * 0.02) * 0.3)
        }))
      );
    }, 50);
    
    return () => clearInterval(interval);
  }, [isActive]);
  
  if (!isActive) return null;
  
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((particle) => (
        <div
          key={particle.id}
          className={`absolute ${config.size} bg-gradient-to-b from-blue-300/80 to-blue-500/60 rounded-full animate-pulse`}
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            opacity: particle.opacity,
            animationDelay: `${particle.delay}s`,
            filter: 'blur(0.5px)'
          }}
        />
      ))}
      
      {/* Water droplet effects */}
      <div className="absolute inset-0">
        {Array.from({ length: 15 }).map((_, i) => (
          <div
            key={`droplet-${i}`}
            className="absolute w-1 h-1 bg-blue-400/30 rounded-full animate-ping"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDuration: `${2 + Math.random() * 3}s`,
              animationDelay: `${Math.random() * 2}s`
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default RainParticles;
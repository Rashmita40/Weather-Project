const API_KEY = "2e0a5d979e860ec39518da754525fda2";

export const getBackgroundGradient = (condition, isDay = true, temp = null) => {
  if (!condition) return isDay ? "from-cyan-400 to-blue-500" : "from-slate-800 to-purple-900";
  
  const conditionLower = condition.toLowerCase();
  
  // Temperature-based color adjustments
  let tempClass = "";
  if (temp !== null) {
    if (temp > 35) {
      // Hot - warm orange/red tones
      tempClass = "via-orange-500";
    } else if (temp > 25) {
      // Warm - yellow/orange tones
      tempClass = "via-yellow-400";
    } else if (temp < 0) {
      // Very cold - icy blue
      tempClass = "via-blue-300";
    } else if (temp < 10) {
      // Cold - blue/purple tones
      tempClass = "via-blue-400";
    } else {
      // Mild - neutral tones
      tempClass = "via-white";
    }
  }
  
  if (!isDay) {
    // Night time gradients
    if (conditionLower.includes("clear")) {
      return `from-slate-900 ${tempClass} to-purple-900`;
    } else if (conditionLower.includes("cloud")) {
      return `from-gray-900 ${tempClass} to-slate-800`;
    } else if (conditionLower.includes("rain") || conditionLower.includes("drizzle")) {
      return `from-slate-900 ${tempClass} to-indigo-900`;
    } else if (conditionLower.includes("thunder") || conditionLower.includes("storm")) {
      return `from-gray-900 ${tempClass} to-purple-950`;
    }
    return `from-slate-900 ${tempClass} to-purple-950`;
  }
  
  // Day time gradients with temperature variations
  if (conditionLower.includes("rain") || conditionLower.includes("drizzle")) {
    return `from-indigo-600 ${tempClass} to-purple-600`;
  } else if (conditionLower.includes("clear") || conditionLower.includes("sun")) {
    // Clear day with sun glow
    return `from-orange-400 ${tempClass} to-yellow-400`;
  } else if (conditionLower.includes("cloud")) {
    return `from-gray-400 ${tempClass} to-slate-600`;
  } else if (conditionLower.includes("snow")) {
    return `from-blue-200 ${tempClass} to-blue-400`;
  } else if (conditionLower.includes("thunder") || conditionLower.includes("storm")) {
    return `from-gray-800 ${tempClass} to-purple-800`;
  } else if (conditionLower.includes("mist") || conditionLower.includes("fog")) {
    return `from-gray-300 ${tempClass} to-gray-500`;
  }
  
  return `from-cyan-400 ${tempClass} to-blue-500`;
};

export const isDayTime = (sunrise, sunset, currentTime = Date.now() / 1000) => {
  return currentTime >= sunrise && currentTime < sunset;
};

export const getWeatherAdvice = (condition) => {
  if (!condition) return "Have a nice day!";
  
  const conditionLower = condition.toLowerCase();
  
  if (conditionLower.includes("rain")) {
    return "Carry an umbrella and wear waterproof shoes";
  } else if (conditionLower.includes("clear")) {
    return "Perfect day! Wear sunglasses and stay hydrated";
  } else if (conditionLower.includes("cloud")) {
    return "Might be gloomy, carry a light jacket";
  } else if (conditionLower.includes("snow")) {
    return "Bundle up! Wear warm clothes and boots";
  } else if (conditionLower.includes("thunder") || conditionLower.includes("storm")) {
    return "Stay indoors if possible, avoid open areas";
  } else if (conditionLower.includes("mist") || conditionLower.includes("fog")) {
    return "Drive carefully, visibility may be low";
  }
  
  return "Have a nice day!";
};

export const getWeatherIconUrl = (iconCode) => {
  return `https://openweathermap.org/img/wn/${iconCode}@4x.png`;
};

// Clean city name for better search results
export const cleanCityName = (city) => {
  if (!city) return '';
  
  // Remove common suffixes that cause search failures
  const suffixesToRemove = [
    'Municipal Corporation',
    'Municipality',
    'Corporation',
    'District',
    'County',
    'Province',
    'State of',
    'City of',
    'Town of',
    'Village of',
    'Greater',
    'Metropolitan',
    'Urban',
    'Rural'
  ];
  
  let cleaned = city.trim();
  
  // Remove suffixes
  suffixesToRemove.forEach(suffix => {
    const regex = new RegExp(`\\b${suffix}\\b`, 'gi');
    cleaned = cleaned.replace(regex, '');
  });
  
  // Remove extra whitespace
  cleaned = cleaned.replace(/\s+/g, ' ').trim();
  
  // Remove trailing commas
  cleaned = cleaned.replace(/,+$/, '').trim();
  
  return cleaned;
};

// Extract main city name from full location string
export const extractCityName = (locationString) => {
  if (!locationString) return '';
  
  // Split by common separators and take the first part
  const separators = [',', '-', '|', '/', '\\'];
  let city = locationString;
  
  separators.forEach(sep => {
    if (city.includes(sep)) {
      city = city.split(sep)[0];
    }
  });
  
  return cleanCityName(city);
};

export const fetchWeatherData = async (city) => {
  // Try the original city name first
  let response = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
  );
  
  // If failed, try cleaned city name
  if (!response.ok) {
    const cleanedCity = cleanCityName(city);
    if (cleanedCity && cleanedCity !== city) {
      response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(cleanedCity)}&appid=${API_KEY}&units=metric`
      );
    }
  }
  
  // If still failed, try extracting just the main city name
  if (!response.ok) {
    const extractedCity = extractCityName(city);
    if (extractedCity && extractedCity !== city) {
      response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(extractedCity)}&appid=${API_KEY}&units=metric`
      );
    }
  }
  
  // If all attempts failed, try with coordinates lookup
  if (!response.ok) {
    try {
      const geoData = await fetchCityCoordinates(city);
      if (geoData) {
        response = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=${geoData.lat}&lon=${geoData.lon}&appid=${API_KEY}&units=metric`
        );
      }
    } catch (geoError) {
      console.error('Geocoding fallback failed:', geoError);
    }
  }
  
  if (!response.ok) {
    throw new Error(`Weather data not found for "${city}"`);
  }
  
  return response.json();
};

// Fetch city coordinates using OpenWeatherMap Geocoding API
export const fetchCityCoordinates = async (city) => {
  const response = await fetch(
    `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=5&appid=${API_KEY}`
  );
  
  if (!response.ok) {
    throw new Error('Could not find city coordinates');
  }
  
  const data = await response.json();
  
  if (data && data.length > 0) {
    // Return the first (best) match
    return {
      lat: data[0].lat,
      lon: data[0].lon,
      name: data[0].name,
      country: data[0].country,
      state: data[0].state
    };
  }
  
  return null;
};

export const fetchAirQuality = async (lat, lon) => {
  const response = await fetch(
    `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`
  );
  
  if (!response.ok) {
    throw new Error('Air quality data not available');
  }
  
  return response.json();
};

export const getAirQualityInfo = (aqi) => {
  const levels = {
    1: { label: 'Good', color: 'text-green-500', bgColor: 'bg-green-100', description: 'Air quality is satisfactory' },
    2: { label: 'Fair', color: 'text-yellow-500', bgColor: 'bg-yellow-100', description: 'Acceptable air quality' },
    3: { label: 'Moderate', color: 'text-orange-500', bgColor: 'bg-orange-100', description: 'Sensitive groups may experience effects' },
    4: { label: 'Poor', color: 'text-red-500', bgColor: 'bg-red-100', description: 'Health effects possible for everyone' },
    5: { label: 'Very Poor', color: 'text-purple-500', bgColor: 'bg-purple-100', description: 'Health alert: everyone may experience effects' }
  };
  return levels[aqi] || levels[1];
};

export const getMoonPhase = (date = new Date()) => {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  
  let c, e, jd, b;
  
  if (month < 3) {
    year--;
    month += 12;
  }
  
  c = 365.25 * year;
  e = 30.6 * month;
  jd = c + e + day - 694039.09;
  jd /= 29.5305882;
  b = parseInt(jd);
  jd -= b;
  b = Math.round(jd * 8);
  
  if (b >= 8) b = 0;
  
  const phases = [
    { name: 'New Moon', icon: '🌑' },
    { name: 'Waxing Crescent', icon: '🌒' },
    { name: 'First Quarter', icon: '🌓' },
    { name: 'Waxing Gibbous', icon: '🌔' },
    { name: 'Full Moon', icon: '🌕' },
    { name: 'Waning Gibbous', icon: '🌖' },
    { name: 'Last Quarter', icon: '🌗' },
    { name: 'Waning Crescent', icon: '🌘' }
  ];
  
  return phases[b];
};

export const formatDateTime = (date) => {
  return date.toLocaleString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
};

export const formatTime = (date) => {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });
};

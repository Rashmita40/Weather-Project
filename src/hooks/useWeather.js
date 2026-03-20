import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchWeatherData, fetchAirQuality } from '../utils/weatherHelpers';

const REFRESH_INTERVAL = 5 * 60 * 1000; // 5 minutes

export const useWeather = () => {
  const [weather, setWeather] = useState(null);
  const [airQuality, setAirQuality] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [city, setCity] = useState('');
  const intervalRef = useRef(null);

  const fetchWeather = useCallback(async (cityName) => {
    if (!cityName.trim()) {
      setError('Please enter a city name');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await fetchWeatherData(cityName);
      setWeather(data);
      setLastUpdated(new Date());
      setCity(cityName);
      
      // Fetch air quality data
      try {
        const aqData = await fetchAirQuality(data.coord.lat, data.coord.lon);
        setAirQuality(aqData);
      } catch (aqErr) {
        console.error('Air quality fetch failed:', aqErr);
        setAirQuality(null);
      }
    } catch (err) {
      setError(err.message);
      setWeather(null);
      setAirQuality(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshWeather = useCallback(() => {
    if (city) {
      fetchWeather(city);
    }
  }, [city, fetchWeather]);

  // Set up auto-refresh interval
  useEffect(() => {
    if (city && weather) {
      // Clear any existing interval
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }

      // Set up new interval
      intervalRef.current = setInterval(() => {
        fetchWeather(city);
      }, REFRESH_INTERVAL);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [city, weather, fetchWeather]);

  return {
    weather,
    airQuality,
    loading,
    error,
    lastUpdated,
    city,
    fetchWeather,
    refreshWeather,
    setError
  };
};

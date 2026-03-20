import { useState } from 'react';
import { Search, Sparkles } from 'lucide-react';

const SearchBar = ({ onSearch }) => {
  const [city, setCity] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (city.trim()) {
      onSearch(city.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="relative flex items-center gap-2">

        <div className="relative flex-1 group">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Search for a city..."
            className="w-full px-5 py-3.5 pr-12 bg-white/95 backdrop-blur-sm border-2 border-white/60 rounded-2xl shadow-xl text-gray-800 placeholder-gray-400 focus:ring-4 focus:ring-blue-400/30 focus:border-blue-400 outline-none transition-all duration-300"
          />
          <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
        </div>

        <button
          type="submit"
          disabled={!city.trim()}
          className="px-6 py-3.5 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-2xl shadow-xl hover:from-blue-600 hover:to-cyan-600 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4" />
          Search
        </button>
      </div>


    </form>
  );
};

export default SearchBar;

import { useState, useCallback, useEffect, useRef } from 'react';

// Voice assistant configuration
const VOICE_COMMANDS = {
  WEATHER: ['weather', 'temperature', 'how hot', 'how cold', 'current weather'],
  SEARCH: ['search for', 'find weather in', 'check weather for', 'weather in'],
  HELP: ['help', 'commands', 'what can you do'],
  STOP: ['stop', 'cancel', 'never mind']
};

// Language configurations for voice
const LANGUAGES = {
  english: { code: 'en-US', name: 'English (US)', voiceLang: 'en-US' },
  hindi: { code: 'hi-IN', name: 'Hindi (India)', voiceLang: 'hi-IN' },
  odia: { code: 'or-IN', name: 'Odia (India)', voiceLang: 'or-IN' }
};

export const useSpeech = () => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('english');
  const [voices, setVoices] = useState([]);
  const [recognition, setRecognition] = useState(null);
  
  const speechRef = useRef(null);
  
  // Check browser support
  const speechSupported = typeof window !== 'undefined' && 
    !!(window.SpeechRecognition || window.webkitSpeechRecognition) && 
    !!window.speechSynthesis;

  // Initialize speech recognition
  useEffect(() => {
    if (!speechSupported) return;
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognitionInstance = new SpeechRecognition();
    
    recognitionInstance.continuous = false;
    recognitionInstance.interimResults = true;
    recognitionInstance.lang = LANGUAGES[selectedLanguage]?.voiceLang || 'en-US';
    
    recognitionInstance.onstart = () => {
      setIsListening(true);
      setTranscript('');
    };
    
    recognitionInstance.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';
      
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }
      
      setTranscript(finalTranscript || interimTranscript);
    };
    
    recognitionInstance.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
      setTranscript('');
    };
    
    recognitionInstance.onend = () => {
      setIsListening(false);
    };
    
    setRecognition(recognitionInstance);
    
    return () => {
      recognitionInstance.stop();
    };
  }, [speechSupported, selectedLanguage]);

  // Load available voices
  useEffect(() => {
    if (!window.speechSynthesis) return;
    
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
    };
    
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  // Start voice listening
  const startListening = useCallback(() => {
    if (!recognition || isListening) return;
    
    try {
      recognition.lang = LANGUAGES[selectedLanguage]?.voiceLang || 'en-US';
      recognition.start();
    } catch (error) {
      console.error('Failed to start speech recognition:', error);
    }
  }, [recognition, isListening, selectedLanguage]);

  // Stop voice listening
  const stopListening = useCallback(() => {
    if (recognition && isListening) {
      recognition.stop();
    }
  }, [recognition, isListening]);

  // Text-to-speech function
  const speak = useCallback((text, lang = null) => {
    if (!window.speechSynthesis || isSpeaking) return;
    
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    const targetLang = lang || LANGUAGES[selectedLanguage]?.voiceLang || 'en-US';
    
    // Find appropriate voice
    let voice = voices.find(v => v.lang === targetLang) || 
                voices.find(v => v.lang.startsWith(targetLang.split('-')[0])) ||
                voices[0];
    
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = targetLang;
    }
    
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    
    window.speechSynthesis.speak(utterance);
  }, [voices, selectedLanguage, isSpeaking]);

  // Weather-specific speech function
  const speakWeather = useCallback((temp, condition, city, advice = '') => {
    const lang = selectedLanguage;
    let text = '';
    
    if (lang === 'hindi') {
      text = `वर्तमान मौसम ${city} में: तापमान ${Math.round(temp)} डिग्री सेल्सियस है और ${condition} है।`;
      if (advice) text += ` सलाह: ${advice}`;
    } else if (lang === 'odia') {
      text = `${city}ରେ ବର୍ତ୍ତମାନ ପାଣିପାଗ: ତାପମାତ୍ରା ${Math.round(temp)} ଡିଗ୍ରୀ ସେଲସିଅସ୍ ଏବଂ ${condition} ଅଛି।`;
      if (advice) text += ` ପରାମର୍ଶ: ${advice}`;
    } else {
      text = `Current weather in ${city}: Temperature is ${Math.round(temp)} degrees Celsius with ${condition}.`;
      if (advice) text += ` Advice: ${advice}`;
    }
    
    speak(text);
  }, [selectedLanguage, speak]);

  // Process voice commands
  const processVoiceCommand = useCallback((command) => {
    if (!command) return null;
    
    const lowerCommand = command.toLowerCase();
    
    // Check for weather queries
    if (VOICE_COMMANDS.WEATHER.some(keyword => lowerCommand.includes(keyword))) {
      return { type: 'WEATHER_QUERY', content: command };
    }
    
    // Check for search commands
    if (VOICE_COMMANDS.SEARCH.some(keyword => lowerCommand.includes(keyword))) {
      const city = lowerCommand.replace(/.*(search for|find weather in|check weather for|weather in)\s*/i, '').trim();
      return { type: 'SEARCH_CITY', content: city };
    }
    
    // Check for help commands
    if (VOICE_COMMANDS.HELP.some(keyword => lowerCommand.includes(keyword))) {
      return { type: 'HELP_REQUEST', content: command };
    }
    
    // Check for stop commands
    if (VOICE_COMMANDS.STOP.some(keyword => lowerCommand.includes(keyword))) {
      return { type: 'STOP_LISTENING', content: command };
    }
    
    return { type: 'UNKNOWN', content: command };
  }, []);

  // Speak help information
  const speakHelp = useCallback(() => {
    const lang = selectedLanguage;
    let helpText = '';
    
    if (lang === 'hindi') {
      helpText = 'Main aapki madad kar sakta hun. Aap pooch sakte hain: mausam kaisa hai, ya kisi shehar ka mausam dhoondhein.';
    } else if (lang === 'odia') {
      helpText = 'Mu aapankeu sahayya kariparibi. Apana parchaaripaaranti: paanipaga kemiti achhi, kimba kounasi saharara paanipaga khojanthu.';
    } else {
      helpText = 'I can help you. You can ask: what\'s the weather like, or search for weather in any city.';
    }
    
    speak(helpText);
  }, [selectedLanguage, speak]);

  const stopSpeaking = useCallback(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, []);

  return {
    isListening,
    isSpeaking,
    transcript,
    speechSupported,
    selectedLanguage,
    setSelectedLanguage,
    languages: LANGUAGES,
    voices,
    startListening,
    stopListening,
    speak,
    speakWeather,
    speakHelp,
    processVoiceCommand,
    stopSpeaking,
    setTranscript
  };
};

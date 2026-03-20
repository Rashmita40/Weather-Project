import { useState, useEffect } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Bot, HelpCircle } from 'lucide-react';

const VoiceAssistant = ({ 
  isListening, 
  isSpeaking, 
  transcript, 
  speechSupported,
  startListening,
  stopListening,
  speak,
  speakHelp,
  processVoiceCommand,
  onVoiceCommand
}) => {
  const [isActive, setIsActive] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  // Handle voice command processing
  useEffect(() => {
    if (transcript && !isListening) {
      const commandResult = processVoiceCommand(transcript);
      if (commandResult && onVoiceCommand) {
        onVoiceCommand(commandResult);
      }
    }
  }, [transcript, isListening, processVoiceCommand, onVoiceCommand]);

  const toggleAssistant = () => {
    if (!speechSupported) {
      speak('Voice features are not supported in this browser');
      return;
    }
    
    setIsActive(!isActive);
    if (!isActive) {
      speak('Voice assistant activated. How can I help you?');
    } else {
      speak('Voice assistant deactivated.');
    }
  };

  const handleHelp = () => {
    setShowHelp(!showHelp);
    speakHelp();
  };

  if (!speechSupported) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <div className="bg-red-500 text-white px-4 py-2 rounded-full text-sm font-medium shadow-lg">
          Voice not supported
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Floating Voice Assistant Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <div className="relative">
          {/* Main Assistant Button */}
          <button
            onClick={toggleAssistant}
            className={`relative w-16 h-16 rounded-full shadow-2xl transition-all duration-300 transform hover:scale-110 ${
              isActive 
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 animate-pulse' 
                : 'bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600'
            }`}
          >
            <div className="absolute inset-0 rounded-full bg-white/20 backdrop-blur-sm"></div>
            <Bot className={`relative w-8 h-8 text-white ${
              isActive ? 'animate-bounce' : ''
            }`} />
            
            {/* Listening indicator */}
            {isListening && (
              <div className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center animate-ping">
                <Mic className="w-3 h-3 text-white" />
              </div>
            )}
            
            {/* Speaking indicator */}
            {isSpeaking && (
              <div className="absolute -top-1 -left-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                <Volume2 className="w-3 h-3 text-white animate-pulse" />
              </div>
            )}
          </button>

          {/* Assistant Controls */}
          {isActive && (
            <div className="absolute bottom-20 right-0 space-y-3">
              {/* Microphone Control */}
              <button
                onClick={isListening ? stopListening : startListening}
                className={`flex items-center justify-center w-12 h-12 rounded-full shadow-lg transition-all duration-200 ${
                  isListening
                    ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse'
                    : 'bg-white hover:bg-gray-100 text-gray-700'
                }`}
                title={isListening ? "Stop listening" : "Start voice input"}
              >
                {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>

              {/* Help Button */}
              <button
                onClick={handleHelp}
                className="flex items-center justify-center w-12 h-12 bg-white hover:bg-gray-100 rounded-full shadow-lg transition-all duration-200 text-gray-700"
                title="Help"
              >
                <HelpCircle className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Voice Transcript Display */}
      {(isListening || transcript) && (
        <div className="fixed bottom-24 right-6 z-40 max-w-xs">
          <div className="bg-black/80 backdrop-blur-md rounded-2xl p-4 text-white shadow-xl">
            <div className="flex items-center gap-2 mb-2">
              <Mic className="w-4 h-4 text-cyan-400" />
              <span className="text-sm font-medium">
                {isListening ? 'Listening...' : 'You said:'}
              </span>
            </div>
            <p className="text-white/90 text-sm">
              {transcript || 'Say something...'}
            </p>
          </div>
        </div>
      )}

      {/* Help Modal */}
      {showHelp && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div 
            className="absolute inset-0"
            onClick={() => setShowHelp(false)}
          />
          <div className="relative bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl transform animate-slide-up">
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Bot className="w-6 h-6 text-purple-500" />
              Voice Assistant Help
            </h3>
            
            <div className="space-y-3 text-gray-600">
              <div className="flex items-start gap-2">
                <span className="text-lg">🌤️</span>
                <div>
                  <p className="font-medium">Weather Queries</p>
                  <p className="text-sm">Ask "What's the weather like?" or "Current temperature"</p>
                </div>
              </div>
              
              <div className="flex items-start gap-2">
                <span className="text-lg">🔍</span>
                <div>
                  <p className="font-medium">City Search</p>
                  <p className="text-sm">Say "Search for weather in [city name]"</p>
                </div>
              </div>
              
              <div className="flex items-start gap-2">
                <span className="text-lg">⏹️</span>
                <div>
                  <p className="font-medium">Stop Commands</p>
                  <p className="text-sm">Say "Stop" or "Cancel" to end voice input</p>
                </div>
              </div>
            </div>
            
            <button
              onClick={() => setShowHelp(false)}
              className="w-full mt-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:from-purple-600 hover:to-pink-600 transition-all"
            >
              Got it!
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default VoiceAssistant;
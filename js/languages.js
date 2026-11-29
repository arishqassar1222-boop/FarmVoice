// Naye language add karne ke liye bas LANGUAGES me ek line jodiye.
// code = speech recognition + voice language code (BCP-47)
const LANGUAGES = [
  { id: 'hi', name: 'हिन्दी',   code: 'hi-IN', english: 'Hindi' },
  { id: 'en', name: 'English',  code: 'en-IN', english: 'English' },
  { id: 'pa', name: 'ਪੰਜਾਬੀ',   code: 'pa-IN', english: 'Punjabi' },
  { id: 'ur', name: 'اردو',     code: 'ur-IN', english: 'Urdu' },
  { id: 'bn', name: 'বাংলা',    code: 'bn-IN', english: 'Bengali' },
  { id: 'mr', name: 'मराठी',    code: 'mr-IN', english: 'Marathi' },
  { id: 'gu', name: 'ગુજરાતી',  code: 'gu-IN', english: 'Gujarati' },
  { id: 'ta', name: 'தமிழ்',    code: 'ta-IN', english: 'Tamil' },
  { id: 'te', name: 'తెలుగు',   code: 'te-IN', english: 'Telugu' },
  { id: 'kn', name: 'ಕನ್ನಡ',    code: 'kn-IN', english: 'Kannada' },
  { id: 'ml', name: 'മലയാളം',   code: 'ml-IN', english: 'Malayalam' },
  { id: 'or', name: 'ଓଡ଼ିଆ',    code: 'or-IN', english: 'Odia' },
  { id: 'as', name: 'অসমীয়া',  code: 'as-IN', english: 'Assamese' }
];

// Screen ke chhote messages. Jo language yahan nahi hai, wahan English dikhega.
const UI_TEXT = {
  en: {
    idle: 'Tap the mic and ask your question',
    listening: 'Listening… speak now',
    thinking: 'Thinking…',
    speaking: 'Speaking…',
    repeat: 'Listen again', again: 'Ask again',
    you: 'You asked',
    demo: 'Demo answer (not AI)', ai: 'AI answer',
    expert: 'For a serious crop problem, please ask a local agriculture expert or Krishi Vigyan Kendra.',
    noSR: 'Voice input does not work for this language in this browser. Please use Google Chrome, or choose Hindi or English.',
    noMic: 'Microphone is blocked. Please allow the microphone in browser settings.',
    noSpeech: 'I did not hear anything. Tap the mic and try again.',
    noTTS: 'Spoken answers are not available here. Please read the answer on screen.',
    fail: 'Something went wrong. Please try again.'
  },
  hi: {
    idle: 'माइक दबाएँ और अपना सवाल पूछें',
    listening: 'सुन रहा हूँ… बोलिए',
    thinking: 'सोच रहा हूँ…',
    speaking: 'बता रहा हूँ…',
    repeat: 'फिर से सुनें', again: 'दूसरा सवाल',
    you: 'आपका सवाल',
    demo: 'डेमो जवाब (AI नहीं)', ai: 'AI का जवाब',
    expert: 'फसल की गंभीर समस्या हो तो नज़दीकी कृषि विशेषज्ञ या कृषि विज्ञान केंद्र से सलाह लें।',
    noSR: 'इस भाषा में आवाज़ पहचान इस ब्राउज़र में नहीं चलती। कृपया Chrome इस्तेमाल करें या हिन्दी/English चुनें।',
    noMic: 'माइक बंद है। ब्राउज़र सेटिंग में माइक की अनुमति दें।',
    noSpeech: 'कुछ सुनाई नहीं दिया। माइक दबाकर फिर बोलें।',
    noTTS: 'यहाँ आवाज़ में जवाब उपलब्ध नहीं है। कृपया स्क्रीन पर पढ़ें।',
    fail: 'कुछ गड़बड़ हो गई। कृपया फिर कोशिश करें।'
  }
};

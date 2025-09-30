// FIX: Add type declarations for the non-standard Web Speech API to the global Window interface
// to resolve TypeScript errors about 'SpeechRecognition' and 'webkitSpeechRecognition' not existing on 'window'.
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export const speak = (text: string, lang: string = 'de-DE'): void => {
  if ('speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  } else {
    alert("Twoja przeglądarka nie obsługuje syntezatora mowy.");
  }
};

export const listen = (): Promise<string> => {
  return new Promise((resolve, reject) => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      reject("Twoja przeglądarka nie obsługuje rozpoznawania mowy.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'de-DE';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.start();

    recognition.onresult = (event) => {
      const speechResult = event.results[0][0].transcript;
      resolve(speechResult);
    };

    recognition.onspeechend = () => {
      recognition.stop();
    };

    recognition.onerror = (event) => {
      reject(`Błąd rozpoznawania mowy: ${event.error}`);
    };
  });
};
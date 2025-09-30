
import React, { useState } from 'react';
import { Word, PronunciationFeedback } from '../types';
import { speak, listen } from '../services/speechService';
import { getPronunciationFeedback } from '../services/geminiService';
import { VolumeUpIcon, MicrophoneIcon, StarIcon } from './Icons';

interface FlashcardProps {
  word: Word;
  onAnswer: (known: boolean) => void;
}

const PronunciationFeedbackDisplay: React.FC<{ result: PronunciationFeedback }> = ({ result }) => (
    <div className="mt-4 p-3 bg-white/80 rounded-lg text-center">
        <div className="flex justify-center mb-2">
            {[...Array(5)].map((_, i) => (
                <StarIcon key={i} className={`w-6 h-6 ${i < result.score ? 'text-brand-yellow' : 'text-gray-300'}`} filled={i < result.score} />
            ))}
        </div>
        <p className="text-sm text-navy">{result.feedback}</p>
    </div>
);


export const Flashcard: React.FC<FlashcardProps> = ({ word, onAnswer }) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [feedbackResult, setFeedbackResult] = useState<PronunciationFeedback | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFlip = () => {
    if (!isFlipped) {
      setIsFlipped(true);
    }
  };

  const handlePronunciationPractice = async () => {
    setIsListening(true);
    setError(null);
    setFeedbackResult(null);
    try {
      const userPronunciation = await listen();
      const feedback = await getPronunciationFeedback(word.german, userPronunciation);
      if(feedback) {
        setFeedbackResult(feedback);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsListening(false);
    }
  };
  
  const cardFaceClasses = "absolute w-full h-full backface-hidden rounded-2xl shadow-lg p-6 flex flex-col justify-between";

  return (
    <div className="w-full max-w-sm h-96 perspective-1000">
      <div 
        className={`relative w-full h-full transition-transform duration-700 transform-style-3d ${isFlipped ? 'rotate-y-180' : ''}`}
        onClick={handleFlip}
      >
        {/* Front of card */}
        <div className={`${cardFaceClasses} bg-white text-navy`}>
          <div className="flex-grow flex items-center justify-center">
            <h2 className="text-4xl font-bold text-center">{word.german}</h2>
          </div>
          <div className="text-center text-gray-400 text-sm">Dotknij, aby zobaczyć tłumaczenie</div>
        </div>

        {/* Back of card */}
        <div className={`${cardFaceClasses} bg-brand-green text-white rotate-y-180`}>
            <div>
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="text-3xl font-bold">{word.polish}</h3>
                        <p className="text-2xl font-light text-brand-yellow">{word.german}</p>
                    </div>
                    <div className="flex flex-col space-y-2">
                        <button onClick={(e) => { e.stopPropagation(); speak(word.german); }} className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition">
                            <VolumeUpIcon className="w-6 h-6" />
                        </button>
                         <button onClick={(e) => { e.stopPropagation(); handlePronunciationPractice(); }} className={`p-2 rounded-full bg-white/20 hover:bg-white/30 transition ${isListening ? 'animate-pulse' : ''}`} disabled={isListening}>
                            <MicrophoneIcon className="w-6 h-6" />
                        </button>
                    </div>
                </div>
                 <p className="mt-4 text-center italic">"{word.sentence}"</p>
            </div>
             
            {isListening && <div className="text-center text-sm mt-2">Słucham...</div>}
            {error && <div className="text-center text-sm text-red-200 mt-2">{error}</div>}
            {feedbackResult && <PronunciationFeedbackDisplay result={feedbackResult} />}

            <div className="flex justify-around mt-6">
                <button onClick={(e) => { e.stopPropagation(); onAnswer(false); }} className="px-6 py-3 rounded-full font-bold bg-brand-red text-white transition hover:bg-opacity-90">Nie wiem</button>
                <button onClick={(e) => { e.stopPropagation(); onAnswer(true); }} className="px-8 py-3 rounded-full font-bold bg-white text-brand-green transition hover:bg-opacity-90">Wiem</button>
            </div>
        </div>
      </div>
    </div>
  );
};

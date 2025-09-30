
import { GoogleGenAI, Type } from "@google/genai";
import { PronunciationFeedback } from '../types';

if (!process.env.API_KEY) {
    console.warn("API_KEY environment variable not set. Gemini API calls will fail.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export const getPronunciationFeedback = async (word: string, userPronunciation: string): Promise<PronunciationFeedback | null> => {
    const prompt = `
        Jesteś nauczycielem wymowy języka niemieckiego dla osoby mówiącej po polsku.
        Użytkownik próbuje wymówić niemieckie słowo: "${word}".
        Transkrypcja wymowy użytkownika to: "${userPronunciation}".
        Proszę o informację zwrotną w języku polskim.
        Twoja odpowiedź musi być w formacie JSON.
        JSON powinien mieć dwa klucze:
        1. "score": liczba od 1 (słabo) do 5 (doskonale).
        2. "feedback": krótka, zachęcająca i pomocna wskazówka w języku polskim (maksymalnie 2-3 zdania).

        Przykład dla dobrej wymowy:
        {
          "score": 5,
          "feedback": "Doskonale! Twoja wymowa jest bardzo czysta i naturalna."
        }

        Przykład dla słabej wymowy "tschüss":
        {
          "score": 2,
          "feedback": "Niezła próba! Spróbuj zaokrąglić usta bardziej, aby uzyskać dźwięk 'ü', podobny do polskiego 'y' w słowie 'syn', ale z wargami jak do 'u'."
        }
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        score: { type: Type.NUMBER },
                        feedback: { type: Type.STRING }
                    },
                    required: ["score", "feedback"],
                }
            }
        });
        
        const jsonText = response.text.trim();
        const feedback = JSON.parse(jsonText) as PronunciationFeedback;
        return feedback;
    } catch (error) {
        console.error("Error getting pronunciation feedback from Gemini:", error);
        return {
            score: 0,
            feedback: "Wystąpił błąd podczas analizy wymowy. Spróbuj ponownie."
        };
    }
};

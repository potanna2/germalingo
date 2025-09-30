
import { Word, VocabularyList, ProgressData } from './types';

export const ALL_WORDS: Word[] = [
  { id: 1, german: 'die Umwelt', polish: 'środowisko', sentence: 'Wir müssen die Umwelt schützen.', imageUrl: 'https://picsum.photos/400/300?random=1', srsLevel: 0, lastReviewed: null, nextReview: new Date() },
  { id: 2, german: 'die Gesellschaft', polish: 'społeczeństwo', sentence: 'Die Gesellschaft verändert sich ständig.', imageUrl: 'https://picsum.photos/400/300?random=2', srsLevel: 1, lastReviewed: new Date(Date.now() - 86400000), nextReview: new Date() },
  { id: 3, german: 'die Wirtschaft', polish: 'gospodarka', sentence: 'Die Wirtschaft wächst in diesem Jahr.', imageUrl: 'https://picsum.photos/400/300?random=3', srsLevel: 2, lastReviewed: new Date(Date.now() - 3 * 86400000), nextReview: new Date(Date.now() + 4 * 86400000) },
  { id: 4, german: 'die Herausforderung', polish: 'wyzwanie', sentence: 'Das ist eine große Herausforderung für mich.', imageUrl: 'https://picsum.photos/400/300?random=4', srsLevel: 0, lastReviewed: null, nextReview: new Date() },
  { id: 5, german: 'die Entwicklung', polish: 'rozwój', sentence: 'Die persönliche Entwicklung ist sehr wichtig.', imageUrl: 'https://picsum.photos/400/300?random=5', srsLevel: 3, lastReviewed: new Date(Date.now() - 7 * 86400000), nextReview: new Date(Date.now() + 7 * 86400000) },
  { id: 6, german: 'verantwortlich', polish: 'odpowiedzialny', sentence: 'Er ist für das Projekt verantwortlich.', imageUrl: 'https://picsum.photos/400/300?random=6', srsLevel: 1, lastReviewed: new Date(Date.now() - 1 * 86400000), nextReview: new Date() },
  { id: 7, german: 'unterstützen', polish: 'wspierać', sentence: 'Ich werde dich immer unterstützen.', imageUrl: 'https://picsum.photos/400/300?random=7', srsLevel: 0, lastReviewed: null, nextReview: new Date() },
  { id: 8, german: 'die Beziehung', polish: 'związek, relacja', sentence: 'Sie haben eine gute Beziehung.', imageUrl: 'https://picsum.photos/400/300?random=8', srsLevel: 4, lastReviewed: new Date(Date.now() - 14 * 86400000), nextReview: new Date(Date.now() + 16 * 86400000) },
  { id: 9, german: 'die Bildung', polish: 'edukacja', sentence: 'Bildung ist der Schlüssel zum Erfolg.', imageUrl: 'https://picsum.photos/400/300?random=9', srsLevel: 0, lastReviewed: null, nextReview: new Date() },
  { id: 10, german: 'die Gesundheit', polish: 'zdrowie', sentence: 'Deine Gesundheit ist das Wichtigste.', imageUrl: 'https://picsum.photos/400/300?random=10', srsLevel: 2, lastReviewed: new Date(Date.now() - 3 * 86400000), nextReview: new Date(Date.now() + 4 * 86400000) },
];

export const VOCABULARY_LISTS: VocabularyList[] = [
    { id: 'podroze', name: 'Podróże', words: [1, 4, 7] },
    { id: 'praca', name: 'Praca', words: [5, 6, 8] },
    { id: 'spoleczenstwo', name: 'Społeczeństwo', words: [2, 3, 9, 10] },
];

export const MOCK_PROGRESS_DATA: ProgressData = {
    masteredWords: 125,
    dailyGoal: 20,
    streak: 14,
    consistency: [
        { day: 'Pn', words: 25 },
        { day: 'Wt', words: 18 },
        { day: 'Śr', words: 22 },
        { day: 'Cz', words: 30 },
        { day: 'Pt', words: 15 },
        { day: 'Sb', words: 10 },
        { day: 'Nd', words: 20 },
    ]
};


import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Word, Tab, ProgressData, VocabularyList } from './types';
import { ALL_WORDS, VOCABULARY_LISTS, MOCK_PROGRESS_DATA } from './constants';
import { LearnIcon, ReviewIcon, ProgressIcon, ProfileIcon, ChevronLeftIcon, ChevronRightIcon, PlusIcon, CloseIcon, PencilIcon } from './components/Icons';
import { Flashcard } from './components/Flashcard';
import { ProgressChart } from './components/ProgressChart';

// Helper to get words for review
const getWordsToReview = (words: Word[]) => words.filter(word => new Date() >= word.nextReview);

// SRS intervals (in days)
const srsIntervals = [1, 3, 7, 14, 30, 60, 120];

// Learn Screen Component
const LearnScreen: React.FC<{ words: Word[], onWordAnswer: (wordId: number, known: boolean) => void }> = ({ words, onWordAnswer }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const wordsToLearn = useMemo(() => words.filter(w => w.srsLevel === 0), [words]);

    useEffect(() => {
        if (wordsToLearn.length > 0 && currentIndex >= wordsToLearn.length) {
            setCurrentIndex(0);
        }
    }, [currentIndex, wordsToLearn.length]);

    const handleAnswer = (known: boolean) => {
        if (!wordsToLearn[currentIndex]) return;
        onWordAnswer(wordsToLearn[currentIndex].id, known);
        setTimeout(() => {
            setCurrentIndex((prev) => prev + 1);
        }, 500); // Wait for card flip animation
    };

    if (wordsToLearn.length === 0) {
        return <div className="text-center p-8 text-navy">Gratulacje! Nauczyłeś się wszystkich nowych słówek na dziś.</div>
    }

    if (currentIndex >= wordsToLearn.length) {
        return null; // Render nothing briefly while useEffect corrects the index
    }

    return (
        <div className="flex flex-col items-center justify-center h-full p-4">
            <Flashcard key={wordsToLearn[currentIndex].id} word={wordsToLearn[currentIndex]} onAnswer={handleAnswer} />
            <div className="mt-4 text-navy">{currentIndex + 1} / {wordsToLearn.length}</div>
        </div>
    );
};

// Review Screen Component
const ReviewScreen: React.FC<{ words: Word[], onWordAnswer: (wordId: number, known: boolean) => void }> = ({ words, onWordAnswer }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const wordsToReview = useMemo(() => getWordsToReview(words).filter(w => w.srsLevel > 0), [words]);

    const handleAnswer = (known: boolean) => {
        if (!wordsToReview[currentIndex]) return;
        onWordAnswer(wordsToReview[currentIndex].id, known);
        setTimeout(() => {
           setCurrentIndex(prev => prev + 1);
        }, 500);
    };

     const next = () => setCurrentIndex(prev => Math.min(prev + 1, wordsToReview.length - 1));
     const prev = () => setCurrentIndex(prev => Math.max(prev - 1, 0));

    if (wordsToReview.length === 0) {
        return <div className="text-center p-8 text-navy">Świetnie! Nie masz żadnych słówek do powtórki na ten moment.</div>;
    }
    
    if (currentIndex >= wordsToReview.length) {
        return <div className="text-center p-8 text-navy">Dobrze zrobione! Ukończyłeś sesję powtórek na dziś.</div>;
    }

    return (
        <div className="flex flex-col items-center justify-center h-full p-4">
            <h1 className="text-2xl font-bold text-navy mb-4">Powtórka</h1>
            <Flashcard key={wordsToReview[currentIndex].id} word={wordsToReview[currentIndex]} onAnswer={handleAnswer} />
             <div className="flex items-center justify-between w-full max-w-sm mt-4 text-navy">
                <button onClick={prev} disabled={currentIndex === 0} className="p-2 rounded-full bg-white/50 disabled:opacity-50"><ChevronLeftIcon className="w-6 h-6"/></button>
                <span>{currentIndex + 1} / {wordsToReview.length}</span>
                <button onClick={next} disabled={currentIndex >= wordsToReview.length - 1} className="p-2 rounded-full bg-white/50 disabled:opacity-50"><ChevronRightIcon className="w-6 h-6"/></button>
            </div>
        </div>
    );
};

// Progress Screen Component
const ProgressScreen: React.FC<{ progress: ProgressData }> = ({ progress }) => {
    return (
        <div className="p-4 text-navy">
            <h1 className="text-3xl font-bold mb-6">Twój Postęp</h1>
            <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-white p-4 rounded-xl shadow">
                    <div className="text-3xl font-bold">{progress.masteredWords}</div>
                    <div className="text-sm text-gray-600">Opanowane słówka</div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow">
                    <div className="text-3xl font-bold">{progress.streak} 🔥</div>
                    <div className="text-sm text-gray-600">Dni w serii</div>
                </div>
            </div>
            <div className="bg-white p-4 rounded-xl shadow">
                <h2 className="text-xl font-bold mb-4">Konsystencja w tym tygodniu</h2>
                <ProgressChart data={progress.consistency} />
            </div>
        </div>
    );
};

// Modal Component
const Modal: React.FC<{ isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }> = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-sm m-4" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-navy">{title}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <CloseIcon className="w-6 h-6" />
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
};

// List Detail Screen Component
const ListDetailScreen: React.FC<{
    list: VocabularyList;
    words: Word[];
    onBack: () => void;
    onAddNewWord: (listId: string, wordData: { german: string, polish: string, sentence: string }) => void;
    onUpdateWord: (wordId: number, updatedData: { german: string, polish: string, sentence: string }) => void;
}> = ({ list, words, onBack, onAddNewWord, onUpdateWord }) => {
    const [isAddWordModalOpen, setIsAddWordModalOpen] = useState(false);
    const [german, setGerman] = useState('');
    const [polish, setPolish] = useState('');
    const [sentence, setSentence] = useState('');
    
    const [editingWord, setEditingWord] = useState<Word | null>(null);
    const [editGerman, setEditGerman] = useState('');
    const [editPolish, setEditPolish] = useState('');
    const [editSentence, setEditSentence] = useState('');

    const listWords = useMemo(() => words.filter(word => list.words.includes(word.id)), [words, list]);

    useEffect(() => {
        if (editingWord) {
            setEditGerman(editingWord.german);
            setEditPolish(editingWord.polish);
            setEditSentence(editingWord.sentence);
        }
    }, [editingWord]);

    const handleAddWord = (e: React.FormEvent) => {
        e.preventDefault();
        if (german.trim() && polish.trim() && sentence.trim()) {
            onAddNewWord(list.id, { german, polish, sentence });
            setGerman('');
            setPolish('');
            setSentence('');
            setIsAddWordModalOpen(false);
        }
    };
    
    const handleOpenEditModal = (word: Word) => {
        setEditingWord(word);
    };

    const handleCloseEditModal = () => {
        setEditingWord(null);
    };

    const handleUpdateWordSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingWord && editGerman.trim() && editPolish.trim() && editSentence.trim()) {
            onUpdateWord(editingWord.id, { german: editGerman, polish: editPolish, sentence: editSentence });
            handleCloseEditModal();
        }
    };


    return (
        <div className="p-4 text-navy h-full flex flex-col">
            <header className="flex items-center mb-6">
                <button onClick={onBack} className="mr-4 p-2 rounded-full hover:bg-black/10">
                    <ChevronLeftIcon className="w-6 h-6" />
                </button>
                <h1 className="text-3xl font-bold">{list.name}</h1>
            </header>

            <div className="flex-grow overflow-y-auto space-y-3 pb-20">
                {listWords.length > 0 ? listWords.map(word => (
                    <div key={word.id} className="bg-white p-4 rounded-xl shadow flex justify-between items-center">
                        <div>
                            <p className="font-bold text-lg">{word.german}</p>
                            <p className="text-gray-600">{word.polish}</p>
                        </div>
                        <button onClick={() => handleOpenEditModal(word)} className="p-2 text-gray-400 hover:text-brand-green rounded-full">
                            <PencilIcon className="w-5 h-5" />
                        </button>
                    </div>
                )) : (
                    <div className="text-center text-gray-500 mt-10">
                        <p>Ta lista jest pusta.</p>
                        <p>Dodaj swoje pierwsze słówko!</p>
                    </div>
                )}
            </div>

            <div className="fixed bottom-0 left-0 right-0 p-4 max-w-md mx-auto bg-light-blue">
                <button onClick={() => setIsAddWordModalOpen(true)} className="w-full py-3 bg-brand-green text-white font-bold rounded-xl shadow hover:bg-opacity-90 transition flex items-center justify-center">
                    <PlusIcon className="w-6 h-6 mr-2" />
                    Dodaj nowe słówko
                </button>
            </div>
            
            <Modal isOpen={isAddWordModalOpen} onClose={() => setIsAddWordModalOpen(false)} title="Dodaj nowe słówko">
                <form onSubmit={handleAddWord}>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Niemiecki</label>
                            <input type="text" value={german} onChange={e => setGerman(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-green focus:border-brand-green" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Polski</label>
                            <input type="text" value={polish} onChange={e => setPolish(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-green focus:border-brand-green" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Zdanie</label>
                            <input type="text" value={sentence} onChange={e => setSentence(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-green focus:border-brand-green" required />
                        </div>
                    </div>
                    <div className="mt-6 flex justify-end">
                        <button type="button" onClick={() => setIsAddWordModalOpen(false)} className="mr-2 px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300">Anuluj</button>
                        <button type="submit" className="px-4 py-2 text-white bg-brand-green rounded-md hover:bg-opacity-90">Zapisz</button>
                    </div>
                </form>
            </Modal>

            <Modal isOpen={!!editingWord} onClose={handleCloseEditModal} title="Edytuj słówko">
                <form onSubmit={handleUpdateWordSubmit}>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Niemiecki</label>
                            <input type="text" value={editGerman} onChange={e => setEditGerman(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-green focus:border-brand-green" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Polski</label>
                            <input type="text" value={editPolish} onChange={e => setEditPolish(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-green focus:border-brand-green" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Zdanie</label>
                            <input type="text" value={editSentence} onChange={e => setEditSentence(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-green focus:border-brand-green" required />
                        </div>
                    </div>
                    <div className="mt-6 flex justify-end">
                        <button type="button" onClick={handleCloseEditModal} className="mr-2 px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300">Anuluj</button>
                        <button type="submit" className="px-4 py-2 text-white bg-brand-green rounded-md hover:bg-opacity-90">Zapisz zmiany</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

// Profile Screen Component
const ProfileScreen: React.FC<{
    lists: VocabularyList[];
    onSelectList: (listId: string) => void;
    onAddNewList: (name: string) => void;
}> = ({ lists, onSelectList, onAddNewList }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newListName, setNewListName] = useState('');

    const handleAddList = (e: React.FormEvent) => {
        e.preventDefault();
        if (newListName.trim()) {
            onAddNewList(newListName.trim());
            setNewListName('');
            setIsModalOpen(false);
        }
    };

    return (
        <div className="p-4 text-navy">
            <h1 className="text-3xl font-bold mb-6">Listy Słówek</h1>
            <div className="space-y-3">
                {lists.map(list => (
                    <div key={list.id} onClick={() => onSelectList(list.id)} className="bg-white p-4 rounded-xl shadow flex justify-between items-center cursor-pointer hover:shadow-md transition">
                        <span className="font-semibold">{list.name}</span>
                        <div className="flex items-center space-x-2">
                           <span className="text-sm text-gray-500 bg-light-blue px-2 py-1 rounded-full">{list.words.length} słówek</span>
                           <ChevronRightIcon className="w-5 h-5 text-gray-400"/>
                        </div>
                    </div>
                ))}
            </div>
             <button onClick={() => setIsModalOpen(true)} className="mt-6 w-full py-3 bg-brand-green text-white font-bold rounded-xl shadow hover:bg-opacity-90 transition flex items-center justify-center">
                <PlusIcon className="w-6 h-6 mr-2" />
                Stwórz nową listę
            </button>
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Stwórz nową listę">
                <form onSubmit={handleAddList}>
                    <label className="block text-sm font-medium text-gray-700">Nazwa listy</label>
                    <input 
                        type="text" 
                        value={newListName}
                        onChange={(e) => setNewListName(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-green focus:border-brand-green"
                        required 
                    />
                    <div className="mt-6 flex justify-end">
                        <button type="button" onClick={() => setIsModalOpen(false)} className="mr-2 px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300">Anuluj</button>
                        <button type="submit" className="px-4 py-2 text-white bg-brand-green rounded-md hover:bg-opacity-90">Stwórz</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};


// Bottom Navigation Component
const BottomNav: React.FC<{ activeTab: Tab; setActiveTab: (tab: Tab) => void }> = ({ activeTab, setActiveTab }) => {
    const navItems = [
        { id: Tab.Learn, icon: LearnIcon, label: 'Ucz się' },
        { id: Tab.Review, icon: ReviewIcon, label: 'Powtórz' },
        { id: Tab.Progress, icon: ProgressIcon, label: 'Postęp' },
        { id: Tab.Profile, icon: ProfileIcon, label: 'Listy' },
    ];

    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-white shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
            <div className="flex justify-around max-w-md mx-auto">
                {navItems.map(item => (
                    <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        className={`flex flex-col items-center justify-center w-full py-2 px-1 text-center transition-colors duration-200 ${
                            activeTab === item.id ? 'text-brand-green' : 'text-gray-400 hover:text-brand-green'
                        }`}
                    >
                        <item.icon className="w-7 h-7 mb-1" />
                        <span className="text-xs font-semibold">{item.label}</span>
                    </button>
                ))}
            </div>
        </nav>
    );
};


export default function App() {
    const [words, setWords] = useState<Word[]>(() => {
        try {
            const savedWords = localStorage.getItem('germaLingoWords');
            if (savedWords) {
                const parsedWords = JSON.parse(savedWords) as Word[];
                return parsedWords.map(word => ({
                    ...word,
                    lastReviewed: word.lastReviewed ? new Date(word.lastReviewed) : null,
                    nextReview: new Date(word.nextReview),
                }));
            }
        } catch (error) {
            console.error("Failed to parse words from localStorage", error);
        }
        return ALL_WORDS;
    });

    const [lists, setLists] = useState<VocabularyList[]>(() => {
        try {
            const savedLists = localStorage.getItem('germaLingoLists');
            return savedLists ? JSON.parse(savedLists) : VOCABULARY_LISTS;
        } catch (error) {
            console.error("Failed to parse lists from localStorage", error);
        }
        return VOCABULARY_LISTS;
    });

    const [activeTab, setActiveTab] = useState<Tab>(Tab.Profile);
    const [view, setView] = useState<'main' | 'listDetail'>('main');
    const [selectedListId, setSelectedListId] = useState<string | null>(null);
    
    useEffect(() => {
        try {
            localStorage.setItem('germaLingoWords', JSON.stringify(words));
        } catch (error) {
            console.error("Failed to save words to localStorage", error);
        }
    }, [words]);

    useEffect(() => {
        try {
            localStorage.setItem('germaLingoLists', JSON.stringify(lists));
        } catch (error) {
            console.error("Failed to save lists to localStorage", error);
        }
    }, [lists]);


    const handleWordAnswer = useCallback((wordId: number, known: boolean) => {
        setWords(prevWords => {
            const newWords = [...prevWords];
            const wordIndex = newWords.findIndex(w => w.id === wordId);
            if (wordIndex === -1) return prevWords;

            const word = { ...newWords[wordIndex] };
            word.lastReviewed = new Date();
            
            if (known) {
                word.srsLevel = Math.min(word.srsLevel + 1, srsIntervals.length -1);
            } else {
                word.srsLevel = Math.max(0, word.srsLevel - 1);
            }
            
            const intervalDays = word.srsLevel > 0 ? srsIntervals[word.srsLevel - 1] : 0;
            const nextReviewDate = new Date();
            if (intervalDays > 0) {
               nextReviewDate.setDate(nextReviewDate.getDate() + intervalDays);
            }
            word.nextReview = nextReviewDate;

            newWords[wordIndex] = word;
            return newWords;
        });
    }, []);

    const handleAddNewList = (name: string) => {
        const newList: VocabularyList = {
            id: `${name.toLowerCase().replace(/\s/g, '-')}-${Date.now()}`,
            name,
            words: [],
        };
        setLists(prev => [...prev, newList]);
    };

    const handleAddNewWord = (listId: string, wordData: { german: string, polish: string, sentence: string }) => {
        const newWord: Word = {
            id: words.length > 0 ? Math.max(...words.map(w => w.id)) + 1 : 1,
            ...wordData,
            srsLevel: 0,
            lastReviewed: null,
            nextReview: new Date(),
        };

        setWords(prev => [...prev, newWord]);
        setLists(prev => prev.map(list => 
            list.id === listId 
                ? { ...list, words: [...list.words, newWord.id] } 
                : list
        ));
    };

    const handleUpdateWord = useCallback((wordId: number, updatedData: { german: string; polish: string; sentence: string }) => {
        setWords(prevWords =>
            prevWords.map(word =>
                word.id === wordId
                    ? { ...word, ...updatedData }
                    : word
            )
        );
    }, []);

    const handleSelectList = (listId: string) => {
        setSelectedListId(listId);
        setView('listDetail');
    };

    const handleBackFromList = () => {
        setSelectedListId(null);
        setView('main');
    };

    const renderContent = () => {
        switch (activeTab) {
            case Tab.Learn:
                return <LearnScreen words={words} onWordAnswer={handleWordAnswer} />;
            case Tab.Review:
                return <ReviewScreen words={words} onWordAnswer={handleWordAnswer} />;
            case Tab.Progress:
                return <ProgressScreen progress={MOCK_PROGRESS_DATA} />;
            case Tab.Profile:
                return <ProfileScreen lists={lists} onSelectList={handleSelectList} onAddNewList={handleAddNewList} />;
            default:
                return <LearnScreen words={words} onWordAnswer={handleWordAnswer} />;
        }
    };
    
    const selectedList = useMemo(() => {
        if (!selectedListId) return null;
        return lists.find(l => l.id === selectedListId) ?? null;
    }, [selectedListId, lists]);

    return (
        <HashRouter>
            <div className="font-sans bg-beige min-h-screen pb-20">
                <main className="max-w-md mx-auto bg-light-blue h-full min-h-screen">
                    <Routes>
                        <Route path="/" element={
                            <>
                                {view === 'main' && renderContent()}
                                {view === 'listDetail' && selectedList && (
                                    <ListDetailScreen 
                                        list={selectedList} 
                                        words={words} 
                                        onBack={handleBackFromList}
                                        onAddNewWord={handleAddNewWord}
                                        onUpdateWord={handleUpdateWord}
                                    />
                                )}
                                {view === 'main' && <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />}
                            </>
                        } />
                        <Route path="*" element={<Navigate to="/" />} />
                    </Routes>
                </main>
            </div>
             <style>{`
                .perspective-1000 { perspective: 1000px; }
                .transform-style-3d { transform-style: preserve-3d; }
                .rotate-y-180 { transform: rotateY(180deg); }
                .backface-hidden { backface-visibility: hidden; -webkit-backface-visibility: hidden; }
            `}</style>
        </HashRouter>
    );
}

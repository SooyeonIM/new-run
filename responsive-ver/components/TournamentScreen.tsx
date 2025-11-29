import React, { useState, useEffect } from 'react';
import { ArrowLeft, Trophy } from 'lucide-react';
import { Animal } from '../types';
import Button from './Button';

// Declare confetti on window
declare global {
    interface Window {
        confetti: any;
    }
}

interface RandomRecord {
    animal: Animal;
    distance: number;
    time: number;
    speed: number;
}

interface TournamentScreenProps {
    records: RandomRecord[];
    onBack: () => void;
}

const TournamentScreen: React.FC<TournamentScreenProps> = ({ records, onBack }) => {
    const [queue, setQueue] = useState<RandomRecord[]>([]);
    const [currentKing, setCurrentKing] = useState<RandomRecord | null>(null);
    const [challenger, setChallenger] = useState<RandomRecord | null>(null);
    const [round, setRound] = useState(0);
    const [winner, setWinner] = useState<RandomRecord | null>(null);
    const [feedback, setFeedback] = useState<'CORRECT' | 'WRONG' | null>(null);

    // For bracket visualization
    const [eliminated, setEliminated] = useState<RandomRecord[]>([]);

    useEffect(() => {
        if (records.length > 0) {
            // Shuffle for randomness
            const shuffled = [...records].sort(() => Math.random() - 0.5);

            setCurrentKing(shuffled[0]);
            setChallenger(shuffled[1]);
            setQueue(shuffled.slice(2));
            setRound(1);
            setWinner(null);
            setEliminated([]);
        }
    }, [records]);

    const fireConfetti = () => {
        const duration = 3000;
        const end = Date.now() + duration;

        const frame = () => {
            if (window.confetti) {
                window.confetti({
                    particleCount: 5,
                    angle: 60,
                    spread: 55,
                    origin: { x: 0 },
                    colors: ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff']
                });
                window.confetti({
                    particleCount: 5,
                    angle: 120,
                    spread: 55,
                    origin: { x: 1 },
                    colors: ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff']
                });
            }

            if (Date.now() < end) {
                requestAnimationFrame(frame);
            }
        };
        frame();
    };

    const resetTournament = () => {
        if (records.length > 0) {
            // Shuffle for randomness
            const shuffled = [...records].sort(() => Math.random() - 0.5);
            setCurrentKing(shuffled[0]);
            setChallenger(shuffled[1]);
            setQueue(shuffled.slice(2));
            setRound(1);
            setWinner(null);
            setEliminated([]);
        }
    };

    const handleChoice = (selected: RandomRecord) => {
        if (!currentKing || !challenger) return;

        const faster = currentKing.speed >= challenger.speed ? currentKing : challenger;
        const slower = currentKing.speed >= challenger.speed ? challenger : currentKing;

        if (selected.speed === faster.speed) {
            setFeedback('CORRECT');
            setTimeout(() => {
                setFeedback(null);
                setEliminated(prev => [...prev, slower]);

                if (queue.length === 0) {
                    setWinner(selected);
                    setCurrentKing(null);
                    setChallenger(null);
                    fireConfetti();
                } else {
                    const next = queue[0];
                    setQueue(prev => prev.slice(1));
                    setCurrentKing(selected);
                    setChallenger(next);
                    setRound(r => r + 1);
                }
            }, 1000);
        } else {
            setFeedback('WRONG');
            setTimeout(() => {
                setFeedback(null);
                resetTournament();
            }, 1500);
        }
    };

    if (winner) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-yellow-100 to-orange-100 flex flex-col items-center justify-center font-hand p-4">
                <div className="bg-white p-8 rounded-3xl shadow-2xl text-center max-w-lg w-full border-4 border-yellow-400 animate-fade-in-up relative overflow-hidden">
                    <div className="absolute inset-0 bg-yellow-200/20 animate-pulse pointer-events-none"></div>
                    <Trophy className="w-40 h-40 text-yellow-500 mx-auto mb-6 animate-bounce drop-shadow-lg" />
                    <h2 className="text-5xl font-black mb-4 text-gray-800">최종 우승!</h2>
                    <div className="text-[10rem] mb-6 animate-run">{winner.animal.emoji}</div>
                    <div className="text-4xl font-bold text-purple-700 mb-6">{winner.animal.name}</div>

                    <div className="bg-orange-50 p-6 rounded-2xl mb-8 border-2 border-orange-200">
                        <div className="flex justify-between mb-3 items-center">
                            <span className="text-gray-500 text-xl">속력</span>
                            <span className="font-black text-3xl text-orange-600">{winner.speed}</span>
                        </div>
                        <div className="flex justify-between mb-3 items-center">
                            <span className="text-gray-500 text-xl">거리</span>
                            <span className="font-bold text-2xl">{winner.distance}m</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-gray-500 text-xl">시간</span>
                            <span className="font-bold text-2xl">{winner.time}초</span>
                        </div>
                    </div>

                    <Button onClick={onBack} size="lg" className="w-full text-2xl py-4 shadow-lg hover:scale-105 transition-transform">
                        처음으로 돌아가기
                    </Button>
                </div>
            </div>
        );
    }

    if (!currentKing || !challenger) return <div className="min-h-screen flex items-center justify-center text-2xl font-bold">대진표 작성 중...</div>;

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col font-hand">
            {/* Header */}
            <div className="bg-white p-4 shadow-sm flex items-center gap-4 border-b-4 border-slate-200 z-20">
                <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                    <ArrowLeft className="text-gray-600 w-8 h-8" />
                </button>
                <h2 className="text-3xl font-bold text-slate-700">⚔️ 1:1 토너먼트 대결</h2>
            </div>

            <div className="flex-1 flex flex-col items-center p-4 overflow-y-auto">
                {/* Top Section: Title & Bracket Placeholder */}
                <div className="w-full max-w-4xl flex flex-col items-center mb-8">
                    <h1 className="text-4xl md:text-5xl font-black text-gray-800 mb-6 drop-shadow-sm">과연 1등은 누구?</h1>
                    <Trophy className="w-24 h-24 text-yellow-400 mb-4 filter drop-shadow-md" />

                    {/* Simple Bracket Visualization */}
                    <div className="flex items-center gap-2 mb-8 bg-white p-4 rounded-2xl shadow-inner border-2 border-gray-100">
                        {/* Eliminated */}
                        {eliminated.map((p, i) => (
                            <div key={i} className="opacity-40 grayscale scale-75 transition-all">
                                <div className="text-4xl">{p.animal.emoji}</div>
                            </div>
                        ))}
                        {/* Current Match */}
                        <div className="flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-xl border-2 border-blue-200 animate-pulse">
                            <div className="text-5xl">{currentKing.animal.emoji}</div>
                            <span className="font-bold text-xl text-blue-400">VS</span>
                            <div className="text-5xl">{challenger.animal.emoji}</div>
                        </div>
                        {/* Queue */}
                        {queue.map((p, i) => (
                            <div key={i} className="opacity-60 scale-90">
                                <div className="text-4xl">{p.animal.emoji}</div>
                            </div>
                        ))}
                        <div className="ml-4 text-gray-400 font-bold text-xl">?</div>
                    </div>
                </div>

                {/* Bottom Section: Comparison */}
                <div className="w-full max-w-5xl flex flex-col items-center">
                    <h2 className="text-3xl md:text-4xl font-black text-gray-800 mb-8 bg-yellow-100 px-6 py-2 rounded-full shadow-sm">
                        더 빠른 동물을 눌러주세요!
                    </h2>

                    <div className="flex flex-col md:flex-row items-center justify-center gap-8 w-full relative">

                        {/* VS Badge */}
                        <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10 hidden md:block">
                            <div className="bg-red-500 text-white font-black text-3xl p-4 rounded-full shadow-xl border-4 border-white animate-pulse">
                                VS
                            </div>
                        </div>

                        {/* Player 1 Card */}
                        <div
                            className={`flex-1 w-full bg-white rounded-3xl shadow-xl border-b-8 border-blue-400 p-6 flex flex-col items-center cursor-pointer transition-all hover:scale-105 active:scale-95 hover:shadow-2xl ${feedback === 'WRONG' ? 'animate-shake' : ''}`}
                            onClick={() => handleChoice(currentKing)}
                        >
                            <div className="text-8xl md:text-9xl mb-4 transform hover:scale-110 transition-transform">{currentKing.animal.emoji}</div>
                            <h3 className="text-3xl md:text-4xl font-bold text-gray-800 mb-6">{currentKing.animal.name}</h3>

                            <div className="w-full space-y-3 bg-blue-50 p-4 rounded-2xl">
                                <div className="flex justify-between items-center border-b border-blue-100 pb-2">
                                    <span className="text-gray-500 font-bold text-lg">이동 거리</span>
                                    <span className="text-2xl md:text-3xl font-black text-blue-600">{currentKing.distance}m</span>
                                </div>
                                <div className="flex justify-between items-center pt-2">
                                    <span className="text-gray-500 font-bold text-lg">걸린 시간</span>
                                    <span className="text-2xl md:text-3xl font-black text-blue-600">{currentKing.time}초</span>
                                </div>
                            </div>
                        </div>

                        {/* Player 2 Card */}
                        <div
                            className={`flex-1 w-full bg-white rounded-3xl shadow-xl border-b-8 border-red-400 p-6 flex flex-col items-center cursor-pointer transition-all hover:scale-105 active:scale-95 hover:shadow-2xl ${feedback === 'WRONG' ? 'animate-shake' : ''}`}
                            onClick={() => handleChoice(challenger)}
                        >
                            <div className="text-8xl md:text-9xl mb-4 transform hover:scale-110 transition-transform">{challenger.animal.emoji}</div>
                            <h3 className="text-3xl md:text-4xl font-bold text-gray-800 mb-6">{challenger.animal.name}</h3>

                            <div className="w-full space-y-3 bg-red-50 p-4 rounded-2xl">
                                <div className="flex justify-between items-center border-b border-red-100 pb-2">
                                    <span className="text-gray-500 font-bold text-lg">이동 거리</span>
                                    <span className="text-2xl md:text-3xl font-black text-red-600">{challenger.distance}m</span>
                                </div>
                                <div className="flex justify-between items-center pt-2">
                                    <span className="text-gray-500 font-bold text-lg">걸린 시간</span>
                                    <span className="text-2xl md:text-3xl font-black text-red-600">{challenger.time}초</span>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            {/* Feedback Overlay */}
            {feedback && (
                <div className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none bg-black/10 backdrop-blur-[2px]">
                    {feedback === 'CORRECT' ? (
                        <div className="bg-green-500 text-white text-6xl font-black px-12 py-6 rounded-3xl shadow-2xl animate-bounce-in border-4 border-white">
                            정답! ⭕
                        </div>
                    ) : (
                        <div className="bg-red-500 text-white text-4xl md:text-6xl font-black px-12 py-6 rounded-3xl shadow-2xl animate-shake border-4 border-white text-center leading-tight">
                            땡! <br className="md:hidden" /> 처음부터 다시~! 😱
                        </div>
                    )}
                </div>
            )}

        </div>
    );
};

export default TournamentScreen;

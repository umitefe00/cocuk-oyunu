
import React, { useState, useEffect, useRef } from 'react';
import { ScreenType, LogicGameType, AttentionGameType, RobotCommand } from './types';

// --- Assets & Data ---

const COLORS = [
  '#FE4F4F', // Red
  '#FE944F', // Orange
  '#FEC84F', // Yellow
  '#4FFE94', // Green
  '#4FACFE', // Blue
  '#A64FFE', // Purple
];

// SVG Paths for Painting
const SPACESHIP_PATH = "M50 10 L80 80 L50 70 L20 80 Z M50 30 A 5 5 0 1 1 50 40 A 5 5 0 1 1 50 30 M20 80 L10 90 M80 80 L90 90";

// --- TTS Helper ---
const speak = (text: string) => {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'tr-TR';
  utterance.rate = 0.9;
  utterance.pitch = 1.1;
  window.speechSynthesis.speak(utterance);
};

// --- Components ---

const Button = ({ onClick, children, className = '', secondary = false }: any) => (
  <button
    onClick={onClick}
    className={`
      flex items-center justify-center font-bold rounded-2xl transition-all active:scale-95
      ${secondary ? 'bg-gray-100 text-gray-600 shadow-neu-sm' : 'bg-white text-gray-800 shadow-neu'}
      ${className}
    `}
  >
    {children}
  </button>
);

const IconButton = ({ onClick, icon, label, color }: any) => (
  <button
    onClick={onClick}
    className={`
      flex flex-col items-center justify-center p-6 rounded-3xl shadow-neu active:shadow-neu-inset transition-all duration-300
      w-full h-40 border-4 border-transparent hover:border-${color}
    `}
  >
    <span className="text-6xl mb-4 filter drop-shadow-md">{icon}</span>
    <span className="text-xl font-bold text-gray-700">{label}</span>
  </button>
);

const HomeButton = ({ goHome }: { goHome: () => void }) => (
  <button
    onClick={() => {
      speak("Ana menüye dönüyoruz.");
      goHome();
    }}
    className="absolute top-4 left-4 z-50 w-14 h-14 rounded-full bg-white shadow-neu flex items-center justify-center text-2xl active:scale-90 transition-transform text-kid-purple"
  >
    🏠
  </button>
);

const BackButton = ({ goBack }: { goBack: () => void }) => (
  <button
    onClick={() => {
      speak("Geri dönelim.");
      goBack();
    }}
    className="absolute top-4 left-4 z-50 w-14 h-14 rounded-full bg-white shadow-neu flex items-center justify-center text-2xl active:scale-90 transition-transform text-kid-blue"
  >
    ⬅️
  </button>
);

// --- Game Logic Components ---

// 1. LOGIC GAMES
const LogicGames = ({ goBack }: { goBack: () => void }) => {
  const [gameType, setGameType] = useState<LogicGameType | null>(null);
  const [level, setLevel] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  // Game Data
  const matrixQuestions = [
    { q: ['🔴', '🟥', '🔵'], a: '🟦', opts: ['🟦', '🟩', '🔴'] }, // Red Circle->Square : Blue Circle->Square
    { q: ['🐱', '🥛', '🐶'], a: '🦴', opts: ['🥕', '🦴', '🥛'] }, // Cat->Milk : Dog->Bone
  ];
  
  const patternQuestions = [
    { seq: ['🍎', '🍐', '🍎', '🍐'], a: '🍎', opts: ['🍎', '🍐', '🍌'] },
    { seq: ['🔺', '🔻', '🔺', '🔻'], a: '🔺', opts: ['⚪️', '🔻', '🔺'] },
  ];

  const handleAnswer = (selected: string, correct: string) => {
    if (selected === correct) {
      setFeedback('correct');
      speak("Harikasın! Doğru bildin.");
      setTimeout(() => {
        setFeedback(null);
        if (level < 1) setLevel(l => l + 1);
        else {
          speak("Tüm sorular bitti! Tebrikler.");
          setGameType(null); // Return to logic menu
          setLevel(0);
        }
      }, 1500);
    } else {
      setFeedback('wrong');
      speak("Tekrar dene bakalım.");
      setTimeout(() => setFeedback(null), 1000);
    }
  };

  const renderMatrix = () => {
    const q = matrixQuestions[level];
    return (
      <div className="flex flex-col items-center gap-8 mt-12">
        <h2 className="text-2xl font-bold text-kid-blue">Eşleştirmeyi Tamamla</h2>
        <div className="grid grid-cols-2 gap-4 bg-white p-6 rounded-3xl shadow-neu">
          <div className="text-6xl p-4 border-2 border-dashed border-gray-200 rounded-xl flex justify-center items-center">{q.q[0]}</div>
          <div className="text-6xl p-4 border-2 border-dashed border-gray-200 rounded-xl flex justify-center items-center">➡️ {q.q[1]}</div>
          <div className="text-6xl p-4 border-2 border-dashed border-gray-200 rounded-xl flex justify-center items-center">{q.q[2]}</div>
          <div className="text-6xl p-4 border-2 border-kid-blue bg-blue-50 rounded-xl flex justify-center items-center">❓</div>
        </div>
        <div className="flex gap-4">
          {q.opts.map((opt, i) => (
            <Button key={i} onClick={() => handleAnswer(opt, q.a)} className="w-24 h-24 text-5xl">
              {opt}
            </Button>
          ))}
        </div>
      </div>
    );
  };

  const renderPattern = () => {
    const q = patternQuestions[level];
    return (
      <div className="flex flex-col items-center gap-8 mt-12">
        <h2 className="text-2xl font-bold text-kid-purple">Sırada Ne Var?</h2>
        <div className="flex gap-2 bg-white p-6 rounded-3xl shadow-neu">
          {q.seq.map((item, i) => (
            <div key={i} className="text-5xl animate-bounce-small" style={{ animationDelay: `${i * 0.2}s` }}>{item}</div>
          ))}
          <div className="text-5xl bg-gray-100 rounded-lg px-2">❓</div>
        </div>
        <div className="flex gap-4">
          {q.opts.map((opt, i) => (
            <Button key={i} onClick={() => handleAnswer(opt, q.a)} className="w-24 h-24 text-5xl">
              {opt}
            </Button>
          ))}
        </div>
      </div>
    );
  };

  const renderBalance = () => {
    return (
      <div className="flex flex-col items-center gap-8 mt-12">
        <h2 className="text-2xl font-bold text-kid-orange">Hangisi Daha Ağır?</h2>
        <div className="relative w-80 h-40">
           {/* Simple CSS Balance Scale */}
           <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-20 bg-gray-400 rounded-t-lg"></div>
           <div className="absolute bottom-20 left-1/2 -translate-x-1/2 w-64 h-2 bg-gray-600 rounded rotate-[-10deg] transition-transform"></div>
           {/* Left Plate (Heavier) */}
           <button onClick={() => handleAnswer('heavy', 'heavy')} className="absolute bottom-10 left-0 w-24 h-24 bg-white rounded-full shadow-neu flex items-center justify-center text-6xl transform translate-y-4 hover:scale-110 transition-transform">
             🐘
           </button>
           {/* Right Plate (Lighter) */}
           <button onClick={() => handleAnswer('light', 'heavy')} className="absolute bottom-24 right-0 w-20 h-20 bg-white rounded-full shadow-neu flex items-center justify-center text-4xl transform -translate-y-4 hover:scale-110 transition-transform">
             🐁
           </button>
        </div>
        <p className="mt-12 text-gray-500">Ağır olana dokun!</p>
      </div>
    );
  };

  if (!gameType) {
    return (
      <div className="flex flex-col h-full relative p-4 items-center">
        <HomeButton goHome={goBack} />
        <div className="mt-20 w-full max-w-md grid grid-cols-1 gap-6">
          <Button onClick={() => setGameType(LogicGameType.MATRIX)} className="h-24 text-xl text-kid-blue">🧩 Matris Oyunu</Button>
          <Button onClick={() => setGameType(LogicGameType.PATTERN)} className="h-24 text-xl text-kid-purple">📏 Örüntü Kur</Button>
          <Button onClick={() => setGameType(LogicGameType.BALANCE)} className="h-24 text-xl text-kid-orange">⚖️ Terazi Tartı</Button>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-center justify-center h-full relative ${feedback === 'correct' ? 'bg-green-50' : feedback === 'wrong' ? 'bg-red-50' : ''}`}>
      <BackButton goBack={() => setGameType(null)} />
      {gameType === LogicGameType.MATRIX && renderMatrix()}
      {gameType === LogicGameType.PATTERN && renderPattern()}
      {gameType === LogicGameType.BALANCE && renderBalance()}
    </div>
  );
};

// 2. ATTENTION GAMES
const AttentionGames = ({ goBack }: { goBack: () => void }) => {
  const [gameType, setGameType] = useState<AttentionGameType | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleCorrect = () => {
    speak("Süpersin! Çok dikkatlisin.");
    setFeedback('correct');
    setTimeout(() => {
      setFeedback(null);
      setGameType(null);
    }, 1500);
  };

  const handleWrong = () => {
    speak("Dikkatli bak, tekrar dene.");
  };

  const renderShadow = () => (
    <div className="flex flex-col items-center gap-10 mt-12">
      <div className="text-8xl drop-shadow-xl animate-bounce-small">🦒</div>
      <div className="grid grid-cols-3 gap-6">
        {['🦁', '🦒', '🐒'].map((animal, i) => (
          <button 
            key={i}
            onClick={() => animal === '🦒' ? handleCorrect() : handleWrong()}
            className="w-28 h-28 bg-gray-800 rounded-full flex items-center justify-center text-6xl shadow-neu overflow-hidden"
          >
            <span className="text-black filter brightness-0 contrast-200 opacity-90 blur-[1px]">{animal}</span>
          </button>
        ))}
      </div>
      <p className="text-xl font-bold text-gray-600">Gölgesini bul!</p>
    </div>
  );

  const renderDifference = () => (
    <div className="flex flex-col items-center gap-10 mt-12">
      <h2 className="text-2xl font-bold text-kid-red">Farklı Olanı Bul!</h2>
      <div className="grid grid-cols-2 gap-6">
        {[0, 1, 2, 3].map(i => (
          <button 
            key={i}
            onClick={() => i === 2 ? handleCorrect() : handleWrong()}
            className={`w-32 h-32 bg-white rounded-3xl shadow-neu flex items-center justify-center text-7xl transition-transform active:scale-95 ${i === 2 ? 'transform -scale-x-100' : ''}`}
          >
            🦜
          </button>
        ))}
      </div>
    </div>
  );

  const renderHidden = () => (
    <div className="flex flex-col items-center gap-6 w-full h-full justify-center relative">
      <h2 className="text-xl font-bold text-kid-green mb-4">Mantarı Bul! 🍄</h2>
      <div className="relative w-80 h-80 bg-green-100 rounded-3xl shadow-neu-inset overflow-hidden border-4 border-white">
        {/* Distractions */}
        <div className="absolute top-10 left-10 text-4xl">🌲</div>
        <div className="absolute bottom-20 right-10 text-5xl">🌳</div>
        <div className="absolute top-1/2 left-1/3 text-4xl">🌿</div>
        <div className="absolute bottom-5 left-5 text-4xl">🪨</div>
        <div className="absolute top-5 right-20 text-3xl">🌸</div>
        
        {/* Target */}
        <button 
          onClick={handleCorrect}
          className="absolute bottom-24 left-16 text-3xl hover:scale-125 transition-transform"
        >
          🍄
        </button>
      </div>
    </div>
  );

  if (!gameType) {
    return (
      <div className="flex flex-col h-full relative p-4 items-center">
        <HomeButton goHome={goBack} />
        <div className="mt-20 w-full max-w-md grid grid-cols-1 gap-6">
          <Button onClick={() => setGameType(AttentionGameType.SHADOW)} className="h-24 text-xl text-gray-700">🌑 Gölge Oyunu</Button>
          <Button onClick={() => setGameType(AttentionGameType.DIFFERENCE)} className="h-24 text-xl text-kid-red">👀 Farkı Bul</Button>
          <Button onClick={() => setGameType(AttentionGameType.HIDDEN)} className="h-24 text-xl text-kid-green">🕵️ Gizli Nesne</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full relative">
      <BackButton goBack={() => setGameType(null)} />
      {feedback === 'correct' && <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/50 text-6xl animate-celebrate">🎉</div>}
      {gameType === AttentionGameType.SHADOW && renderShadow()}
      {gameType === AttentionGameType.DIFFERENCE && renderDifference()}
      {gameType === AttentionGameType.HIDDEN && renderHidden()}
    </div>
  );
};

// 3. PAINTING GAME
const PaintingGame = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [color, setColor] = useState(COLORS[0]);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    // Initial setup (draw something if needed, but we have SVG overlay)
    speak("Haydi boyayalım! Renkleri seçebilirsin.");
  }, []);

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    const { x, y } = getPos(e, canvas);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = 15;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  };

  const moveDraw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getPos(e, canvas);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDraw = () => {
    setIsDrawing(false);
  };

  const getPos = (e: React.MouseEvent | React.TouchEvent, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    speak("Tertemiz oldu!");
  };

  return (
    <div className="flex flex-col items-center h-full pt-20 pb-4 px-4">
      <div className="relative mb-4 shadow-neu-inset rounded-xl bg-white overflow-hidden border-4 border-white">
        <canvas
          ref={canvasRef}
          width={320}
          height={320}
          className="touch-none bg-white"
          onMouseDown={startDraw}
          onMouseMove={moveDraw}
          onMouseUp={stopDraw}
          onMouseLeave={stopDraw}
          onTouchStart={startDraw}
          onTouchMove={moveDraw}
          onTouchEnd={stopDraw}
        />
        {/* SVG Overlay (Pointer events none allows drawing underneath visually or just guiding) */}
        <div className="absolute inset-0 pointer-events-none opacity-50">
           <svg viewBox="0 0 100 100" className="w-full h-full stroke-gray-800 stroke-2 fill-transparent">
             <path d={SPACESHIP_PATH} />
           </svg>
        </div>
      </div>

      <div className="flex gap-2 mb-4 flex-wrap justify-center max-w-sm">
        {COLORS.map(c => (
          <button
            key={c}
            onClick={() => setColor(c)}
            className={`w-10 h-10 rounded-full shadow-neu transition-transform active:scale-90 border-2 ${color === c ? 'border-gray-500 scale-110' : 'border-white'}`}
            style={{ backgroundColor: c }}
          />
        ))}
        <button onClick={clearCanvas} className="w-10 h-10 rounded-full bg-white shadow-neu flex items-center justify-center text-xl">
          🗑️
        </button>
      </div>
    </div>
  );
};

// 4. CODING GAME
const CodingGame = () => {
  const [robotPos, setRobotPos] = useState({ x: 0, y: 0 });
  const [commands, setCommands] = useState<RobotCommand[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [levelInfo, setLevelInfo] = useState({ star: { x: 4, y: 0 }, obs: [{ x: 2, y: 2 }, { x: 2, y: 1 }, {x: 2, y: 3}] }); // Example level

  const runCode = async () => {
    if (commands.length === 0) return;
    speak("Robot hareket ediyor!");
    setIsRunning(true);
    
    let currentPos = { ...robotPos };
    
    for (let i = 0; i < commands.length; i++) {
      await new Promise(r => setTimeout(r, 600));
      const cmd = commands[i];
      if (cmd === 'UP') currentPos.y = Math.max(0, currentPos.y - 1);
      if (cmd === 'DOWN') currentPos.y = Math.min(4, currentPos.y + 1);
      if (cmd === 'LEFT') currentPos.x = Math.max(0, currentPos.x - 1);
      if (cmd === 'RIGHT') currentPos.x = Math.min(4, currentPos.x + 1);

      // Collision Check
      if (levelInfo.obs.some(o => o.x === currentPos.x && o.y === currentPos.y)) {
        speak("Eyvah! Taşa çarptık. Tekrar dene.");
        setIsRunning(false);
        setRobotPos({ x: 0, y: 4 }); // Reset
        setCommands([]);
        return;
      }

      setRobotPos({ ...currentPos });
    }

    // Win Check
    if (currentPos.x === levelInfo.star.x && currentPos.y === levelInfo.star.y) {
      speak("Harika! Yıldıza ulaştın. Sen bir kodlama dahisisin!");
      setTimeout(() => {
        setRobotPos({ x: 0, y: 4 });
        setCommands([]);
        setIsRunning(false);
      }, 2000);
    } else {
      speak("Yıldıza ulaşamadık. Tekrar dene.");
      setIsRunning(false);
      setRobotPos({ x: 0, y: 4 }); // Reset to start
    }
  };

  useEffect(() => {
    // Init level
    setRobotPos({ x: 0, y: 4 });
    speak("Robotu yıldıza götür!");
  }, []);

  return (
    <div className="flex flex-col items-center h-full pt-16 px-2">
      {/* Grid */}
      <div className="relative p-2 bg-white rounded-xl shadow-neu mb-4">
        <div className="grid grid-cols-5 gap-1 w-[280px] h-[280px]">
          {Array.from({ length: 25 }).map((_, i) => {
            const x = i % 5;
            const y = Math.floor(i / 5);
            const isRobot = robotPos.x === x && robotPos.y === y;
            const isStar = levelInfo.star.x === x && levelInfo.star.y === y;
            const isObs = levelInfo.obs.some(o => o.x === x && o.y === y);
            
            return (
              <div key={i} className="bg-gray-100 rounded flex items-center justify-center text-3xl border border-gray-200">
                 {isRobot && <span className="transition-all duration-500">🤖</span>}
                 {isStar && !isRobot && <span>⭐️</span>}
                 {isObs && <span>🪨</span>}
              </div>
            );
          })}
        </div>
      </div>

      {/* Controls */}
      <div className="w-full max-w-sm">
        <div className="flex justify-center gap-4 mb-2 h-14 overflow-x-auto no-scrollbar items-center bg-gray-50 rounded-lg p-2 shadow-inner">
           {commands.length === 0 && <span className="text-gray-400 text-sm">Komutlar buraya...</span>}
           {commands.map((c, i) => (
             <div key={i} className="flex-shrink-0 text-xl font-bold text-kid-blue">
               {c === 'UP' ? '⬆️' : c === 'DOWN' ? '⬇️' : c === 'LEFT' ? '⬅️' : '➡️'}
             </div>
           ))}
        </div>

        <div className="grid grid-cols-3 gap-2 mb-2">
           <div />
           <Button onClick={() => setCommands([...commands, 'UP'])} secondary>⬆️</Button>
           <div />
           <Button onClick={() => setCommands([...commands, 'LEFT'])} secondary>⬅️</Button>
           <Button onClick={() => setCommands([...commands, 'DOWN'])} secondary>⬇️</Button>
           <Button onClick={() => setCommands([...commands, 'RIGHT'])} secondary>➡️</Button>
        </div>

        <div className="flex gap-4 mt-2">
          <Button onClick={() => setCommands([])} className="flex-1 bg-red-100 text-red-500 h-12">Sil</Button>
          <Button onClick={runCode} className={`flex-1 h-12 ${isRunning ? 'bg-gray-300' : 'bg-green-400 text-white'}`} disabled={isRunning}>
            {isRunning ? '...' : 'BAŞLAT ▶️'}
          </Button>
        </div>
      </div>
    </div>
  );
};


// --- Main App Component ---

const App = () => {
  const [currentScreen, setCurrentScreen] = useState<ScreenType>(ScreenType.HOME);

  // Initial greeting
  useEffect(() => {
    // Only speak on first interaction usually, but let's try on mount if browser allows
    // speak("Bilsem Çocuk Akademisine Hoşgeldin!");
  }, []);

  const goHome = () => setCurrentScreen(ScreenType.HOME);

  const renderScreen = () => {
    switch (currentScreen) {
      case ScreenType.HOME:
        return (
          <div className="flex flex-col h-full p-6 overflow-y-auto">
            <header className="mb-6 flex items-center justify-center">
              <h1 className="text-2xl font-bold text-gray-700 text-center">BİLSEM ÇOCUK<br/><span className="text-kid-blue text-3xl">AKADEMİSİ</span></h1>
            </header>
            <div className="grid grid-cols-2 gap-6 flex-1 content-center">
              <IconButton 
                icon="🧠" 
                label="Mantık" 
                color="kid-blue"
                onClick={() => { speak("Zeki Mantık Oyunları"); setCurrentScreen(ScreenType.LOGIC_MENU); }} 
              />
              <IconButton 
                icon="👁️" 
                label="Dikkat" 
                color="kid-purple"
                onClick={() => { speak("Keskin Göz Oyunları"); setCurrentScreen(ScreenType.ATTENTION_MENU); }} 
              />
              <IconButton 
                icon="🎨" 
                label="Ressam" 
                color="kid-orange"
                onClick={() => { speak("Küçük Ressam"); setCurrentScreen(ScreenType.PAINTING); }} 
              />
              <IconButton 
                icon="🤖" 
                label="Robot" 
                color="kid-green"
                onClick={() => { speak("Robot Kodlama"); setCurrentScreen(ScreenType.CODING); }} 
              />
            </div>
            <footer className="mt-4 text-center text-gray-400 text-xs">
              © 2024 Bilsem Çocuk
            </footer>
          </div>
        );
      case ScreenType.LOGIC_MENU:
        return <LogicGames goBack={goHome} />;
      case ScreenType.ATTENTION_MENU:
        return <AttentionGames goBack={goHome} />;
      case ScreenType.PAINTING:
        return (
          <div className="h-full relative">
            <HomeButton goHome={goHome} />
            <PaintingGame />
          </div>
        );
      case ScreenType.CODING:
        return (
          <div className="h-full relative">
            <HomeButton goHome={goHome} />
            <CodingGame />
          </div>
        );
      default:
        return <div>Ekran bulunamadı</div>;
    }
  };

  return (
    <div className="w-full h-full bg-bg-soft font-sans text-gray-800">
      {renderScreen()}
    </div>
  );
};

export default App;

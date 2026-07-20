import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

const ARROWS = ['↑', '↓', '←', '→'];
const BUTTONS = ['ARRIBA', 'ABAJO', 'IZQ', 'DER'];

// Añadimos el nuevo estado EVALUATING
type GameState = 'IDLE' | 'SHOWING' | 'WAITING' | 'EVALUATING' | 'GAMEOVER';

export default function Game() {
  const navigate = useNavigate();
  
  // -- NUEVOS ESTADOS DEL SISTEMA --
  const [level, setLevel] = useState<number>(1);
  const [score, setScore] = useState<number>(0);
  const [lives, setLives] = useState<number>(3); // 3. Sistema de Vidas
  const [timeLeft, setTimeLeft] = useState<number>(5); // 2. Presión de tiempo
  
  const [machineSequence, setMachineSequence] = useState<number[]>([]);
  const [playerSequence, setPlayerSequence] = useState<number[]>([]);
  
  const [gameState, setGameState] = useState<GameState>('IDLE'); 
  const [activeButton, setActiveButton] = useState<number | null>(null);
  const [message, setMessage] = useState('SISTEMA EN ESPERA');

  // Protección de ruta
  useEffect(() => {
    if (!localStorage.getItem('token')) navigate('/login');
  }, [navigate]);

  // Generador de Rondas (4. Dificultad Dinámica)
  const generateRound = useCallback((currentLevel: number) => {
    // La secuencia crece 1 paso cada 2 niveles. Base: 3 flechas.
    const sequenceLength = 3 + Math.floor(currentLevel / 2);
    const newSeq = Array.from({ length: sequenceLength }, () => Math.floor(Math.random() * 4));
    
    setMachineSequence(newSeq);
    setPlayerSequence([]);
    setGameState('SHOWING');
  }, []);

  const startGame = () => {
    setLevel(1);
    setScore(0);
    setLives(3);
    generateRound(1);
  };

  // FASE 1: MOSTRAR SECUENCIA
  useEffect(() => {
    if (gameState === 'SHOWING') {
      setMessage('MEMORIZA LA SECUENCIA...');
      
      // El tiempo en pantalla se reduce a medida que subes de nivel
      const displayTime = Math.max(2500 - (level * 150), 600);

      const timer = setTimeout(() => {
        setGameState('WAITING');
        setMessage('INGRESANDO DATOS...');
        setTimeLeft(5); // 5 segundos para responder
      }, displayTime);

      return () => clearTimeout(timer);
    }
  }, [gameState, level]);

  // FASE 2: TEMPORIZADOR DE RESPUESTA
  useEffect(() => {
    if (gameState === 'WAITING') {
      if (timeLeft <= 0) {
        setGameState('EVALUATING'); // Se acabó el tiempo
        return;
      }
      
      const interval = setInterval(() => {
        setTimeLeft(t => t - 1);
      }, 1000);
      
      return () => clearInterval(interval);
    }
  }, [gameState, timeLeft]);

  // FASE 3: EVALUACIÓN DIFERIDA
  useEffect(() => {
    if (gameState === 'EVALUATING') {
      // Comparamos el array completo
      const isCorrect = 
        playerSequence.length === machineSequence.length &&
        playerSequence.every((val, index) => val === machineSequence[index]);

      if (isCorrect) {
        setMessage('¡SECUENCIA ACEPTADA!');
        setScore(prev => prev + (level * 10)); // Más puntos en niveles altos
        
        setTimeout(() => {
          setLevel(prev => {
            const nextLevel = prev + 1;
            generateRound(nextLevel);
            return nextLevel;
          });
        }, 1500);

      } else {
        setMessage('¡ERROR DE SECUENCIA! DAÑO RECIBIDO.');
        setLives(prev => {
          const newLives = prev - 1;
          if (newLives <= 0) {
            setGameState('GAMEOVER');
          } else {
            setTimeout(() => generateRound(level), 1500); // Repite el nivel si hay vidas
          }
          return newLives;
        });
      }
    }
  }, [gameState, playerSequence, machineSequence, level, generateRound]);

  // FASE 4: GAME OVER Y GUARDADO
  useEffect(() => {
    if (gameState === 'GAMEOVER') {
      setMessage(`SISTEMA CRÍTICO. Puntaje final: ${score}`);
      
      const token = localStorage.getItem('token');
      if (token) {
        fetch('http://localhost:3000/scores', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ points: score })
        }).catch(err => console.error(err));
      }
    }
  }, [gameState, score]);

  // Captura de botones
  const handleInput = useCallback((index: number) => {
    if (gameState !== 'WAITING') return;

    setActiveButton(index);
    setTimeout(() => setActiveButton(null), 150);

    setPlayerSequence(prev => {
      const newSeq = [...prev, index];
      // Si el jugador ya completó la cantidad de flechas, forzamos la evaluación
      if (newSeq.length === machineSequence.length) {
        setGameState('EVALUATING');
      }
      return newSeq;
    });
  }, [gameState, machineSequence.length]);

  // Captura de teclado
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
      }
      if (gameState !== 'WAITING') return;

      const keyMap: Record<string, number> = { ArrowUp: 0, ArrowDown: 1, ArrowLeft: 2, ArrowRight: 3 };
      if (keyMap[e.key] !== undefined) handleInput(keyMap[e.key]);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, handleInput]);

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace', maxWidth: '600px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', borderBottom: '2px solid black', paddingBottom: '10px' }}>
        <h2>Clefairy Says - Stadium Engine</h2>
        <button onClick={() => navigate('/dashboard')} style={{ padding: '5px', cursor: 'pointer' }}>SALIR</button>
      </div>
      
      {/* PANTALLA DE ESTADO INDUSTRIAL */}
      <div style={{ border: '2px solid black', padding: '15px', marginBottom: '20px', backgroundColor: '#f4f4f4' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #ccc', paddingBottom: '10px', marginBottom: '10px' }}>
          <span><strong>NIVEL:</strong> {level < 10 ? `0${level}` : level}</span>
          <span><strong>PUNTAJE:</strong> {score}</span>
          <span><strong>TIEMPO:</strong> 00:0{timeLeft}</span>
        </div>
        
        <div style={{ marginBottom: '15px' }}>
          <strong>INTEGRIDAD:</strong> {'█'.repeat(lives)}{'_'.repeat(3 - lives)}
        </div>
        
        <p style={{ margin: '0 0 10px 0', fontWeight: 'bold' }}>{message}</p>
        
        {/* PANTALLA DE SECUENCIA */}
        <div style={{ 
          height: '60px', backgroundColor: 'black', color: 'white', 
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '32px', letterSpacing: '15px'
        }}>
          {gameState === 'SHOWING' || gameState === 'EVALUATING' 
            ? machineSequence.map(idx => ARROWS[idx]).join('') 
            : gameState === 'WAITING' 
              ? machineSequence.map((_, i) => playerSequence[i] !== undefined ? ARROWS[playerSequence[i]] : '_').join('')
              : '---'}
        </div>
      </div>

      {/* CONTROLES */}
      {gameState === 'IDLE' || gameState === 'GAMEOVER' ? (
        <button onClick={startGame} style={{ width: '100%', padding: '15px', fontSize: '16px', cursor: 'pointer', fontWeight: 'bold', backgroundColor: 'black', color: 'white' }}>
          {gameState === 'IDLE' ? 'INICIAR TRANSMISIÓN' : 'REINICIAR SISTEMA'}
        </button>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          {BUTTONS.map((btn, index) => (
            <button
              key={index}
              onClick={() => handleInput(index)}
              style={{
                padding: '30px 10px', fontSize: '16px', fontWeight: 'bold',
                backgroundColor: activeButton === index ? 'black' : 'white',
                color: activeButton === index ? 'white' : 'black',
                border: '2px solid black',
                cursor: gameState === 'WAITING' ? 'pointer' : 'not-allowed',
                transition: 'all 0.1s'
              }}
            >
              {btn} {ARROWS[index]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
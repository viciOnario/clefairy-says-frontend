import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Mantenemos una estructura industrial usando direcciones en vez de colores por ahora
const BUTTONS = ['ARRIBA', 'ABAJO', 'IZQUIERDA', 'DERECHA'];

// Definimos los estados posibles de nuestro motor de juego
type GameState = 'IDLE' | 'SHOWING' | 'WAITING' | 'GAMEOVER';

export default function Game() {
  const navigate = useNavigate();
  
  // -- ESTADOS DEL JUEGO --
  const [sequence, setSequence] = useState<number[]>([]); // La secuencia de la máquina
  const [userStep, setUserStep] = useState<number>(0); // En qué paso de la secuencia va el jugador
  const [score, setScore] = useState<number>(0); // Puntos acumulados
  const [gameState, setGameState] = useState<GameState>('IDLE'); 
  const [activeButton, setActiveButton] = useState<number | null>(null); // Qué botón está brillando
  const [message, setMessage] = useState('Presiona Iniciar para comenzar');

  // 1. Protección de ruta: Si no hay token, lo sacamos de aquí
  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
    }
  }, [navigate]);

  // 2. Función para inicializar o reiniciar todo
  const startGame = () => {
    setSequence([Math.floor(Math.random() * 4)]); // Genera el primer movimiento (0 a 3)
    setUserStep(0);
    setScore(0);
    setGameState('SHOWING');
  };

  // 3. El Motor de la Secuencia: Se ejecuta cada vez que gameState cambia a 'SHOWING'
  useEffect(() => {
    if (gameState === 'SHOWING') {
      setMessage('Observa la secuencia...');
      let step = 0;
      
      // Creamos un intervalo para encender y apagar los botones secuencialmente
      const interval = setInterval(() => {
        if (step < sequence.length) {
          setActiveButton(sequence[step]); // Enciende el botón
          
          // Lo apaga un instante después para crear el efecto de parpadeo
          setTimeout(() => setActiveButton(null), 400); 
          step++;
        } else {
          // Terminó de mostrar la secuencia, le toca al jugador
          clearInterval(interval);
          setGameState('WAITING');
          setMessage('¡Tu turno! Repite la secuencia.');
        }
      }, 800); // 800ms entre cada encendido de botón

      // Limpieza del intervalo si el componente se desmonta (buena práctica en React)
      return () => clearInterval(interval); 
    }
  }, [gameState, sequence]);

  // 4. Lógica de evaluación cuando el jugador presiona un botón
  const handleButtonClick = (index: number) => {
    if (gameState !== 'WAITING') return; // Si la máquina está hablando, el jugador no puede presionar

    // ¿Presionó el botón correcto?
    if (index === sequence[userStep]) {
      // Acierto
      if (userStep + 1 === sequence.length) {
        // Terminó la secuencia correctamente. Sube el puntaje y agrega un paso más.
        setScore(score + 1);
        setUserStep(0);
        setSequence([...sequence, Math.floor(Math.random() * 4)]);
        setGameState('SHOWING');
      } else {
        // Aún faltan pasos en la secuencia actual, avanza al siguiente
        setUserStep(userStep + 1);
      }
    } else {
      // Fallo - ¡Game Over!
      setGameState('GAMEOVER');
      setMessage(`¡Error! Fin del juego. Puntaje final: ${score}`);
      saveScore(score); // Enviamos el puntaje al backend
    }
  };

  // 5. Conexión con nuestro Backend
  const saveScore = async (finalScore: number) => {
    try {
      const token = localStorage.getItem('token');
      await fetch('http://localhost:3000/scores', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` // Aquí usamos nuestro "gafete"
        },
        body: JSON.stringify({ points: finalScore })
      });
    } catch (error) {
      console.error('Error al guardar puntaje', error);
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace', maxWidth: '600px' }}>
      {/* Cabecera */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', borderBottom: '2px solid black', paddingBottom: '10px' }}>
        <h2>Clefairy Says - Terminal de Juego</h2>
        <button onClick={() => navigate('/dashboard')} style={{ padding: '5px', cursor: 'pointer' }}>
          Volver al Dashboard
        </button>
      </div>
      
      {/* Pantalla de Estado */}
      <div style={{ border: '1px solid black', padding: '15px', marginBottom: '20px', minHeight: '120px' }}>
        <h3>Estado: {gameState}</h3>
        <h3>Nivel/Puntaje: {score}</h3>
        <p>{message}</p>
      </div>

      {/* Controles del Juego */}
      {gameState === 'IDLE' || gameState === 'GAMEOVER' ? (
        <button onClick={startGame} style={{ padding: '10px 20px', fontSize: '16px', cursor: 'pointer', fontWeight: 'bold' }}>
          {gameState === 'IDLE' ? 'INICIAR SECUENCIA' : 'REINICIAR SISTEMA'}
        </button>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', width: '300px' }}>
          {BUTTONS.map((btn, index) => (
            <button
              key={index}
              onClick={() => handleButtonClick(index)}
              style={{
                padding: '40px 10px',
                fontSize: '14px',
                fontWeight: 'bold',
                // Lógica visual: Si activeButton es este índice, invertimos los colores para que "brille"
                backgroundColor: activeButton === index ? 'black' : 'white',
                color: activeButton === index ? 'white' : 'black',
                border: '2px solid black',
                cursor: gameState === 'WAITING' ? 'pointer' : 'not-allowed',
                transition: 'background-color 0.1s, color 0.1s'
              }}
            >
              {btn}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

// Definimos la estructura de datos que esperamos recibir del backend
interface ScoreData {
  id: string;
  points: number;
  user: {
    username: string;
  };
}

export default function Dashboard() {
  const [leaderboard, setLeaderboard] = useState<ScoreData[]>([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // useEffect se ejecuta automáticamente cuando el componente se carga por primera vez
  useEffect(() => {
    // 1. Verificamos si hay token. Si no hay, es un intruso: lo devolvemos al login.
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    // 2. Consultamos la ruta pública del Leaderboard que creaste en el backend
    const fetchLeaderboard = async () => {
      try {
        const response = await fetch('http://localhost:3000/leaderboard');
        const data = await response.json();
        
        if (response.ok) {
          setLeaderboard(data);
        } else {
          setError('Error al cargar el tablero');
        }
      } catch (err) {
        setError('Error de conexión con el servidor');
      }
    };

    fetchLeaderboard();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token'); // Destruimos el gafete digital
    navigate('/login');
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace', maxWidth: '600px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid black', paddingBottom: '10px', marginBottom: '20px' }}>
        <h2>Dashboard - Sistema Central</h2>
        <div>
          <button onClick={() => navigate('/game')} style={{ padding: '8px', marginRight: '10px', cursor: 'pointer', fontWeight: 'bold' }}>
            [ INICIAR JUEGO ]
          </button>
          <button onClick={handleLogout} style={{ padding: '8px', cursor: 'pointer' }}>
            Cerrar Sesión
          </button>
        </div>
      </div>

      <h3>Top 10 Operadores</h3>
      
      {error && <div style={{ border: '1px solid black', padding: '10px', marginBottom: '10px' }}>{error}</div>}

      <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid black' }}>
            <th style={{ padding: '8px 0' }}>Posición</th>
            <th>Operador</th>
            <th>Puntaje</th>
          </tr>
        </thead>
        <tbody>
          {leaderboard.length === 0 ? (
            <tr>
              <td colSpan={3} style={{ padding: '10px 0' }}>No hay registros en la base de datos.</td>
            </tr>
          ) : (
            leaderboard.map((score, index) => (
              <tr key={score.id}>
                <td style={{ padding: '8px 0' }}>#{index + 1}</td>
                <td>{score.user.username}</td>
                <td>{score.points} pts</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
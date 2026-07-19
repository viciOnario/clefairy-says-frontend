import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  // useState nos permite guardar los datos que el usuario escribe en los inputs
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState(''); // Para mostrar errores o éxitos en pantalla
  
  // useNavigate es un "control remoto" para cambiar de página mediante código
  const navigate = useNavigate();

  // Función para Iniciar Sesión
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault(); // Evita que la página se recargue al enviar el formulario
    
    try {
      const response = await fetch('http://localhost:3000/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      
      const data = await response.json();

      if (response.ok) {
        // Si el login es exitoso, guardamos el JWT en el almacenamiento del navegador
        localStorage.setItem('token', data.token);
        // Y lo enviamos a la ruta del dashboard
        navigate('/dashboard'); 
      } else {
        setMessage(data.error || 'Error al iniciar sesión');
      }
    } catch (error) {
      setMessage('Error de conexión con el servidor local');
    }
  };

  // Función para Registrarse
  const handleRegister = async (e: React.MouseEvent) => {
    e.preventDefault();
    
    try {
      const response = await fetch('http://localhost:3000/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      
      const data = await response.json();

      if (response.ok) {
        setMessage('Registro exitoso. Ya puedes iniciar sesión.');
      } else {
        setMessage(data.error || 'Error al registrar');
      }
    } catch (error) {
      setMessage('Error de conexión con el servidor local');
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace' }}>
      <h2>Clefairy Says - Terminal de Acceso</h2>
      
      <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', width: '300px', gap: '15px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '5px' }}>Usuario:</label>
          <input 
            type="text" 
            value={username} 
            onChange={(e) => setUsername(e.target.value)} 
            required 
            style={{ width: '100%', padding: '5px' }}
          />
        </div>
        
        <div>
          <label style={{ display: 'block', marginBottom: '5px' }}>Contraseña:</label>
          <input 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
            style={{ width: '100%', padding: '5px' }}
          />
        </div>
        
        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
          <button type="submit" style={{ padding: '8px', cursor: 'pointer' }}>Entrar</button>
          <button type="button" onClick={handleRegister} style={{ padding: '8px', cursor: 'pointer' }}>Registrarse</button>
        </div>
      </form>

      {/* Si hay un mensaje de error o éxito, lo mostramos aquí */}
      {message && (
        <div style={{ marginTop: '20px', padding: '10px', border: '1px solid black' }}>
          {message}
        </div>
      )}
    </div>
  );
} 

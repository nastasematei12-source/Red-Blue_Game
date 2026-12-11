import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createGame } from '../api';

export default function CreateGame() {
  const [hostName, setHostName] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const game = await createGame(hostName);
      localStorage.setItem('playerName', hostName);
      navigate(`/game/${game.code}`);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={styles.container}>
      <h1>RED - BLUE Game</h1>
      <h2>Creează un joc nou</h2>

      <form onSubmit={handleCreate} style={styles.form}>
        <input
          type="text"
          placeholder="Numele tău"
          value={hostName}
          onChange={(e) => setHostName(e.target.value)}
          required
          style={styles.input}
        />
        <button type="submit" style={styles.button}>Generează Cod & Creează Joc</button>
      </form>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <p style={{ marginTop: 20 }}>
        Ai deja un cod? <Link to="/join">Intră într-un joc existent</Link>
      </p>
    </div>
  );
}

const styles = {
  container: { maxWidth: 420, margin: '60px auto', textAlign: 'center', fontFamily: 'sans-serif' },
  form: { display: 'flex', flexDirection: 'column', gap: 12 },
  input: { padding: 10, fontSize: 16 },
  button: { padding: 12, fontSize: 16, background: '#1e293b', color: '#fff', border: 'none', cursor: 'pointer' }
};
import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { joinGame, getGames } from '../api';

export default function JoinGame() {
  const [code, setCode] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [games, setGames] = useState([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    getGames().then(setGames).catch(console.error);
  }, []);

  const handleJoin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const game = await joinGame(code, playerName);
      localStorage.setItem('playerName', playerName);
      navigate(`/game/${game.code}`);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={styles.container}>
      <h1>Intră în Joc</h1>

      <form onSubmit={handleJoin} style={styles.form}>
        <input
          type="text"
          placeholder="Numele tău"
          value={playerName}
          onChange={(e) => setPlayerName(e.target.value)}
          required
          style={styles.input}
        />
        <input
          type="text"
          placeholder="Cod de 9 caractere (ex: A8K9P2X1M)"
          maxLength={9}
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          required
          style={styles.input}
        />
        <button type="submit" style={styles.button}>Intră în Joc</button>
      </form>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <div style={{ marginTop: 30, textAlign: 'left' }}>
        <h3>Jocuri active în așteptare:</h3>
        {games.length === 0 ? <p>Niciun joc disponibil momentan.</p> : (
          <ul>
            {games.map((g) => (
              <li key={g.code} style={{ marginBottom: 8 }}>
                <strong>{g.code}</strong> — {g.players.length} jucător(i){' '}
                <button type="button" onClick={() => setCode(g.code)}>Selectează codul</button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p style={{ marginTop: 20 }}>
        Vrei să fii host? <Link to="/">Creează un joc nou</Link>
      </p>
    </div>
  );
}

const styles = {
  container: { maxWidth: 450, margin: '60px auto', textAlign: 'center', fontFamily: 'sans-serif' },
  form: { display: 'flex', flexDirection: 'column', gap: 12 },
  input: { padding: 10, fontSize: 16 },
  button: { padding: 12, fontSize: 16, background: '#2563eb', color: '#fff', border: 'none', cursor: 'pointer' }
};
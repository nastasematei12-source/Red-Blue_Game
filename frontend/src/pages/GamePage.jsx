import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getGameByCode, socket } from '../api';

export default function GamePage() {
  const { code } = useParams();
  const [game, setGame] = useState(null);
  const [lastAction, setLastAction] = useState('');
  const playerName = localStorage.getItem('playerName') || 'Jucător';

  useEffect(() => {
    getGameByCode(code).then(setGame).catch(console.error);

    socket.emit('join_room', code);

    socket.on('player_joined', (updatedGame) => {
      setGame(updatedGame);
    });

    socket.on('game_started', (updatedGame) => {
      setGame(updatedGame);
    });

    socket.on('choice_received', ({ playerName, choice }) => {
      setLastAction(`${playerName} a trimis alegerea (${choice}) pentru rundă!`);
    });

    return () => {
      socket.off('player_joined');
      socket.off('game_started');
      socket.off('choice_received');
    };
  }, [code]);

  const handleStartGame = () => {
    socket.emit('start_game', code);
  };

  const handleChoice = (choice) => {
    socket.emit('submit_choice', { gameCode: code, playerName, choice });
  };

  if (!game) return <p style={{ textAlign: 'center', marginTop: 50 }}>Se încarcă jocul...</p>;

  return (
    <div style={{ maxWidth: 600, margin: '40px auto', fontFamily: 'sans-serif', textAlign: 'center' }}>
      <h1>Camera de Joc: <span style={{ background: '#f1f5f9', padding: '4px 10px' }}>{game.code}</span></h1>
      <p>Status: <strong>{game.status}</strong> | Runda: <strong>{game.currentRound}</strong></p>

      <h3>Jucători conectați ({game.players.length}):</h3>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {game.players.map((p, idx) => (
          <li key={idx} style={{
            padding: 8,
            margin: '6px 0',
            background: p.team === 'RED' ? '#fee2e2' : '#dbeafe',
            color: p.team === 'RED' ? '#991b1b' : '#1e40af',
            fontWeight: 'bold'
          }}>
            {p.name} — Echipa {p.team} (Scor: {p.score})
          </li>
        ))}
      </ul>

      {game.status === 'WAITING' ? (
        <button onClick={handleStartGame} style={{ padding: '12px 24px', fontSize: 16, marginTop: 20, cursor: 'pointer' }}>
          Start Joc (Runda 1)
        </button>
      ) : (
        <div style={{ marginTop: 30 }}>
          <h3>Alege cartonașul pentru Runda {game.currentRound}:</h3>
          <button onClick={() => handleChoice('RED')} style={{ padding: '14px 28px', marginRight: 15, background: '#dc2626', color: '#fff', border: 'none', fontSize: 16, cursor: 'pointer' }}>
            RED
          </button>
          <button onClick={() => handleChoice('BLUE')} style={{ padding: '14px 28px', background: '#2563eb', color: '#fff', border: 'none', fontSize: 16, cursor: 'pointer' }}>
            BLUE
          </button>
          {lastAction && <p style={{ marginTop: 15, color: '#059669' }}>{lastAction}</p>}
        </div>
      )}
    </div>
  );
}
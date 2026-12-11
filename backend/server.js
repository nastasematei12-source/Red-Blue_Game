import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: 'http://localhost:5173', methods: ['GET', 'POST'] }
});

app.use(cors());
app.use(express.json());

// Stocare în memoria serverului (cheie = codul de 9 caractere)
const games = new Map();

// Generator cod unic de 9 caractere (litere mari și cifre)
function generateGameCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 9; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// 1. Creare joc nou cu cod de 9 caractere
app.post('/api/games', (req, res) => {
  const { hostName } = req.body;
  if (!hostName) {
    return res.status(400).json({ error: 'Numele jucătorului este obligatoriu' });
  }

  let code = generateGameCode();
  while (games.has(code)) {
    code = generateGameCode();
  }

  const newGame = {
    code,
    status: 'WAITING',
    currentRound: 1,
    players: [{ name: hostName, team: 'RED', score: 0 }],
    createdAt: new Date()
  };

  games.set(code, newGame);
  res.status(201).json(newGame);
});

// 2. Intrare în joc folosind codul de 9 caractere
app.post('/api/games/join', (req, res) => {
  const { code, playerName } = req.body;
  if (!code || !playerName) {
    return res.status(400).json({ error: 'Codul și numele sunt obligatorii' });
  }

  const cleanCode = code.toUpperCase().trim();
  const game = games.get(cleanCode);

  if (!game) {
    return res.status(404).json({ error: 'Jocul nu a fost găsit!' });
  }
  if (game.status !== 'WAITING') {
    return res.status(400).json({ error: 'Jocul a început deja!' });
  }

  // Alternăm echipele RED / BLUE la intrare
  const nextTeam = game.players.length % 2 === 0 ? 'RED' : 'BLUE';
  game.players.push({ name: playerName, team: nextTeam, score: 0 });

  // Notificăm prin WebSocket toți jucătorii din camera respectivă
  io.to(cleanCode).emit('player_joined', game);

  res.json(game);
});

// 3. Afișarea tuturor jocurilor în așteptare
app.get('/api/games', (req, res) => {
  const waitingGames = Array.from(games.values())
    .filter((g) => g.status === 'WAITING')
    .sort((a, b) => b.createdAt - a.createdAt);

  res.json(waitingGames);
});

// Detalii despre un joc specific (după cod)
app.get('/api/games/:code', (req, res) => {
  const game = games.get(req.params.code.toUpperCase());
  if (!game) {
    return res.status(404).json({ error: 'Joc inexistent' });
  }
  res.json(game);
});

// 4. WebSockets pentru lobby și runde
io.on('connection', (socket) => {
  console.log('Client conectat la WebSocket:', socket.id);

  // Jucătorul intră în camera jocului
  socket.on('join_room', (gameCode) => {
    socket.join(gameCode);
  });

  // Pornire joc / runda 1
  socket.on('start_game', (gameCode) => {
    const game = games.get(gameCode);
    if (game) {
      game.status = 'PLAYING';
      game.currentRound = 1;
      io.to(gameCode).emit('game_started', game);
    }
  });

  // Pregătire eveniment pentru mutarea dintr-o rundă (RED sau BLUE)
  socket.on('submit_choice', ({ gameCode, playerName, choice }) => {
    io.to(gameCode).emit('choice_received', { playerName, choice });
  });

  socket.on('disconnect', () => {
    console.log('Client deconectat:', socket.id);
  });
});

const PORT = 5000;
server.listen(PORT, () => console.log(`Serverul rulează pe http://localhost:${PORT}`));
import { io } from 'socket.io-client';

export const API_URL = 'http://localhost:5000/api';
export const socket = io('http://localhost:5000');

export async function createGame(hostName) {
  const res = await fetch(`${API_URL}/games`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ hostName })
  });
  if (!res.ok) throw new Error((await res.json()).error);
  return res.json();
}

export async function joinGame(code, playerName) {
  const res = await fetch(`${API_URL}/games/join`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, playerName })
  });
  if (!res.ok) throw new Error((await res.json()).error);
  return res.json();
}

export async function getGames() {
  const res = await fetch(`${API_URL}/games`);
  return res.json();
}

export async function getGameByCode(code) {
  const res = await fetch(`${API_URL}/games/${code}`);
  if (!res.ok) throw new Error('Jocul nu a fost găsit');
  return res.json();
}
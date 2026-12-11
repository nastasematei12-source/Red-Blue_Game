import { BrowserRouter, Routes, Route } from 'react-router-dom';
import CreateGame from './pages/CreateGame';
import JoinGame from './pages/JoinGame';
import GamePage from './pages/GamePage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CreateGame />} />
        <Route path="/join" element={<JoinGame />} />
        <Route path="/game/:code" element={<GamePage />} />
      </Routes>
    </BrowserRouter>
  );
}
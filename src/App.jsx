import { useState } from 'react';
import { Login } from './components/Login';
import { TaskDashboard } from './components/TaskDashboard';
import { clearToken } from './services/api';
import './index.css';
import './styles/rotine.css';

export function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    Boolean(localStorage.getItem('rotine_token'))
  );

  function handleLogout() {
    clearToken();
    setIsAuthenticated(false);
  }

  if (!isAuthenticated) {
    return <Login onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1 className="app-title">Minhas Tarefas - Rotine</h1>
        <button type="button" onClick={handleLogout} className="btn btn-secondary">
          Sair
        </button>
      </header>

      <TaskDashboard />
    </div>
  );
}

export default App;
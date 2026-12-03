import { useState } from 'react';
import { Login } from './components/Login';
import { TaskDashboard } from './components/TaskDashboard';
import { clearToken, getUserName } from './services/api';
import './index.css';
import './styles/rotine.css';

export function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    Boolean(localStorage.getItem('rotine_token'))
  );
  const [userName, setUserNameState] = useState(() => getUserName());

  function handleLoginSuccess(nameFromAuth) {
    setUserNameState(nameFromAuth || getUserName());
    setIsAuthenticated(true);
  }

  function handleLogout() {
    clearToken();
    setUserNameState('');
    setIsAuthenticated(false);
  }

  if (!isAuthenticated) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <div>
          <h1 className="app-title">Minhas Tarefas - Rotine</h1>
          <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            {userName ? `Bem-vindo, ${userName}!` : 'Bem-vindo!'}
          </p>
        </div>

        <button type="button" onClick={handleLogout} className="btn btn-secondary">
          Sair
        </button>
      </header>

      <TaskDashboard />
    </div>
  );
}

export default App;
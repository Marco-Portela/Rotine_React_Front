import { useState } from 'react';
import { apiRequest, setToken, setUserName } from '../services/api';

export function Login({ onLoginSuccess }) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setFeedback('');
    setLoading(true);

    try {
      if (isRegister) {
        const created = await apiRequest('/auth/register', {
          method: 'POST',
          body: {
            name: name.trim(),
            email,
            password,
          },
        });

        const registeredName = created.user?.name || created.name || name.trim();
        setUserName(registeredName);

        if (created.token) {
          setToken(created.token);
          onLoginSuccess(registeredName);
          return;
        }

        setIsRegister(false);
        setName('');
        setPassword('');
        setFeedback('Conta criada com sucesso! Faça login para continuar.');
        return;
      }

      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email, password },
      });

      if (data.token) {
        setToken(data.token);
        const loggedName = data.user?.name || data.name || '';
        if (loggedName) {
          setUserName(loggedName);
        }
        onLoginSuccess(loggedName);
      } else {
        setError('Token não recebido do servidor.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleToggleMode() {
    setIsRegister((prev) => !prev);
    setError('');
    setFeedback('');
  }

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <h2 className="login-title">
          {isRegister ? 'Rotine - Criar conta' : 'Rotine - Entrar'}
        </h2>
        <p className="login-subtitle">
          {isRegister
            ? 'Preencha seus dados para criar uma conta e organizar suas tarefas.'
            : 'Acesse sua conta para gerenciar suas tarefas.'}
        </p>

        {error && <div className="alert-error">{error}</div>}

        {feedback && (
          <div
            style={{
              backgroundColor: '#f0fdf4',
              border: '1px solid #bbf7d0',
              color: '#15803d',
              padding: '12px 14px',
              borderRadius: '6px',
              fontSize: '0.9rem',
              marginBottom: '16px',
            }}
          >
            {feedback}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-stack">
          {isRegister && (
            <div className="field-group">
              <label htmlFor="name">Nome</label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Seu nome"
                className="field-input"
              />
            </div>
          )}

          <div className="field-group">
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="seu@email.com"
              className="field-input"
            />
          </div>

          <div className="field-group">
            <label htmlFor="password">Senha</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Sua senha"
              className="field-input"
            />
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading
              ? isRegister
                ? 'Criando conta...'
                : 'Entrando...'
              : isRegister
                ? 'Criar conta'
                : 'Entrar'}
          </button>
        </form>

        <button
          type="button"
          onClick={handleToggleMode}
          disabled={loading}
          className="btn btn-secondary"
          style={{ marginTop: '12px', width: '100%' }}
        >
          {isRegister ? 'Já tenho conta — Entrar' : 'Não tem conta — Criar conta'}
        </button>
      </div>
    </div>
  );
}
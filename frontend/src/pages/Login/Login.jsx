import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api, { mensagemDeErro } from '../../services/api';
import CampoSenha from '../../components/CampoSenha/CampoSenha';
import Entrada from '../../components/Entrada/Entrada';
import { useAuth } from '../../context/AuthContext';
import './Login.css';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { entrar } = useAuth();
  // Para onde voltar depois do login (ex.: veio da tela de reservas)
  const voltarPara = location.state?.from || '/';

  // Estados do formulário
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErro('');
    setEnviando(true);

    try {
      // A API grava a sessão num cookie HttpOnly e devolve só o perfil público.
      const { data: perfil } = await api.post('/api/login', { email, senha });
      setSenha('');
      entrar(perfil);

      // Admin vai pro painel; cliente volta para onde estava (ex.: reservas, convite).
      navigate(perfil.role === 'ADMIN' ? '/dashboard' : voltarPara, { replace: true });

    } catch (error) {
      if (error.response?.status === 401) {
        setErro('E-mail ou senha incorretos.');
      } else if (error.response?.status === 400) {
        setErro('Preencha e-mail e senha.');
      } else {
        setErro(mensagemDeErro(error));
      }
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Entrada chamada={['A casa', 'é sua.']} texto="Entre para reservar sua mesa, chamar a turma e guardar seus ingressos.">
      <h1>Entrar</h1>
      <p>Que bom te ver por aqui.</p>
      {erro && <p className="aviso aviso--erro" role="alert">{erro}</p>}

      <form onSubmit={handleLogin}>
        <div className="form-group">
          <label htmlFor="login-email">E-mail</label>
          <input id="login-email" type="email" placeholder="seuemail@exemplo.com" autoComplete="email"
            value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <CampoSenha id="login-senha" rotulo="Senha" placeholder="Digite sua senha" autoComplete="current-password"
          value={senha} onChange={(e) => setSenha(e.target.value)} required />
        <Link className="entrada__esqueci" to="/esqueci-senha">Esqueci a senha</Link>
        <button type="submit" className="btn-login" disabled={enviando}>{enviando ? 'Entrando...' : 'Entrar'}</button>
      </form>

      <p className="entrada__troca">Primeira vez aqui? <Link to="/cadastro" state={location.state}>Criar conta</Link></p>
    </Entrada>
  );
};

export default Login;

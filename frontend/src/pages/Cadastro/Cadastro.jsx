import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api, { mensagemDeErro } from '../../services/api';
import CampoSenha from '../../components/CampoSenha/CampoSenha';
import Entrada from '../../components/Entrada/Entrada';
import './Cadastro.css'; 

const Cadastro = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { entrar } = useAuth();
  
  // Estados para guardar os dados do formulário
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [telefone, setTelefone] = useState('');
  const [aceite, setAceite] = useState(false);
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  const handleCadastro = async (e) => {
    e.preventDefault(); // Evita que a página recarregue
    setErro('');
    setEnviando(true);

    try {
      // Faz o POST para o backend
      // Não enviamos "role": o backend sempre cadastra como USER.
      // A conta já sai logada (cookie de sessão HttpOnly).
      const { data: perfil } = await api.post('/api/usuarios/cadastrar', {
        nome,
        email,
        senha,
        telefone: telefone || null,
        aceitouPrivacidade: aceite,
      });
      setSenha('');
      entrar(perfil);
      // Conta criada: mostra o aviso para confirmar o e-mail (link enviado).
      navigate('/perfil', {
        replace: true,
        state: { aviso: `Conta criada! Enviamos um link de confirmação para ${perfil.email}. Confirme para poder reservar.` },
      });

    } catch (error) {
      if (error.response?.status === 409) {
        setErro('Este e-mail já está em uso.');
      } else if (error.response?.status === 400) {
        setErro(mensagemDeErro(error, 'Verifique os dados: a senha precisa ter entre 8 e 72 caracteres.'));
      } else {
        setErro(mensagemDeErro(error, 'Erro ao cadastrar. Tente novamente mais tarde.'));
      }
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Entrada chamada={['Faça parte', 'da roda.']} placa={['CABE SEMPRE', 'MAIS UM']}
      texto="Com a conta você reserva mesa, ganha um link de convite e junta a turma toda.">
      <h1>Criar conta</h1>
      <p>Leva menos de um minuto.</p>
      {erro && <p className="aviso aviso--erro" role="alert">{erro}</p>}

      <form onSubmit={handleCadastro}>
        <div className="form-group">
          <label htmlFor="cad-nome">Nome completo</label>
          <input id="cad-nome" type="text" placeholder="Digite seu nome" autoComplete="name"
            value={nome} onChange={(e) => setNome(e.target.value)} required />
        </div>
        <div className="form-group">
          <label htmlFor="cad-email">E-mail</label>
          <input id="cad-email" type="email" placeholder="seuemail@exemplo.com" autoComplete="email"
            value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="form-group">
          <label htmlFor="cad-telefone">WhatsApp (opcional)</label>
          <input id="cad-telefone" type="tel" placeholder="(31) 99999-0000" autoComplete="tel" maxLength={20}
            value={telefone} onChange={(e) => setTelefone(e.target.value)} />
        </div>
        <CampoSenha id="cad-senha" rotulo="Senha (mínimo de 8 caracteres)" placeholder="Crie uma senha forte" minLength={8} maxLength={72}
          autoComplete="new-password" value={senha} onChange={(e) => setSenha(e.target.value)} required />

        <label className="cadastro-aceite">
          <input type="checkbox" checked={aceite} onChange={(e) => setAceite(e.target.checked)} required />
          <span>Li e aceito a <Link to="/privacidade" target="_blank">Política de Privacidade</Link>.</span>
        </label>
        <button type="submit" className="btn-login" disabled={!aceite || enviando}>{enviando ? 'Criando conta...' : 'Criar conta'}</button>
      </form>

      <p className="entrada__troca">Já tem conta? <Link to="/login" state={location.state}>Entrar</Link></p>
    </Entrada>
  );
};

export default Cadastro;

import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import CampoSenha from "../../components/CampoSenha/CampoSenha";
import Entrada from "../../components/Entrada/Entrada";
import { useAuth } from "../../context/AuthContext";
import api, { mensagemDeErro } from "../../services/api";

/** Destino do link de troca de senha (pedido pelo perfil ou por "esqueci a senha"). */
export default function RedefinirSenha() {
  const [params] = useSearchParams();
  const { entrar } = useAuth();
  const navigate = useNavigate();
  const [senha, setSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const token = params.get("token");

  const salvar = async (e) => {
    e.preventDefault();
    setErro("");
    if (senha !== confirmacao) {
      setErro("As senhas não são iguais.");
      return;
    }
    setEnviando(true);
    try {
      const { data } = await api.post("/api/auth/redefinir-senha", { token, novaSenha: senha });
      entrar(data);
      navigate("/perfil", { replace: true, state: { aviso: "Senha alterada! Você saiu de todos os outros aparelhos." } });
    } catch (err) {
      setErro(mensagemDeErro(err, "Link inválido ou expirado."));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Entrada chamada={["Senha nova,", "roda de sempre."]} texto="Escolha uma senha que você não usa em outros sites.">
      <h1>Nova senha</h1>
      <p>Ao salvar, você sai de todos os outros aparelhos.</p>
      {!token ? (
        <p className="aviso aviso--erro">Link incompleto. <Link to="/esqueci-senha">Peça um novo</Link>.</p>
      ) : (
        <form onSubmit={salvar}>
          {erro && <p className="aviso aviso--erro" role="alert">{erro}</p>}
          <CampoSenha id="nova" rotulo="Nova senha (8 a 72 caracteres)" autoComplete="new-password" required minLength={8} maxLength={72}
            value={senha} onChange={(e) => setSenha(e.target.value)} />
          <CampoSenha id="conf" rotulo="Repita a senha" autoComplete="new-password" required minLength={8} maxLength={72}
            value={confirmacao} onChange={(e) => setConfirmacao(e.target.value)} />
          <button className="btn-login" disabled={enviando}>{enviando ? "Salvando..." : "Salvar nova senha"}</button>
        </form>
      )}
    </Entrada>
  );
}

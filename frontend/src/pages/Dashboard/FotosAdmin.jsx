import { useCallback, useEffect, useState } from "react";
import api, { mensagemDeErro } from "../../services/api";
import { dataPorExtenso } from "../../utils/formatar";
import { formDataComArquivo, prepararImagem } from "../../utils/imagem";

const MARCA = "BOTECO DO HUDSON";

/** Painel: cria o álbum da noite, envia várias fotos de uma vez e apaga as que não devem ficar. */
export default function FotosAdmin() {
  const [albuns, setAlbuns] = useState([]);
  const [novo, setNovo] = useState({ nome: "", data: "" });
  const [aberto, setAberto] = useState(null);
  const [envio, setEnvio] = useState(null);
  const [msg, setMsg] = useState(null);

  const falhou = (err) => setMsg({ ok: false, texto: err.response || err.request ? mensagemDeErro(err) : err.message });
  const carregar = useCallback(() => api.get("/api/albuns").then(({ data }) => setAlbuns(data)).catch(falhou), []);
  const abrir = (id) => api.get(`/api/albuns/${id}`).then(({ data }) => setAberto(data)).catch(falhou);

  useEffect(() => { carregar(); }, [carregar]);

  const criar = async (e) => {
    e.preventDefault();
    setMsg(null);
    try {
      const { data } = await api.post("/api/albuns", novo);
      setNovo({ nome: "", data: "" });
      setAberto(data);
      setMsg({ ok: true, texto: "Álbum criado. Agora escolha as fotos. Ele só aparece no site depois da primeira." });
      carregar();
    } catch (err) {
      falhou(err);
    }
  };

  const enviar = async (e) => {
    const arquivos = [...e.target.files];
    e.target.value = ""; // deixa escolher as mesmas fotos de novo
    if (!arquivos.length) return;
    setMsg(null);
    let certas = 0;
    let ultimoErro = null;
    // Uma por vez: o servidor gratuito tem pouca memória.
    for (const [i, arquivo] of arquivos.entries()) {
      setEnvio(`Enviando ${i + 1} de ${arquivos.length}…`);
      try {
        const pronta = await prepararImagem(arquivo, 1400, MARCA);
        await api.post(`/api/albuns/${aberto.id}/fotos`, formDataComArquivo(pronta), { timeout: 60000 });
        certas += 1;
      } catch (err) {
        ultimoErro = err;
        if (err.response?.status === 409) break; // chegou ao limite do site
      }
    }
    setEnvio(null);
    if (ultimoErro) {
      const motivo = ultimoErro.response || ultimoErro.request ? mensagemDeErro(ultimoErro) : ultimoErro.message;
      setMsg({ ok: false, texto: `${certas} de ${arquivos.length} fotos enviadas. ${motivo}` });
    } else {
      setMsg({ ok: true, texto: `${certas} ${certas === 1 ? "foto publicada" : "fotos publicadas"} no site.` });
    }
    abrir(aberto.id);
    carregar();
  };

  const apagarFoto = async (foto) => {
    if (!window.confirm("Apagar esta foto? Não dá para desfazer.")) return;
    try {
      await api.delete(`/api/albuns/fotos/${foto.id}`);
      abrir(aberto.id);
      carregar();
    } catch (err) {
      falhou(err);
    }
  };

  const apagarAlbum = async () => {
    if (!window.confirm(`Apagar o álbum "${aberto.nome}" e as ${aberto.total} fotos dele? Não dá para desfazer.`)) return;
    try {
      await api.delete(`/api/albuns/${aberto.id}`);
      setAberto(null);
      carregar();
    } catch (err) {
      falhou(err);
    }
  };

  return (
    <div className="table-box fotos-admin" id="fotos">
      <div className="box-header"><h3>FOTOS DOS EVENTOS</h3></div>
      {msg && <p className={`aviso ${msg.ok ? "aviso--ok" : "aviso--erro"}`} role="status">{msg.texto}</p>}

      <form className="fotos-admin__novo" onSubmit={criar}>
        <label>Nome da noite
          <input required maxLength={200} placeholder="Domingão do Boteco" value={novo.nome}
            onChange={(e) => setNovo({ ...novo, nome: e.target.value })} />
        </label>
        <label>Data
          <input type="date" required value={novo.data} onChange={(e) => setNovo({ ...novo, data: e.target.value })} />
        </label>
        <button className="btn-submit">CRIAR ÁLBUM</button>
      </form>

      {albuns.length === 0 && <p className="placeholder-text">Nenhum álbum ainda.</p>}
      <ul className="fotos-admin__albuns">
        {albuns.map((a) => (
          <li key={a.id}>
            <button type="button" className="btn-checkin" aria-pressed={aberto?.id === a.id} disabled={Boolean(envio)} onClick={() => abrir(a.id)}>
              {a.nome} · {dataPorExtenso(a.data)} · {a.total} {a.total === 1 ? "foto" : "fotos"}
            </button>
          </li>
        ))}
      </ul>

      {aberto && (
        <section>
          <h4>{aberto.nome}</h4>
          <p className="placeholder-text">Publique só fotos de quem sabia que estava sendo fotografado. Evite crianças.</p>
          <div className="fotos-admin__acoes">
            <label className="btn-secundario">
              {envio ?? "ESCOLHER FOTOS"}
              <input type="file" accept="image/*" multiple hidden disabled={Boolean(envio)} onChange={enviar} />
            </label>
            <button type="button" className="btn-secundario" disabled={Boolean(envio)} onClick={apagarAlbum}>APAGAR ÁLBUM</button>
          </div>
          <ul className="fotos-admin__grade">
            {aberto.fotos.map((f) => (
              <li key={f.id}>
                <img src={f.miniaturaUrl} alt={`Foto ${f.id}`} loading="lazy" />
                <span>nº {f.id}</span>
                <button type="button" onClick={() => apagarFoto(f)}>Apagar</button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Header from "../../components/Header/Header";
import api, { mensagemDeErro } from "../../services/api";
import { BOTECO } from "../../utils/boteco";
import { dataPorExtenso } from "../../utils/formatar";
import "./Galeria.css";

/** Fotos de uma noite. Tocar abre a foto grande, com setas e botão de baixar. */
export default function Album() {
  const { id } = useParams();
  const [album, setAlbum] = useState(null);
  const [erro, setErro] = useState("");
  const [aberta, setAberta] = useState(null);
  const janela = useRef(null);

  useEffect(() => {
    api.get(`/api/albuns/${id}`)
      .then(({ data }) => setAlbum(data))
      .catch((err) => setErro(mensagemDeErro(err, "Não deu para abrir este álbum.")));
  }, [id]);

  const abrir = (i) => {
    setAberta(i);
    janela.current.showModal();
  };
  const andar = (passo) => setAberta((i) => (i + passo + album.fotos.length) % album.fotos.length);
  const teclas = (e) => {
    if (e.key === "ArrowRight") andar(1);
    if (e.key === "ArrowLeft") andar(-1);
  };

  const foto = aberta === null ? null : album.fotos[aberta];
  const pedidoRemocao = foto && `mailto:${BOTECO.emailPrivacidade}?subject=${encodeURIComponent(`Remover a foto ${foto.id}`)}&body=${encodeURIComponent(
    `Oi! Apareço na foto ${foto.id} do álbum "${album.nome}" (${dataPorExtenso(album.data)}) e quero que ela saia do site.`)}`;

  return (
    <>
      <Header />
      <main className="fotos">
        <section className="fotos__topo fotos__topo--album">
          <div className="container">
            <Link to="/fotos">← Todas as noites</Link>
            <h1>{album?.nome ?? (erro ? "Álbum não encontrado." : "Carregando…")}</h1>
            {album && <p>{dataPorExtenso(album.data)} · {album.total} {album.total === 1 ? "foto" : "fotos"}</p>}
          </div>
        </section>

        <div className="container fotos__conteudo">
          {erro && <p className="fotos__recado" role="alert">{erro}</p>}
          <ul className="grade">
            {album?.fotos.map((f, i) => (
              <li key={f.id}>
                <button type="button" onClick={() => abrir(i)} aria-label={`Abrir foto ${i + 1} de ${album.total}`}>
                  <img src={f.miniaturaUrl} alt="" loading="lazy" />
                </button>
              </li>
            ))}
          </ul>
        </div>

        <dialog ref={janela} className="visor" onKeyDown={teclas} onClose={() => setAberta(null)} aria-label="Foto aberta"
          onClick={(e) => e.target === janela.current && janela.current.close()}>
          {foto && (
            <>
              <img src={foto.url} alt={`Foto ${aberta + 1} de ${album.total}, ${album.nome}`} />
              <div className="visor__barra">
                <span>{aberta + 1} de {album.total}</span>
                {album.total > 1 && <button type="button" onClick={() => andar(-1)}>← Anterior</button>}
                {album.total > 1 && <button type="button" onClick={() => andar(1)}>Próxima →</button>}
                <a className="visor__baixar" href={foto.url} download={`boteco-do-hudson-${foto.id}.jpg`}>Baixar foto</a>
                <a href={pedidoRemocao}>Pedir para tirar do site</a>
                <button type="button" onClick={() => janela.current.close()}>Fechar</button>
              </div>
            </>
          )}
        </dialog>
      </main>
    </>
  );
}

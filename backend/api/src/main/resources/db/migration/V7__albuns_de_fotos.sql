-- V7: álbuns com as fotos dos eventos. Só o admin envia; qualquer pessoa vê.
-- O álbum não depende da tabela de eventos: dá para publicar festas antigas.
CREATE TABLE albuns (
    id        BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome      VARCHAR(200) NOT NULL,
    data      DATE         NOT NULL,
    criado_em TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX idx_albuns_data ON albuns (data DESC);

-- A foto e a miniatura ficam em "imagens", como as outras fotos do site.
CREATE TABLE fotos (
    id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    album_id     BIGINT      NOT NULL REFERENCES albuns (id) ON DELETE CASCADE,
    imagem_id    UUID        NOT NULL REFERENCES imagens (id) ON DELETE CASCADE,
    miniatura_id UUID        NOT NULL REFERENCES imagens (id) ON DELETE CASCADE,
    criado_em    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_fotos_album ON fotos (album_id, id);
CREATE INDEX idx_fotos_imagem ON fotos (imagem_id);
CREATE INDEX idx_fotos_miniatura ON fotos (miniatura_id);

ALTER TABLE albuns ENABLE ROW LEVEL SECURITY;
ALTER TABLE fotos  ENABLE ROW LEVEL SECURITY;

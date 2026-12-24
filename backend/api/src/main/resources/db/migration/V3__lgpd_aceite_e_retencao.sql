-- V3: LGPD — registro do aceite da Política de Privacidade.
ALTER TABLE usuarios
    ADD COLUMN privacidade_aceita_em TIMESTAMPTZ,
    ADD COLUMN privacidade_versao    VARCHAR(20);

-- Contas que já existiam: o aceite fica em branco até o próximo cadastro/aceite.

-- Índices para as rotinas de retenção (limpeza automática de dados antigos).
CREATE INDEX IF NOT EXISTS idx_convidados_pendentes ON convidados (confirmacao_expira_em) WHERE confirmado_em IS NULL;
CREATE INDEX IF NOT EXISTS idx_tokens_expira ON tokens_email (expira_em);

-- Obs.: a tabela flyway_schema_history fica sem RLS de propósito (alterá-la durante a
-- migração trava o Flyway). Ela não é acessível: o schema boteco é fechado para anon/authenticated.

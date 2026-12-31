-- V4: prazo para a turma confirmar. Sem a meta até o prazo, a reserva é cancelada.
ALTER TABLE reservas
    ADD COLUMN prazo_meta    TIMESTAMP,   -- horário de Brasília, como data_reserva
    ADD COLUMN aviso_meta_em TIMESTAMPTZ; -- quando o lembrete da véspera do prazo saiu

-- Reservas que já existiam: evento vence no horário de chegada; casa exclusiva, 3 dias antes.
UPDATE reservas
   SET prazo_meta = CASE WHEN exclusiva THEN data_reserva - INTERVAL '3 days' ELSE data_reserva END;

ALTER TABLE reservas ALTER COLUMN prazo_meta SET NOT NULL;

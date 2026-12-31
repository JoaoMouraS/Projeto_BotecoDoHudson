-- V6: o mínimo para mesa de evento passou de 8 para 4 pessoas. Vale também para quem já reservou.
UPDATE reservas SET meta_minima = 4
WHERE evento_id IS NOT NULL AND status = 'AGUARDANDO_CONVIDADOS' AND meta_minima = 8;

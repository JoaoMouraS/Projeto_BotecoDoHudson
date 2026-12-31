-- V5: em evento do Sympla, a meta conta os ingressos retirados lá (off ou pago), num estoque só.
-- Guardamos só a quantidade: os e-mails lidos do Sympla não são gravados.
ALTER TABLE reservas ADD COLUMN ingressos_sympla INTEGER NOT NULL DEFAULT 0;

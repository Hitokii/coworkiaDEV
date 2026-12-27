CREATE SCHEMA IF NOT EXISTS coworkia;
SET search_path TO coworkia;

TRUNCATE TABLE reservation, zone, "user" RESTART IDENTITY CASCADE;

INSERT INTO "user" (email, is_admin, name, username, password_hash) VALUES
  ('alice@example.com', true, 'Alice Martin', 'alice', 'demo_hash_alice'),
  ('bob@example.com', false, 'Bob Dupont', 'bob', 'demo_hash_bob'),
  ('claire@example.com', false, 'Claire Bernard', 'claire', 'demo_hash_claire');

INSERT INTO zone (name, capacity, description, equipment, prix, prix_par_heure, state, site, surface, thumbnailurl) VALUES
  ('Espace partagé', 20, 'Grand espace de travail collaboratif', ARRAY['Wi-Fi', 'Projecteur', 'Tableau blanc'], 15.0, true, 'disponible', 'Paris', 120.0, '/images/open-space.jpg'),
  ('Salle de réunion', 8, 'Salle calme pour les réunions', ARRAY['TV', 'Téléphone de conférence', 'Tableau blanc'], 25.0, true, 'disponible', 'Lyon', 35.0, '/images/meeting-room.jpg'),
  ('Bureau privé', 4, 'Bureau pour travailler au calme', ARRAY['Wi-Fi', 'Bureau', 'Écran'], 300.0, false, 'complet', 'Paris', 25.0, '/images/private-office.jpg');

INSERT INTO reservation ("date", statut, user_id, zone_id, date_end, date_start) VALUES
  ('2025-08-01', true, 1, 1, '2025-08-01 12:00:00', '2025-08-01 09:00:00'),
  ('2025-08-03', true, 2, 2, '2025-08-03 16:00:00', '2025-08-03 14:00:00'),
  ('2025-08-10', false, 3, 3, '2025-08-10 18:00:00', '2025-08-10 09:00:00');

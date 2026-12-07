-- Video Game Characters database (mario_database)
-- Workshop: Learn Relational Databases by Building a Database of Video Game Characters
-- Rebuilt from the final state of the workshop (tables, keys and data).
-- Usage: psql --username=freecodecamp --dbname=postgres -f mario_database.sql

CREATE DATABASE mario_database;
\c mario_database

CREATE TABLE characters (
  character_id SERIAL PRIMARY KEY,
  name VARCHAR(30) NOT NULL,
  homeland VARCHAR(60),
  favorite_color VARCHAR(30)
);

INSERT INTO characters(name, homeland, favorite_color) VALUES
('Mario', 'Mushroom Kingdom', 'Red'),
('Luigi', 'Mushroom Kingdom', 'Green'),
('Peach', 'Mushroom Kingdom', 'Pink'),
('Toad', 'Mushroom Kingdom', 'Blue'),
('Bowser', 'Koopa Kingdom', 'Yellow'),
('Daisy', 'Sarasaland', 'Orange'),
('Yoshi', 'Dinosaur Land', 'Green');

-- One-to-one with characters
CREATE TABLE more_info (
  more_info_id SERIAL PRIMARY KEY,
  birthday DATE,
  height_in_cm INT,
  weight_in_kg NUMERIC(4, 1),
  character_id INT UNIQUE REFERENCES characters(character_id)
);

INSERT INTO more_info(birthday, height_in_cm, weight_in_kg, character_id) VALUES
('1981-07-09', 155, 64.5, 1),
('1983-07-14', 175, 48.8, 2),
('1985-10-18', 173, 52.2, 3),
('1950-01-10', 66, 35.6, 4),
('1990-10-29', 258, 300, 5),
('1989-07-31', NULL, NULL, 6),
('1990-04-13', 162, 59.1, 7);

-- One-to-many with characters
CREATE TABLE sounds (
  sound_id SERIAL PRIMARY KEY,
  filename VARCHAR(40) NOT NULL UNIQUE,
  character_id INT NOT NULL REFERENCES characters(character_id)
);

INSERT INTO sounds(filename, character_id) VALUES
('its-a-me.wav', 1),
('yippee.wav', 1),
('yahoo.wav', 1),
('ha-ha.wav', 2),
('oh-yeah.wav', 2),
('yay.wav', 3),
('woo-hoo.wav', 3),
('mm-hmm.wav', 3);

CREATE TABLE actions (
  action_id SERIAL PRIMARY KEY,
  action VARCHAR(20) NOT NULL UNIQUE
);

INSERT INTO actions(action) VALUES ('run'), ('jump'), ('duck');

-- Junction table: many-to-many between characters and actions
CREATE TABLE character_actions (
  character_id INT NOT NULL REFERENCES characters(character_id),
  action_id INT NOT NULL REFERENCES actions(action_id),
  PRIMARY KEY (character_id, action_id)
);

INSERT INTO character_actions(character_id, action_id) VALUES(7, 1), (7, 2), (7, 3);
INSERT INTO character_actions(character_id, action_id) VALUES(6, 1), (6, 2), (6, 3);
INSERT INTO character_actions(character_id, action_id) VALUES(5, 1), (5, 2), (5, 3);
INSERT INTO character_actions(character_id, action_id) VALUES(4, 1), (4, 2), (4, 3);
INSERT INTO character_actions(character_id, action_id) VALUES(3, 1), (3, 2), (3, 3);
INSERT INTO character_actions(character_id, action_id) VALUES(2, 1), (2, 2), (2, 3);
INSERT INTO character_actions(character_id, action_id) VALUES(1, 1), (1, 2), (1, 3);

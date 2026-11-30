-- Celestial Bodies Database (draft)
-- Usage: psql -U postgres < universe.sql
-- Then validate in the freeCodeCamp virtual machine and replace this file with your own pg_dump.

CREATE DATABASE universe;
\c universe

CREATE TABLE galaxy (
  galaxy_id SERIAL PRIMARY KEY,
  name VARCHAR(40) NOT NULL UNIQUE,
  galaxy_type VARCHAR(30) NOT NULL,
  age_in_millions_of_years INT,
  distance_from_earth NUMERIC(12, 2),
  has_life BOOLEAN,
  description TEXT
);

CREATE TABLE star (
  star_id SERIAL PRIMARY KEY,
  name VARCHAR(40) NOT NULL UNIQUE,
  galaxy_id INT NOT NULL REFERENCES galaxy(galaxy_id),
  age_in_millions_of_years INT,
  temperature_in_kelvin INT,
  is_spherical BOOLEAN NOT NULL DEFAULT TRUE,
  description TEXT
);

CREATE TABLE planet (
  planet_id SERIAL PRIMARY KEY,
  name VARCHAR(40) NOT NULL UNIQUE,
  star_id INT NOT NULL REFERENCES star(star_id),
  planet_types VARCHAR(30) NOT NULL,
  number_of_moons INT,
  distance_from_star_in_au NUMERIC(8, 2),
  has_life BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE moon (
  moon_id SERIAL PRIMARY KEY,
  name VARCHAR(40) NOT NULL UNIQUE,
  planet_id INT NOT NULL REFERENCES planet(planet_id),
  diameter_in_km INT,
  orbital_period_in_days NUMERIC(8, 2),
  is_spherical BOOLEAN,
  description TEXT
);

CREATE TABLE comet (
  comet_id SERIAL PRIMARY KEY,
  name VARCHAR(40) NOT NULL UNIQUE,
  orbital_period_in_years INT NOT NULL,
  discovery_year INT,
  is_periodic BOOLEAN
);

INSERT INTO galaxy(name, galaxy_type, age_in_millions_of_years, distance_from_earth, has_life, description) VALUES
('Milky Way', 'Barred spiral', 13600, 0, TRUE, 'Our home galaxy'),
('Andromeda', 'Spiral', 10000, 2537000, FALSE, 'Nearest large galaxy'),
('Triangulum', 'Spiral', 12000, 2723000, FALSE, 'Third largest of the Local Group'),
('Whirlpool', 'Spiral', 400, 31000000, FALSE, 'Interacting with a smaller galaxy'),
('Sombrero', 'Lenticular', 9000, 29000000, FALSE, 'Has a bright nucleus and a dust lane'),
('Cartwheel', 'Ring', 500, 500000000, FALSE, 'Formed by a galactic collision');

INSERT INTO star(name, galaxy_id, age_in_millions_of_years, temperature_in_kelvin, is_spherical, description) VALUES
('Sun', 1, 4600, 5772, TRUE, 'Center of the Solar System'),
('Sirius', 1, 242, 9940, TRUE, 'Brightest star in the night sky'),
('Proxima Centauri', 1, 4850, 3042, TRUE, 'Closest star to the Sun'),
('Betelgeuse', 1, 10, 3600, TRUE, 'Red supergiant'),
('Andromeda V1', 2, 100, 6000, TRUE, 'Variable star in Andromeda'),
('Triangulum Alpha', 3, 300, 7000, TRUE, 'Example star in Triangulum');

INSERT INTO planet(name, star_id, planet_types, number_of_moons, distance_from_star_in_au, has_life) VALUES
('Mercury', 1, 'Terrestrial', 0, 0.39, FALSE),
('Venus', 1, 'Terrestrial', 0, 0.72, FALSE),
('Earth', 1, 'Terrestrial', 1, 1.00, TRUE),
('Mars', 1, 'Terrestrial', 2, 1.52, FALSE),
('Jupiter', 1, 'Gas giant', 95, 5.20, FALSE),
('Saturn', 1, 'Gas giant', 146, 9.58, FALSE),
('Uranus', 1, 'Ice giant', 28, 19.20, FALSE),
('Neptune', 1, 'Ice giant', 16, 30.07, FALSE),
('Proxima b', 3, 'Terrestrial', 0, 0.05, FALSE),
('Proxima c', 3, 'Super-Earth', 0, 1.49, FALSE),
('Andromeda V1 b', 5, 'Gas giant', 3, 2.10, FALSE),
('Triangulum Alpha b', 6, 'Terrestrial', 1, 0.90, FALSE);

INSERT INTO moon(name, planet_id, diameter_in_km, orbital_period_in_days, is_spherical, description) VALUES
('Moon', 3, 3474, 27.32, TRUE, 'Earth''s only natural satellite'),
('Phobos', 4, 22, 0.32, FALSE, 'Largest moon of Mars'),
('Deimos', 4, 12, 1.26, FALSE, 'Smaller moon of Mars'),
('Io', 5, 3643, 1.77, TRUE, 'Most volcanically active body'),
('Europa', 5, 3122, 3.55, TRUE, 'Has a subsurface ocean'),
('Ganymede', 5, 5268, 7.15, TRUE, 'Largest moon in the Solar System'),
('Callisto', 5, 4821, 16.69, TRUE, 'Heavily cratered'),
('Amalthea', 5, 167, 0.50, FALSE, 'Irregular inner moon'),
('Himalia', 5, 170, 250.56, FALSE, 'Largest irregular moon of Jupiter'),
('Titan', 6, 5150, 15.95, TRUE, 'Has a dense atmosphere'),
('Enceladus', 6, 504, 1.37, TRUE, 'Ice geysers'),
('Mimas', 6, 396, 0.94, TRUE, 'Has a giant crater'),
('Rhea', 6, 1527, 4.52, TRUE, 'Second largest moon of Saturn'),
('Dione', 6, 1123, 2.74, TRUE, 'Icy moon of Saturn'),
('Tethys', 6, 1062, 1.89, TRUE, 'Icy moon of Saturn'),
('Titania', 7, 1578, 8.71, TRUE, 'Largest moon of Uranus'),
('Oberon', 7, 1523, 13.46, TRUE, 'Outermost large moon of Uranus'),
('Miranda', 7, 472, 1.41, TRUE, 'Has extreme cliffs'),
('Triton', 8, 2707, 5.88, TRUE, 'Orbits Neptune backwards'),
('Nereid', 8, 340, 360.14, FALSE, 'Highly eccentric orbit');

INSERT INTO comet(name, orbital_period_in_years, discovery_year, is_periodic) VALUES
('Halley', 76, 1758, TRUE),
('Hale-Bopp', 2533, 1995, FALSE),
('Encke', 3, 1786, TRUE);

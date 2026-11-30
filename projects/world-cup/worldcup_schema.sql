-- World Cup Database: schema (draft)
-- Run in psql: psql --username=freecodecamp --dbname=postgres -f worldcup_schema.sql
-- Then fill it with: ./insert_data.sh

CREATE DATABASE worldcup;
\c worldcup

CREATE TABLE teams(
  team_id SERIAL PRIMARY KEY,
  name VARCHAR(40) UNIQUE NOT NULL
);

CREATE TABLE games(
  game_id SERIAL PRIMARY KEY,
  year INT NOT NULL,
  round VARCHAR(30) NOT NULL,
  winner_id INT NOT NULL REFERENCES teams(team_id),
  opponent_id INT NOT NULL REFERENCES teams(team_id),
  winner_goals INT NOT NULL,
  opponent_goals INT NOT NULL
);

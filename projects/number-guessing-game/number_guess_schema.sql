-- Number Guessing Game: schema (draft)
-- Run in psql: psql --username=freecodecamp --dbname=postgres -f number_guess_schema.sql

CREATE DATABASE number_guess;
\c number_guess

CREATE TABLE users(
  user_id SERIAL PRIMARY KEY,
  username VARCHAR(22) UNIQUE NOT NULL,
  games_played INT NOT NULL DEFAULT 0,
  best_game INT
);

/* Catalog of demos.
   k (kind): "term" = Bash script + terminal (JavaScript port), "sql" = SQL file on in-browser PostgreSQL,
             "shq" = queries.sh run on PostgreSQL, "src" = source only (no live demo yet).
   t: "w" workshop, "p" project.   draft: true while the file is not yet validated on freeCodeCamp.
   q: example queries offered in the "Try your own query" box.
   When you replace a draft with your final file, keep the same path and the demo updates by itself. */
window.EP_CATALOG = [
  {
    dir: "01-bash-scripting",
    title: { en: "Bash scripting", es: "Scripts de Bash", fr: "Scripts Bash" },
    items: [
      { id: "questionnaire", f: "questionnaire.sh", n: "Questionnaire", k: "term", t: "w",
        d: { en: "Asks three questions with read and prints a greeting with the answers.",
             es: "Hace tres preguntas con read y muestra un saludo con las respuestas.",
             fr: "Pose trois questions avec read et affiche un message avec les réponses." } },
      { id: "countdown", f: "countdown.sh", n: "Countdown Timer", k: "term", t: "w", args: "5",
        d: { en: "Counts down from the number you pass as an argument. Try an empty argument too.",
             es: "Cuenta hacia atrás desde el número que pasas como argumento. Prueba también sin argumento.",
             fr: "Compte à rebours depuis le nombre passé en argument. Essayez aussi sans argument." } },
      { id: "bingo", f: "bingo.sh", n: "Bingo Number Generator", k: "term", t: "w",
        d: { en: "Draws a random number from 1 to 75 and adds the bingo letter with if / elif.",
             es: "Saca un número al azar del 1 al 75 y le añade la letra del bingo con if / elif.",
             fr: "Tire un nombre au hasard de 1 à 75 et ajoute la lettre du bingo avec if / elif." } },
      { id: "fortune", f: "fortune.sh", n: "Fortune Teller", k: "term", t: "w",
        d: { en: "Answers yes/no questions. It keeps asking until your question ends with a question mark.",
             es: "Responde preguntas de sí o no. Insiste hasta que tu pregunta termine con signo de interrogación.",
             fr: "Répond aux questions oui/non. Il redemande jusqu'à ce que la question se termine par un point d'interrogation." } },
      { id: "five", f: "five.sh", n: "Master script", k: "term", t: "w",
        d: { en: "Runs the four programs above one after another from a single script.",
             es: "Ejecuta los cuatro programas anteriores uno tras otro desde un solo script.",
             fr: "Exécute les quatre programmes ci-dessus l'un après l'autre depuis un seul script." } },
      { id: "castle", f: "castle.sh", n: "Build a Castle (Nano)", k: "term", t: "w",
        d: { en: "A castle drawn in ASCII art with echo, written and edited entirely in the Nano editor.",
             es: "Un castillo dibujado en arte ASCII con echo, escrito y editado por completo en el editor Nano.",
             fr: "Un château dessiné en art ASCII avec echo, écrit et modifié entièrement dans l'éditeur Nano." } }
    ]
  },
  {
    dir: "02-sql-workshops",
    title: { en: "SQL workshops", es: "Talleres de SQL", fr: "Ateliers SQL" },
    items: [
      { id: "mario-database", f: "mario_database.sql", n: "Video Game Characters", k: "sql", t: "w", view: "mario",
        d: { en: "Five related tables: one-to-one, one-to-many and many-to-many (junction table), with FULL JOINs.",
             es: "Cinco tablas relacionadas: uno a uno, uno a muchos y muchos a muchos (tabla intermedia), con FULL JOIN.",
             fr: "Cinq tables liées : un à un, un à plusieurs et plusieurs à plusieurs (table de jonction), avec FULL JOIN." },
        q: [
          "SELECT * FROM characters FULL JOIN more_info ON characters.character_id = more_info.character_id;",
          "SELECT * FROM characters FULL JOIN sounds ON characters.character_id = sounds.character_id;",
          "SELECT * FROM character_actions FULL JOIN characters ON character_actions.character_id = characters.character_id FULL JOIN actions ON character_actions.action_id = actions.action_id;",
          "SELECT c.name, a.action FROM character_actions ca JOIN characters c USING(character_id) JOIN actions a USING(action_id) WHERE c.name = 'Yoshi' ORDER BY a.action_id;"
        ] }
    ]
  },
  {
    dir: "03-sql-bash-workshops/student-database-part1",
    title: { en: "SQL + Bash workshop · Student Database (Part 1)", es: "Taller SQL + Bash · Base de datos de estudiantes (Parte 1)", fr: "Atelier SQL + Bash · Base de données d'étudiants (Partie 1)" },
    items: [
      { id: "student-database", f: "students.sql", n: "Student Database", k: "sql", t: "w", view: "students",
        d: { en: "Four tables (students, majors, courses and the majors_courses junction table) filled by insert_data.sh from two CSV files.",
             es: "Cuatro tablas (students, majors, courses y la tabla intermedia majors_courses) llenadas por insert_data.sh desde dos archivos CSV.",
             fr: "Quatre tables (students, majors, courses et la table de jonction majors_courses) remplies par insert_data.sh depuis deux fichiers CSV." },
        q: [
          "SELECT m.major, COUNT(s.student_id) AS students, ROUND(AVG(s.gpa), 2) AS avg_gpa FROM majors m LEFT JOIN students s USING(major_id) GROUP BY m.major ORDER BY avg_gpa DESC NULLS LAST, m.major;",
          "SELECT first_name, last_name, gpa FROM students WHERE major_id IS NULL ORDER BY last_name;",
          "SELECT m.major, c.course FROM majors m JOIN majors_courses mc USING(major_id) JOIN courses c USING(course_id) WHERE m.major = 'Game Design' ORDER BY c.course;",
          "SELECT s.first_name, s.last_name, s.gpa FROM students s JOIN majors m USING(major_id) WHERE m.major = 'Web Development' AND s.gpa >= 3.8 ORDER BY s.gpa DESC, s.last_name;"
        ] },
      { id: "student-insert", f: "insert_data.sh", n: "insert_data.sh", k: "src", t: "w",
        d: { en: "Reads courses.csv and students.csv with while read, looks up or inserts each major and course, and stores NULL when a student has no major.",
             es: "Lee courses.csv y students.csv con while read, busca o inserta cada carrera y curso, y guarda NULL cuando el estudiante no tiene carrera.",
             fr: "Lit courses.csv et students.csv avec while read, cherche ou insère chaque filière et cours, et stocke NULL quand l'étudiant n'a pas de filière." } }
    ]
  },
  {
    dir: "03-sql-bash-workshops/student-database-part2",
    title: { en: "SQL + Bash workshop · Student Database (Part 2)", es: "Taller SQL + Bash · Base de datos de estudiantes (Parte 2)", fr: "Atelier SQL + Bash · Base de données d'étudiants (Partie 2)" },
    items: [
      { id: "student-info", f: "student_info.sh", n: "student_info.sh", k: "shq", t: "w", view: "students",
        schema: "03-sql-bash-workshops/student-database-part1/students.sql",
        d: { en: "A report script with 11 queries: WHERE, LIKE / ILIKE, NULL, ORDER BY, LIMIT, aggregates, GROUP BY / HAVING and FULL JOINs. Runs on the Part 1 database; edit a query and run it again.",
             es: "Un script de reporte con 11 consultas: WHERE, LIKE / ILIKE, NULL, ORDER BY, LIMIT, agregados, GROUP BY / HAVING y FULL JOIN. Corre sobre la base de la Parte 1; edita una consulta y ejecuta de nuevo.",
             fr: "Un script de rapport avec 11 requêtes : WHERE, LIKE / ILIKE, NULL, ORDER BY, LIMIT, agrégats, GROUP BY / HAVING et FULL JOIN. S'exécute sur la base de la Partie 1 ; modifiez une requête et relancez." } }
    ]
  },
  {
    dir: "projects/celestial-bodies",
    title: { en: "Project 1 · Celestial Bodies", es: "Proyecto 1 · Cuerpos celestes", fr: "Projet 1 · Corps célestes" },
    items: [
      { id: "celestial-bodies", f: "universe.sql", n: "Celestial Bodies Database", k: "sql", t: "p", view: "universe",
        d: { en: "Five tables (galaxy, star, planet, moon, comet) with primary keys, foreign keys and data.",
             es: "Cinco tablas (galaxy, star, planet, moon, comet) con claves primarias, claves foráneas y datos.",
             fr: "Cinq tables (galaxy, star, planet, moon, comet) avec clés primaires, clés étrangères et données." },
        q: [
          "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY 1;",
          "SELECT name, planet_type, radius_km FROM planet ORDER BY radius_km DESC;",
          "SELECT p.name AS planet, COUNT(m.moon_id) AS moons FROM planet p LEFT JOIN moon m USING(planet_id) GROUP BY p.name ORDER BY moons DESC, p.name;",
          "SELECT g.name AS galaxy, s.name AS star FROM galaxy g JOIN star s USING(galaxy_id) ORDER BY g.name, s.name;"
        ] }
    ]
  },
  {
    dir: "projects/world-cup",
    title: { en: "Project 2 · World Cup", es: "Proyecto 2 · Copa del Mundo", fr: "Projet 2 · Coupe du monde" },
    items: [
      { id: "world-cup", f: "worldcup.sql", n: "World Cup Database", k: "sql", t: "p", view: "worldcup",
        d: { en: "My pg_dump of the worldcup database: the teams table (24 rows) and the games table (32 rows) loaded by insert_data.sh.",
             es: "Mi pg_dump de la base worldcup: la tabla teams (24 filas) y la tabla games (32 filas) cargadas por insert_data.sh.",
             fr: "Mon pg_dump de la base worldcup : la table teams (24 lignes) et la table games (32 lignes) chargées par insert_data.sh." },
        q: [
          "SELECT year, name FROM teams INNER JOIN games ON teams.team_id = games.winner_id WHERE round = 'Final' ORDER BY year;",
          "SELECT round, COUNT(*) AS games, SUM(winner_goals + opponent_goals) AS goals FROM games WHERE year = 2018 GROUP BY round ORDER BY goals DESC;",
          "SELECT name, COUNT(*) AS wins FROM teams INNER JOIN games ON teams.team_id = games.winner_id GROUP BY name ORDER BY wins DESC, name LIMIT 5;",
          "SELECT * FROM games ORDER BY game_id LIMIT 5;"
        ] },
      { id: "world-cup-queries", f: "queries.sh", n: "queries.sh", k: "shq", t: "p", view: "worldcup",
        schema: "projects/world-cup/worldcup.sql",
        d: { en: "The 12 report queries, run on the database above. Edit one and run it again.",
             es: "Las 12 consultas del reporte, ejecutadas sobre la base anterior. Edita una y vuelve a ejecutar.",
             fr: "Les 12 requêtes du rapport, exécutées sur la base ci-dessus. Modifiez-en une et relancez." } },
      { id: "world-cup-insert", f: "insert_data.sh", n: "insert_data.sh", k: "src", t: "p",
        d: { en: "Reads games.csv line by line with while read and inserts teams and games.",
             es: "Lee games.csv línea por línea con while read e inserta equipos y partidos.",
             fr: "Lit games.csv ligne par ligne avec while read et insère équipes et matchs." } }
    ]
  },
  {
    dir: "projects/salon",
    title: { en: "Project 3 · Salon", es: "Proyecto 3 · Salón", fr: "Projet 3 · Salon" },
    items: [
      { id: "salon", f: "salon.sql", n: "Salon Appointment Scheduler", k: "sql", t: "p", view: "salon",
        d: { en: "My pg_dump of the salon database: customers, services (cut, color, perm, style) and appointments, linked by foreign keys.",
             es: "Mi pg_dump de la base salon: customers, services (cut, color, perm, style) y appointments, enlazadas por claves foráneas.",
             fr: "Mon pg_dump de la base salon : customers, services (cut, color, perm, style) et appointments, reliées par des clés étrangères." },
        q: [
          "SELECT * FROM services ORDER BY service_id;",
          "SELECT c.name, s.name AS service, a.time FROM appointments a JOIN customers c USING(customer_id) JOIN services s USING(service_id);",
          "SELECT c.name, COUNT(a.appointment_id) AS appointments FROM customers c LEFT JOIN appointments a USING(customer_id) GROUP BY c.name ORDER BY c.name;"
        ] },
      { id: "salon-sh", f: "salon.sh", n: "salon.sh", k: "src", t: "p",
        d: { en: "Interactive menu: lists services, asks for phone, name and time, books the appointment.",
             es: "Menú interactivo: lista servicios, pide teléfono, nombre y hora, y agenda la cita.",
             fr: "Menu interactif : liste les services, demande téléphone, nom et heure, réserve le rendez-vous." } }
    ]
  },
  {
    dir: "projects/periodic-table",
    title: { en: "Project 4 · Periodic Table", es: "Proyecto 4 · Tabla periódica", fr: "Projet 4 · Tableau périodique" },
    items: [
      { id: "periodic-table", f: "periodic_table.sql", n: "Periodic Table Database", k: "sql", t: "p", view: "periodic",
        d: { en: "My pg_dump of the fixed periodic_table database: elements, properties and types, with constraints and foreign keys.",
             es: "Mi pg_dump de la base periodic_table ya corregida: elements, properties y types, con restricciones y claves foráneas.",
             fr: "Mon pg_dump de la base periodic_table corrigée : elements, properties et types, avec contraintes et clés étrangères." },
        q: [
          "SELECT e.atomic_number, e.symbol, e.name, t.type, p.atomic_mass FROM elements e JOIN properties p USING(atomic_number) JOIN types t USING(type_id) ORDER BY e.atomic_number;",
          "SELECT t.type, COUNT(*) AS elements FROM types t JOIN properties p USING(type_id) GROUP BY t.type ORDER BY elements DESC;",
          "SELECT name, melting_point_celsius, boiling_point_celsius FROM elements JOIN properties USING(atomic_number) WHERE boiling_point_celsius < 25 ORDER BY boiling_point_celsius;"
        ] },
      { id: "periodic-element", f: "element.sh", n: "element.sh", k: "src", t: "p",
        d: { en: "Prints the properties of an element given its atomic number, symbol or name.",
             es: "Muestra las propiedades de un elemento según su número atómico, símbolo o nombre.",
             fr: "Affiche les propriétés d'un élément à partir de son numéro atomique, symbole ou nom." } }
    ]
  },
  {
    dir: "projects/number-guessing-game",
    title: { en: "Project 5 · Number Guessing Game", es: "Proyecto 5 · Adivina el número", fr: "Projet 5 · Devine le nombre" },
    items: [
      { id: "number-guess", f: "number_guess.sql", n: "Number Guessing Game", k: "sql", t: "p", view: "numguess",
        d: { en: "My pg_dump of the number_guess database: users (usernames up to 22 characters) and games (guesses and secret number).",
             es: "Mi pg_dump de la base number_guess: users (nombres de hasta 22 caracteres) y games (intentos y número secreto).",
             fr: "Mon pg_dump de la base number_guess : users (noms jusqu'à 22 caractères) et games (essais et nombre secret)." },
        q: [
          "SELECT u.username, COUNT(g.game_id) AS games, MIN(g.guesses) AS best_game FROM users u LEFT JOIN games g USING(user_id) GROUP BY u.username ORDER BY best_game;",
          "SELECT * FROM games ORDER BY game_id;",
          "SELECT ROUND(AVG(guesses), 1) AS average_guesses, MIN(guesses) AS best, MAX(guesses) AS worst FROM games;"
        ] },
      { id: "number-guess-sh", f: "number_guess.sh", n: "number_guess.sh", k: "src", t: "p",
        d: { en: "Guess a secret number between 1 and 1000; scores are stored in PostgreSQL.",
             es: "Adivina un número secreto entre 1 y 1000; los resultados se guardan en PostgreSQL.",
             fr: "Devinez un nombre secret entre 1 et 1000 ; les scores sont stockés dans PostgreSQL." } }
    ]
  },
  {
    dir: "projects/sql-reference-object",
    title: { en: "Git workshop · SQL Reference Object", es: "Taller de Git · Objeto de referencia SQL", fr: "Atelier Git · Objet de référence SQL" },
    items: [
      { id: "sql-reference", f: "sql_reference.json", n: "SQL Reference Object", k: "json", t: "w", view: "sqlref",
        d: { en: "A JSON object of common SQL commands, built across 240 lessons with branches, merges, rebases and interactive rebase in Git.",
             es: "Un objeto JSON con comandos SQL comunes, construido en 240 lecciones con ramas, merges, rebases y rebase interactivo en Git.",
             fr: "Un objet JSON de commandes SQL courantes, construit en 240 leçons avec branches, merges, rebases et rebase interactif dans Git." } }
    ]
  }
];

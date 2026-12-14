/* JavaScript ports of the five Bash programs, used by the terminal demos.
   Each demo is an async function that receives an "io" object:
     io.out(text, cls)  prints text and a newline (like echo)
     io.read()          waits for the user to type a line (like read)
     io.sleep(ms)       waits (like sleep)
   They mirror the logic of the .sh files shown next to the terminal; they are not Bash itself. */
(function () {
  function isInt(s) { return /^\s*-?\d+\s*$/.test(s); }

  async function questionnaire(io) {
    io.out("\n~~ Questionnaire ~~\n");
    io.out("What's your name?");
    var name = (await io.read()).trim();
    io.out("Where are you from?");
    var place = (await io.read()).trim();
    io.out("What's your favorite coding website?");
    var site = (await io.read()).trim();
    io.out("\nHello " + name + " from " + place + ". I learned that your favorite coding website is " + site + "!");
  }

  async function countdown(io, arg) {
    io.out("\n~~ Countdown Timer ~~\n");
    var n = isInt(arg || "") ? parseInt(arg, 10) : 0;
    if (n > 0) {
      if (n > 30) n = 30; /* keep the demo short */
      for (var i = n; i >= 0; i--) {
        io.out(String(i));
        await io.sleep(1000);
      }
    } else {
      io.out("Include a positive integer as the first argument.");
    }
  }

  async function bingo(io) {
    io.out("\n~~ Bingo Number Generator ~~\n");
    var n = Math.floor(Math.random() * 75) + 1;
    var text = "The next number is,";
    var letter = n <= 15 ? "B" : n <= 30 ? "I" : n < 46 ? "N" : n < 61 ? "G" : "O";
    io.out(text + " " + letter + ":" + n);
  }

  async function fortune(io) {
    io.out("\n~~ Fortune Teller ~~\n");
    var responses = ["Yes", "No", "Maybe", "Outlook good", "Don't count on it", "Ask again later"];
    io.out("Ask a yes or no question:");
    var q = (await io.read()).trim();
    while (!/\?$/.test(q)) {
      io.out("Try again. Make sure it ends with a question mark:");
      q = (await io.read()).trim();
    }
    io.out("\n" + responses[Math.floor(Math.random() * 6)]);
  }

  async function five(io) {
    await questionnaire(io);
    await countdown(io, "3");
    await bingo(io);
    await fortune(io);
  }

  async function castle(io) {
    io.out("\nWelcome to my castle\n");
    io.out("\n /\\                /\\ \n/  \\              /  \\ \n|  |______________|  |\n|                    |\n|   []    []    []   |\n|                    |\n|         __         |\n|________|  |________|\n");
  }

  /* The command line shown before each run. */
  window.EP_DEMOS = {
    questionnaire: { cmd: function () { return "./questionnaire.sh"; }, run: questionnaire },
    countdown: { cmd: function (a) { return "./countdown.sh" + (a ? " " + a : ""); }, run: countdown },
    bingo: { cmd: function () { return "./bingo.sh"; }, run: bingo },
    fortune: { cmd: function () { return "./fortune.sh"; }, run: fortune },
    five: { cmd: function () { return "./five.sh"; }, run: five },
    castle: { cmd: function () { return "bash castle.sh"; }, run: castle }
  };
})();

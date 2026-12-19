(function () {
  'use strict';
  var C = window.Core, TGB = window.TGFB, W = 400, H = 700;
  var CATS = { P: ['POP CULTURE', '#ff4fd8'], S: ['SCIENCE', '#46e8c8'], T: ['TECH', '#4cc9f0'], G: ['GEOGRAPHY', '#ffb340'], X: ['SPORTS', '#7dff3a'] };
  // [cat, question, correct, wrong1, wrong2, wrong3]
  var Q = [
    ['P', 'Which band sang "Bohemian Rhapsody"?', 'Queen', 'The Beatles', 'Led Zeppelin', 'ABBA'],
    ['P', 'Who plays Iron Man in the Marvel Cinematic Universe?', 'Robert Downey Jr.', 'Chris Evans', 'Mark Ruffalo', 'Chris Hemsworth'],
    ['P', 'What is the name of the wizarding school in Harry Potter?', 'Hogwarts', 'Beauxbatons', 'Durmstrang', 'Ilvermorny'],
    ['P', 'Which singer is known as the "Queen of Pop"?', 'Madonna', 'Adele', 'Beyoncé', 'Rihanna'],
    ['P', 'In which TV show would you find the Iron Throne?', 'Game of Thrones', 'The Witcher', 'Vikings', 'The Crown'],
    ['P', 'Which animated film features the song "Let It Go"?', 'Frozen', 'Moana', 'Tangled', 'Encanto'],
    ['P', 'What is the name of the fictional African country in Black Panther?', 'Wakanda', 'Zamunda', 'Genovia', 'Latveria'],
    ['P', 'Who painted the Mona Lisa?', 'Leonardo da Vinci', 'Michelangelo', 'Raphael', 'Vincent van Gogh'],
    ['P', 'Which fast-food mascot is a clown?', 'Ronald McDonald', 'The Burger King', 'Colonel Sanders', 'Wendy'],
    ['P', 'What is the best-selling video game franchise featuring a plumber?', 'Super Mario', 'Sonic', 'Zelda', 'Pac-Man'],
    ['P', 'Who directed the movie "Titanic" (1997)?', 'James Cameron', 'Steven Spielberg', 'Christopher Nolan', 'Ridley Scott'],
    ['P', 'Which character says "I am your father" in Star Wars?', 'Darth Vader', 'Obi-Wan Kenobi', 'Yoda', 'Han Solo'],
    ['P', 'What is the name of Shrek\'s donkey sidekick?', 'Donkey', 'Eddie', 'Puss', 'Dobby'],
    ['P', 'Which pop star released the album "Thriller"?', 'Michael Jackson', 'Prince', 'Elvis Presley', 'Justin Timberlake'],
    ['P', 'What color is the pill Neo takes in The Matrix to learn the truth?', 'Red', 'Blue', 'Green', 'Yellow'],
    ['P', 'Which toy brand makes interlocking plastic bricks?', 'LEGO', 'Hasbro', 'Mattel', 'Playmobil'],
    ['P', 'In "Finding Nemo", what type of fish is Nemo?', 'Clownfish', 'Blue tang', 'Pufferfish', 'Angelfish'],
    ['P', 'Which streaming service produced "Stranger Things"?', 'Netflix', 'Hulu', 'Disney+', 'Prime Video'],
    ['P', 'Who is the lead singer of U2?', 'Bono', 'Sting', 'Mick Jagger', 'Chris Martin'],
    ['P', 'What is the name of Batman\'s butler?', 'Alfred', 'Jarvis', 'Lurch', 'Geoffrey'],
    ['P', 'Which Disney film features a lion cub named Simba?', 'The Lion King', 'Madagascar', 'Bambi', 'Jungle Book'],
    ['P', 'Which Korean song by Psy became the first YouTube video to hit 1 billion views?', 'Gangnam Style', 'Dynamite', 'Butter', 'Boy With Luv'],
    ['P', 'Which fictional detective lives at 221B Baker Street?', 'Sherlock Holmes', 'Hercule Poirot', 'Miss Marple', 'Inspector Clouseau'],
    ['P', 'Which film series stars Captain Jack Sparrow?', 'Pirates of the Caribbean', 'Peter Pan', 'Treasure Island', 'Hook'],
    ['S', 'What is the chemical symbol for gold?', 'Au', 'Ag', 'Gd', 'Go'],
    ['S', 'Which planet is known as the Red Planet?', 'Mars', 'Venus', 'Jupiter', 'Mercury'],
    ['S', 'What gas do plants absorb from the air for photosynthesis?', 'Carbon dioxide', 'Oxygen', 'Nitrogen', 'Hydrogen'],
    ['S', 'How many bones does an adult human body have?', '206', '176', '256', '312'],
    ['S', 'What is the hardest natural substance on Earth?', 'Diamond', 'Quartz', 'Iron', 'Granite'],
    ['S', 'Which planet has the most prominent rings?', 'Saturn', 'Jupiter', 'Uranus', 'Mars'],
    ['S', 'What is the center of an atom called?', 'Nucleus', 'Electron', 'Proton shell', 'Quark'],
    ['S', 'What is H2O more commonly known as?', 'Water', 'Hydrogen peroxide', 'Salt', 'Ammonia'],
    ['S', 'Which blood cells carry oxygen around the body?', 'Red blood cells', 'White blood cells', 'Platelets', 'Plasma cells'],
    ['S', 'What is the closest star to Earth?', 'The Sun', 'Proxima Centauri', 'Sirius', 'Polaris'],
    ['S', 'What force keeps us on the ground?', 'Gravity', 'Magnetism', 'Friction', 'Inertia'],
    ['S', 'What is the largest organ of the human body?', 'Skin', 'Liver', 'Brain', 'Lungs'],
    ['S', 'Which animal is the largest mammal on Earth?', 'Blue whale', 'African elephant', 'Giraffe', 'Hippopotamus'],
    ['S', 'At sea level, water boils at what temperature in Celsius?', '100°C', '90°C', '120°C', '80°C'],
    ['S', 'What is the main gas in Earth\'s atmosphere?', 'Nitrogen', 'Oxygen', 'Carbon dioxide', 'Argon'],
    ['S', 'Which scientist proposed the theory of general relativity?', 'Albert Einstein', 'Isaac Newton', 'Niels Bohr', 'Galileo Galilei'],
    ['S', 'How many planets are in our solar system?', '8', '9', '7', '10'],
    ['S', 'Which insect produces honey?', 'Honeybee', 'Wasp', 'Ant', 'Butterfly'],
    ['S', 'Which vitamin do we get from sunlight?', 'Vitamin D', 'Vitamin C', 'Vitamin A', 'Vitamin B12'],
    ['S', 'What is the freezing point of water in Fahrenheit?', '32°F', '0°F', '212°F', '100°F'],
    ['S', 'Which part of the plant conducts photosynthesis?', 'Leaves', 'Roots', 'Stem bark', 'Seeds'],
    ['S', 'What is the speed of light closest to?', '300,000 km/s', '30,000 km/s', '3,000 km/s', '3,000,000 km/s'],
    ['S', 'What type of animal is a Komodo dragon?', 'Lizard', 'Snake', 'Crocodile', 'Salamander'],
    ['S', 'Which gas do humans need to breathe to survive?', 'Oxygen', 'Helium', 'Methane', 'Neon'],
    ['S', 'What is the study of rocks called?', 'Geology', 'Biology', 'Astronomy', 'Meteorology'],
    ['T', 'What does "HTML" stand for?', 'HyperText Markup Language', 'High Tech Modern Language', 'Hyper Transfer Mode Link', 'Home Tool Markup Language'],
    ['T', 'Who co-founded Apple with Steve Jobs?', 'Steve Wozniak', 'Bill Gates', 'Paul Allen', 'Larry Page'],
    ['T', 'What does "CPU" stand for?', 'Central Processing Unit', 'Computer Personal Unit', 'Central Program Utility', 'Core Power Unit'],
    ['T', 'Which company created the Android operating system?', 'Google', 'Microsoft', 'Apple', 'Nokia'],
    ['T', 'What does "Wi-Fi" most commonly provide?', 'Wireless internet access', 'Wired power', 'Satellite TV', 'Bluetooth audio'],
    ['T', 'Which social platform is known for 280-character posts?', 'X (formerly Twitter)', 'Instagram', 'LinkedIn', 'Pinterest'],
    ['T', 'What does "USB" stand for?', 'Universal Serial Bus', 'United System Board', 'Ultra Speed Byte', 'Universal Storage Box'],
    ['T', 'Which programming language is known by a snake\'s name?', 'Python', 'Ruby', 'Java', 'Swift'],
    ['T', 'What is the name of Amazon\'s voice assistant?', 'Alexa', 'Siri', 'Cortana', 'Bixby'],
    ['T', 'In computing, 8 bits make up a what?', 'Byte', 'Nibble', 'Word', 'Kilobit'],
    ['T', 'Which company makes the iPhone?', 'Apple', 'Samsung', 'Huawei', 'Sony'],
    ['T', 'What does "AI" stand for?', 'Artificial Intelligence', 'Automated Internet', 'Advanced Input', 'Analog Interface'],
    ['T', 'What is the world\'s most popular search engine?', 'Google', 'Bing', 'Yahoo', 'DuckDuckGo'],
    ['T', 'What does "URL" stand for?', 'Uniform Resource Locator', 'Universal Reference Link', 'Unified Routing Line', 'User Request Layer'],
    ['T', 'Which company developed the Windows operating system?', 'Microsoft', 'IBM', 'Oracle', 'Intel'],
    ['T', 'Which of these is a web browser?', 'Firefox', 'Photoshop', 'Excel', 'Linux'],
    ['T', 'What does "PDF" stand for?', 'Portable Document Format', 'Printed Data File', 'Personal Digital Form', 'Page Display Format'],
    ['T', 'Which video platform has the slogan "Broadcast Yourself"?', 'YouTube', 'Vimeo', 'Twitch', 'TikTok'],
    ['T', 'What does a "GPU" primarily process?', 'Graphics', 'Passwords', 'Emails', 'Sound files'],
    ['T', 'Which cryptocurrency was created first?', 'Bitcoin', 'Ethereum', 'Dogecoin', 'Litecoin'],
    ['T', 'Which company owns Instagram?', 'Meta', 'Google', 'Snap', 'Microsoft'],
    ['T', 'What is the name of Tesla\'s CEO as of the early 2020s?', 'Elon Musk', 'Jeff Bezos', 'Tim Cook', 'Sundar Pichai'],
    ['T', 'In Minecraft, what explosive green creature is famous?', 'Creeper', 'Zombie', 'Enderman', 'Skeleton'],
    ['T', 'What does "QR" in QR code stand for?', 'Quick Response', 'Quality Reader', 'Quantum Ray', 'Queue Record'],
    ['G', 'What is the capital of France?', 'Paris', 'Lyon', 'Marseille', 'Nice'],
    ['G', 'Which is the largest ocean on Earth?', 'Pacific Ocean', 'Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean'],
    ['G', 'Which country has the largest population in the world as of 2023?', 'India', 'China', 'United States', 'Indonesia'],
    ['G', 'What is the capital of Japan?', 'Tokyo', 'Kyoto', 'Osaka', 'Nagoya'],
    ['G', 'Which river flows through Egypt?', 'Nile', 'Amazon', 'Danube', 'Euphrates'],
    ['G', 'Mount Everest is located in which mountain range?', 'Himalayas', 'Andes', 'Alps', 'Rockies'],
    ['G', 'What is the capital of Australia?', 'Canberra', 'Sydney', 'Melbourne', 'Perth'],
    ['G', 'Which continent is the Sahara Desert in?', 'Africa', 'Asia', 'Australia', 'South America'],
    ['G', 'Which country is shaped like a boot?', 'Italy', 'Spain', 'Greece', 'Portugal'],
    ['G', 'What is the capital of Canada?', 'Ottawa', 'Toronto', 'Vancouver', 'Montreal'],
    ['G', 'The Great Barrier Reef is off the coast of which country?', 'Australia', 'Brazil', 'Mexico', 'Thailand'],
    ['G', 'Which is the smallest country in the world?', 'Vatican City', 'Monaco', 'San Marino', 'Liechtenstein'],
    ['G', 'What is the capital of Brazil?', 'Brasília', 'Rio de Janeiro', 'São Paulo', 'Salvador'],
    ['G', 'Which country is home to the kangaroo?', 'Australia', 'New Zealand', 'South Africa', 'Argentina'],
    ['G', 'Which is the longest river in South America?', 'Amazon', 'Orinoco', 'Paraná', 'Magdalena'],
    ['G', 'In which country would you find the Taj Mahal?', 'India', 'Pakistan', 'Nepal', 'Bangladesh'],
    ['G', 'What is the capital of Egypt?', 'Cairo', 'Alexandria', 'Giza', 'Luxor'],
    ['G', 'Which country has the city of Istanbul as its largest city?', 'Turkey', 'Greece', 'Iran', 'Bulgaria'],
    ['G', 'What is the largest country in the world by area?', 'Russia', 'Canada', 'China', 'United States'],
    ['G', 'Which sea lies between Europe and Africa?', 'Mediterranean Sea', 'Red Sea', 'Baltic Sea', 'Black Sea'],
    ['G', 'The Eiffel Tower is in which city?', 'Paris', 'Rome', 'London', 'Berlin'],
    ['G', 'What is the capital of Spain?', 'Madrid', 'Barcelona', 'Seville', 'Valencia'],
    ['G', 'Which US state is the Grand Canyon located in?', 'Arizona', 'Nevada', 'Utah', 'Colorado'],
    ['G', 'Which country is known as the Land of the Rising Sun?', 'Japan', 'China', 'South Korea', 'Thailand'],
    ['X', 'How many players are on a soccer team on the field?', '11', '9', '10', '12'],
    ['X', 'Which country hosted the 2016 Summer Olympics?', 'Brazil', 'China', 'United Kingdom', 'Russia'],
    ['X', 'In tennis, what is a score of zero called?', 'Love', 'Nil', 'Zero point', 'Duck'],
    ['X', 'Which sport uses a shuttlecock?', 'Badminton', 'Tennis', 'Squash', 'Table tennis'],
    ['X', 'How many points is a touchdown worth in American football?', '6', '7', '3', '5'],
    ['X', 'Which country won the 2018 FIFA World Cup?', 'France', 'Croatia', 'Brazil', 'Germany'],
    ['X', 'Who has won the most Olympic gold medals of all time?', 'Michael Phelps', 'Usain Bolt', 'Carl Lewis', 'Mark Spitz'],
    ['X', 'In basketball, how many points is a standard free throw worth?', '1', '2', '3', '4'],
    ['X', 'Which sport is played at Wimbledon?', 'Tennis', 'Cricket', 'Golf', 'Rugby'],
    ['X', 'How many rings are on the Olympic flag?', '5', '4', '6', '7'],
    ['X', 'In golf, what is one stroke under par called?', 'Birdie', 'Eagle', 'Bogey', 'Albatross'],
    ['X', 'Which athlete is nicknamed "Lightning Bolt"?', 'Usain Bolt', 'Justin Gatlin', 'Noah Lyles', 'Tyson Gay'],
    ['X', 'Which sport features a "slam dunk"?', 'Basketball', 'Volleyball', 'Handball', 'Netball'],
    ['X', 'How long is a marathon in kilometers (approx.)?', '42.2 km', '21.1 km', '50 km', '36.5 km'],
    ['X', 'Which country invented the sport of sumo?', 'Japan', 'China', 'Korea', 'Mongolia'],
    ['X', 'In which sport do you perform a "hat-trick" of three goals?', 'Soccer', 'Chess', 'Swimming', 'Archery'],
    ['X', 'How many pins are set up in ten-pin bowling?', '10', '12', '9', '6'],
    ['X', 'Which tennis player has won the most men\'s Grand Slam singles titles (24)?', 'Novak Djokovic', 'Roger Federer', 'Rafael Nadal', 'Pete Sampras'],
    ['X', 'Which Formula 1 driver has seven world championships alongside Michael Schumacher?', 'Lewis Hamilton', 'Sebastian Vettel', 'Ayrton Senna', 'Max Verstappen'],
    ['X', 'Cricket\'s Ashes series is contested between England and which country?', 'Australia', 'India', 'South Africa', 'New Zealand'],
    ['X', 'What shape is the ball in rugby?', 'Oval', 'Round', 'Square', 'Flat disc'],
    ['X', 'Which city hosted the 2012 Summer Olympics?', 'London', 'Beijing', 'Athens', 'Paris'],
    ['X', 'Which martial art is known as "the gentle way"?', 'Judo', 'Karate', 'Taekwondo', 'Kung fu'],
    ['X', 'Which country has won the most men\'s FIFA World Cups?', 'Brazil', 'Germany', 'Italy', 'Argentina']
  ];
  var RIV = ['Nova', 'Blaze', 'QuizBot', 'Zed', 'Pixel', 'Mira', 'Rex', 'Echo'];
  var order, qi, cur, qStart, timeLeft, locked, lockT, picked, streak, rival, rivName, rivT, rivRate, rects, pop, fireT, flash, qsDone, correctN, shown = {}, rivTargetEnd;
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function newOrder() { order = shuffle(Q.map(function (_, i) { return i; })); qi = 0; }
  function nextQ() {
    if (qi >= order.length) newOrder();
    var q = Q[order[qi++]], opts = shuffle([q[2], q[3], q[4], q[5]]);
    cur = { cat: q[0], q: q[1], a: q[2], opts: opts, ai: opts.indexOf(q[2]) }; picked = -1; locked = false; qStart = C.time; flash = 0;
  }
  function reset() {
    newOrder(); timeLeft = 60; streak = 0; rival = 0; rivName = C.target.real ? C.target.name : RIV[Math.floor(Math.random() * RIV.length)]; rivT = 1.5; qsDone = 0; correctN = 0; fireT = 0; lockT = 0;
    var base = C.target.real ? C.target.score : Math.max(900, Math.min(3600, Math.round(C.save.best * (0.85 + Math.random() * 0.35)) || 1300));
    rivTargetEnd = base; rivRate = base / 60; nextQ();
  }
  function layout() {
    var cw = Math.min(W - 24, 540), x0 = (W - cw) / 2, s = Math.max(0.72, Math.min(1.15, H / 780)), y = 126 * s;
    var L = { cw: cw, x0: x0, s: s, race: y, timer: y + 50 * s, streak: y + 84 * s, card: y + 112 * s, cardH: 132 * s };
    L.opt0 = L.card + L.cardH + 14 * s; var avail = H - L.opt0 - 20; L.optH = Math.max(46, Math.min(66 * s, (avail - 30) / 4)); L.gap = 10 * s; return L;
  }
  var LY;
  function pickOpt(i) {
    if (locked || C.state !== 'play') return; locked = true; picked = i; var el = C.time - qStart, ok = i === cur.ai; qsDone++;
    var r = rects[i];
    if (ok) {
      correctN++; streak++; var sb = Math.max(0, Math.round(100 * (1 - el / 8))), fire = streak >= 5 ? 50 : 0, base = 100 + sb + fire;
      var pts = C.hit(base, r.x + r.w / 2, r.y); C.sfx('coin', Math.min(streak, 10)); C.haptic('success');
      C.burst(r.x + r.w / 2, r.y + r.h / 2, '#5dff9a', 16, 280, 0.6, 4);
      if (sb > 70) C.text(W / 2, r.y - 26, '⚡ LIGHTNING +' + sb, '#ffd84a', 22);
      if (streak === 5) { C.text(W / 2, LY.card + 20, '🔥 ON FIRE! +50 / answer', '#ff9a3c', 28); C.sfx('boom'); C.shake(8, 0.3); }
      flash = 0.3; lockT = 0.35;
    } else {
      streak = 0; C.missCombo(); C.sfx('hit'); C.haptic('error'); C.shake(7, 0.25); C.burst(r.x + r.w / 2, r.y + r.h / 2, '#ff5a5a', 14, 220, 0.5, 3.5);
      flash = -0.3; lockT = 0.85; timeLeft = Math.max(0, timeLeft - 2); C.text(W / 2, LY.timer + 20, '-2s', '#ff7a7a', 22);
    }
  }
  var G = {
    init: function () { reset(); },
    resize: function (w, h) { W = w; H = h; LY = layout(); },
    start: function () { reset(); LY = layout(); },
    revive: function () { timeLeft = 15; if (locked) nextQ(); C.text(W / 2, LY.timer + 40, '+15s OVERTIME!', '#ffd84a', 28); },
    onDown: function (x, y) { for (var i = 0; i < 4; i++) { var r = rects && rects[i]; if (r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) { pickOpt(i); return; } } },
    onKey: function (e) { var k = '1234abcd'.indexOf(e.key.toLowerCase()); if (k >= 0) pickOpt(k % 4); },
    idle: function () { },
    update: function (dt) {
      timeLeft -= dt; if (flash) flash += flash > 0 ? -dt : dt; if (Math.abs(flash) < dt) flash = 0;
      if (timeLeft <= 5 && timeLeft > 0 && Math.floor(timeLeft + dt) !== Math.floor(timeLeft)) { C.tone(880, 0.08, 'square', 0.07); }
      if (locked) { lockT -= dt; if (lockT <= 0) nextQ(); }
      // simulated rival
      rivT -= dt; var el = 60 - Math.max(0, timeLeft);
      if (rivT <= 0) { rivT = 2.2 + Math.random() * 2.4; if (Math.random() < 0.72) { var add = Math.round(rivRate * (3.9 + Math.random() * 1.6)); rival += add; } }
      if (timeLeft <= 0) { timeLeft = 0; C.over(); }
    },
    verdict: function () {
      var me = C.score, r = rival, acc = qsDone ? Math.round(100 * correctN / qsDone) : 0;
      var tail = ' · ' + correctN + '/' + qsDone + ' right (' + acc + '%)';
      if (me > r) return '🏆 DUEL WON vs ' + rivName + ' ' + me + '–' + r + tail;
      if (me === r) return '🤝 DRAW with ' + rivName + ' ' + me + tail;
      return '💀 ' + rivName + ' wins ' + r + '–' + me + ' · rematch?' + tail;
    },
    draw: function (c, w, h, t) {
      var g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1a0b3a'); g.addColorStop(1, '#0b1030'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (var i = 0; i < 16; i++) { c.fillStyle = 'rgba(255,255,255,.03)'; c.beginPath(); c.arc((i * 137 % 100) / 100 * w, ((i * 71 + t * 6) % 120) / 120 * h, 30 + i * 6, 0, 6.3); c.fill(); }
      var L = LY || layout(), x0 = L.x0, cw = L.cw, s = L.s; if (flash) { c.fillStyle = flash > 0 ? 'rgba(80,255,140,' + flash * 0.4 + ')' : 'rgba(255,60,60,' + (-flash) * 0.5 + ')'; c.fillRect(0, 0, w, h); }
      c.textBaseline = 'alphabetic';
      // duel bar
      var me = C.score, mx = Math.max(1000, me, rival) * 1.05, bh = 16 * s;
      c.font = '800 ' + Math.round(12 * s) + 'px system-ui'; c.textAlign = 'left'; c.fillStyle = '#9fe8ff'; c.fillText('YOU ' + me, x0, L.race - 6);
      c.textAlign = 'right'; c.fillStyle = '#ff8fb3'; c.fillText(rivName.toUpperCase() + ' ' + rival, x0 + cw, L.race - 6);
      c.fillStyle = 'rgba(255,255,255,.1)'; rrc(c, x0, L.race, cw, bh, bh / 2); c.fill();
      var mw = cw * me / mx, rw = cw * rival / mx;
      c.fillStyle = '#4cc9f0'; rrc(c, x0, L.race, Math.max(bh, mw), bh / 2 * 0 + bh, bh / 2); c.fill();
      c.globalAlpha = 0.85; c.fillStyle = '#ff4f7a'; rrc(c, x0 + cw - Math.max(bh, rw), L.race + bh * 0.5, Math.max(bh, rw), bh * 0.5, bh / 4); c.fill(); c.globalAlpha = 1;
      var lead = me >= rival; c.textAlign = 'center'; c.font = '900 ' + Math.round(11 * s) + 'px system-ui'; c.fillStyle = lead ? '#5dff9a' : '#ff7a7a'; c.fillText(lead ? 'YOU LEAD ▲' : rivName.toUpperCase() + ' LEADS ▼', x0 + cw / 2, L.race + bh + 14 * s);
      // timer bar
      var tf = Math.max(0, Math.min(1, timeLeft / 60)), low = timeLeft <= 10;
      c.fillStyle = 'rgba(255,255,255,.1)'; rrc(c, x0, L.timer, cw, 14 * s, 7); c.fill();
      var tg = c.createLinearGradient(x0, 0, x0 + cw, 0); tg.addColorStop(0, low ? '#ff3b3b' : '#46e8c8'); tg.addColorStop(1, low ? '#ff9a3c' : '#7b5cff'); c.fillStyle = tg; rrc(c, x0, L.timer, Math.max(14, cw * tf), 14 * s, 7); c.fill();
      c.fillStyle = '#fff'; c.font = '900 ' + Math.round(20 * s) + 'px system-ui'; c.textAlign = 'right'; c.fillText(Math.ceil(timeLeft) + 's', x0 + cw, L.timer + 34 * s);
      // streak
      c.textAlign = 'left'; c.font = '800 ' + Math.round(12 * s) + 'px system-ui'; c.fillStyle = streak >= 5 ? '#ff9a3c' : '#bbb'; c.fillText(streak >= 5 ? '🔥 FIRE x' + streak + ' (+50)' : 'STREAK', x0, L.streak + 8 * s);
      for (i = 0; i < 5; i++) { var on = i < streak, px = x0 + 100 * s + i * 34 * s; c.fillStyle = on ? (streak >= 5 ? '#ff9a3c' : '#ffd84a') : 'rgba(255,255,255,.15)'; rrc(c, px, L.streak - 4 * s, 28 * s, 14 * s, 5); c.fill(); if (on && streak >= 5) { c.fillStyle = 'rgba(255,200,80,.6)'; c.beginPath(); c.arc(px + 14 * s, L.streak - 8 * s - Math.abs(Math.sin(t * 8 + i)) * 4, 3, 0, 6.3); c.fill(); } }
      // card
      var cat = CATS[cur.cat]; c.fillStyle = 'rgba(255,255,255,.08)'; rrc(c, x0, L.card, cw, L.cardH, 18); c.fill(); c.strokeStyle = cat[1]; c.lineWidth = 2; c.stroke();
      c.fillStyle = cat[1]; rrc(c, x0 + 14, L.card - 11 * s, 118 * s, 22 * s, 11 * s); c.fill(); c.fillStyle = '#10102a'; c.font = '900 ' + Math.round(11 * s) + 'px system-ui'; c.textAlign = 'center'; c.fillText(cat[0], x0 + 14 + 59 * s, L.card + 4 * s);
      c.fillStyle = '#fff'; fitText(c, cur.q, x0 + cw / 2, L.card + 20 * s, cw - 36, L.cardH - 26 * s, Math.round(25 * s));
      // options
      rects = []; for (i = 0; i < 4; i++) {
        var oy = L.opt0 + i * (L.optH + L.gap), r = { x: x0, y: oy, w: cw, h: L.optH }; rects.push(r);
        var col = 'rgba(255,255,255,.12)', brd = 'rgba(255,255,255,.28)';
        if (locked) { if (i === cur.ai) { col = 'rgba(60,220,120,.55)'; brd = '#5dff9a'; } else if (i === picked) { col = 'rgba(255,70,90,.55)'; brd = '#ff5a6a'; } else col = 'rgba(255,255,255,.05)'; }
        c.fillStyle = col; rrc(c, r.x, r.y, r.w, r.h, 16); c.fill(); c.strokeStyle = brd; c.lineWidth = 2; c.stroke();
        c.fillStyle = cat[1]; c.beginPath(); c.arc(r.x + 28 * s, r.y + r.h / 2, 14 * s, 0, 6.3); c.fill(); c.fillStyle = '#10102a'; c.font = '900 ' + Math.round(15 * s) + 'px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ABCD'[i], r.x + 28 * s, r.y + r.h / 2 + 1);
        c.fillStyle = '#fff'; c.textAlign = 'left'; var fs = Math.round(19 * s); c.font = '800 ' + fs + 'px system-ui'; while (c.measureText(cur.opts[i]).width > cw - 70 * s && fs > 10) { fs--; c.font = '800 ' + fs + 'px system-ui'; } c.fillText(cur.opts[i], r.x + 54 * s, r.y + r.h / 2 + 1); c.textBaseline = 'alphabetic';
      }
    }
  };
  function rrc(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function fitText(c, txt, cx, top, maxW, maxH, fs) {
    var lines;
    for (; fs >= 11; fs--) {
      c.font = '900 ' + fs + 'px system-ui'; var words = txt.split(' '), cur2 = '', ls = [];
      words.forEach(function (w) { var tt = cur2 ? cur2 + ' ' + w : w; if (c.measureText(tt).width > maxW && cur2) { ls.push(cur2); cur2 = w; } else cur2 = tt; }); ls.push(cur2);
      lines = ls; if (ls.length * fs * 1.22 <= maxH) break;
    }
    c.textAlign = 'center'; var lh = fs * 1.22, y0 = top + (maxH - lines.length * lh) / 2 + fs * 0.9; lines.forEach(function (l, i) { c.fillText(l, cx, y0 + i * lh); });
  }
  window.TRIVIA_COUNT = Q.length;
  C.dbg = function () { return { q: cur.q, ai: cur.ai, rects: rects, time: timeLeft, rival: rival, locked: locked, total: Q.length }; };
  C.init({ slug: 'trivia-duel-blitz', title: 'Trivia Duel Blitz', tagline: '60 seconds. 5 categories. Outscore your rival!', hint: 'Tap an answer (or press 1-4) · faster = bigger bonus · 5 streak = 🔥', accent: '#ff4fd8', accent2: '#4cc9f0', defaultTarget: 1200, comboWindow: 30, overTitle: "TIME'S UP!", reviveLabel: '🎬 +15s Overtime (watch ad)' }, G);
})();

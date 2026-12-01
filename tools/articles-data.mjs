// Articles for /articles/. Facts carry a source in each article's `sources` list.
import {flow,ranges,timeline,loshu,fig} from './articles-viz.mjs'
export const UPDATED='2026-12-01'
const shot=(src,alt,cap)=>`<figure class="viz shot"><img src="${src}" alt="${alt}" width="270" loading="lazy"><figcaption><span class="tag">App screenshot</span> ${cap}</figcaption></figure>`
export const ARTICLES=[
{slug:'geminid-meteor-shower-2026',app:'stargaze',appName:'Stargaze',
 title:'Geminid Meteor Shower 2026: Date, Time and How to Watch',
 h1:'Geminid meteor shower 2026: when it peaks and how to watch',
 desc:'The 2026 Geminids peak on the night of December 13 to 14. See the best time, where to look, how many meteors to expect and what else is in the December sky.',
 tldr:'Watch on the night of <b>December 13 to 14, 2026</b>. The best views come in the hours after midnight, around 2 a.m. local time, when the radiant near the star Castor is highest. From a dark site you could see over 100 meteors an hour, and the thin crescent Moon sets early, so it won\'t wash them out.',
 sections:[
 {h:'When to watch the Geminids in 2026',html:`<p>The Geminids are active through most of December, but the peak is the night of <b>December 13 to 14</b>. EarthSky puts the peak around 14:00 UTC on December 14, which favours the Americas on the night of the 13th and East Asia on the night of the 14th.</p><table class="tbl"><tr><th>What</th><th>2026</th></tr><tr><td>Peak night</td><td>December 13 to 14</td></tr><tr><td>Best time</td><td>After midnight, around 2 a.m. local time</td></tr><tr><td>Moon</td><td>Thin waxing crescent that sets in the evening</td></tr><tr><td>Radiant</td><td>Near the bright star Castor in Gemini</td></tr></table>`},
 {h:'How to watch, step by step',html:fig(flow('Watching the Geminids in 5 steps',[
   {t:'Pick the night',d:'December 13 to 14 is the peak. The night before and after are also worth a look.'},
   {t:'Get away from lights',d:'A park, field or rooftop away from street lights. Darker sky means far more meteors.'},
   {t:'Go out after the Moon sets',d:'The thin crescent Moon sets in the evening, leaving a dark sky after midnight.'},
   {t:'Let your eyes adjust',d:'Give it about 20 minutes and keep your phone on a red or night screen.'},
   {t:'Look up, not just at Gemini',d:'Meteors streak across the whole sky. Lie back and take in as much sky as you can.',q:true}]),'How to plan a Geminids night. Steps based on the EarthSky and Star Walk viewing guides listed in the sources.')},
 {h:'How many meteors will you see?',html:`<p>Under ideal skies the Geminids have a zenithal hourly rate of about 120. Real counts depend mostly on how dark your sky is.</p>`+fig(ranges('Geminids per hour by sky',[
   {label:'Ideal dark sky',note:'Zenithal hourly rate',lo:120,hi:120},
   {label:'Dark rural site',note:'Farmers\' Almanac estimate',lo:75,hi:150},
   {label:'Suburban sky',note:'Farmers\' Almanac estimate',lo:25,hi:50}],{max:160}),'Meteors per hour. Data: EarthSky (rate of 120) and Farmers\' Almanac (75 to 150 rural, 25 to 50 suburban).')},
 {h:'What causes the Geminids',html:`<p>Most meteor showers come from comets. The Geminids are different: their source is an asteroid, <b>3200 Phaethon</b>. Each December Earth passes through the trail of grit it left behind, and the pieces burn up high in the atmosphere as bright, often slow meteors.</p>`},
 {h:'The rest of the December 2026 sky',html:fig(timeline('December 2026 sky calendar',[
   {date:'Dec 12–13',t:'Jupiter, Mars and Regulus in a line',d:'Jupiter about 3 degrees from Regulus on Dec 12'},
   {date:'Dec 13–14',t:'Geminids peak',d:'Over 100 an hour from dark skies',big:true},
   {date:'Dec 21',t:'December solstice',d:'Longest night of the year in the Northern Hemisphere'},
   {date:'Dec 22',t:'Ursids peak',d:'About 10 an hour, under a bright Moon'},
   {date:'Dec 23',t:'Cold Moon supermoon',d:'Full Moon, the largest of 2026 (Dec 24, 01:28 UTC)',big:true},
   {date:'Dec 27',t:'Moon passes Jupiter',d:'About 1.5 degrees apart'}]),'Key December 2026 sky events. Data: Star Walk December 2026 calendar and the Old Farmer\'s Almanac.')+`<p>Venus is also a brilliant object in the pre-dawn sky all month, so if you see a very bright "star" low in the east before sunrise, that is almost certainly Venus.</p>`},
 {h:'Find it on your phone',html:`<p>A sky map app takes the guesswork out of where Gemini, Castor and Venus are. <a href="/stargaze/">Stargaze</a> lines its map up with the real sky in one tap, and its free version includes a meteor shower calendar and a short Tonight list of what is worth seeing from where you are.</p>`+shot('/stargaze/img/sky.webp','Stargaze sky map screen','The Stargaze sky map.')}
 ],
 cta:{h:'See tonight\'s sky in one tap',p:'<a href="/stargaze/">Stargaze</a> for iPhone points the right way with Sky Align, lists what\'s worth seeing tonight and includes a meteor shower calendar. Pricing is on the <a href="/stargaze/">Stargaze page</a>.'},
 faq:[['What night is best for the 2026 Geminids?','The night of December 13 to 14, 2026, especially after midnight.'],['Do I need a telescope?','No. Meteors cover the whole sky, so your eyes are the best tool. A telescope or binoculars show too little sky.'],['Will the Moon spoil the view?','No. The Moon is a thin crescent that sets in the evening, so the late-night sky stays dark.'],['Where do the Geminids come from?','From debris left by the asteroid 3200 Phaethon.']],
 sources:[['EarthSky: Geminid meteor shower guide','https://earthsky.org/astronomy-essentials/everything-you-need-to-know-geminid-meteor-shower/'],['Star Walk: Geminids 2026','https://starwalk.space/en/news/geminid-meteor-shower'],['Star Walk: night sky tonight, December','https://starwalk.space/en/news/night-sky-tonight-december'],['Farmers\' Almanac: Geminid meteor shower 2026','https://www.farmersalmanac.com/geminid-meteor-shower'],['Old Farmer\'s Almanac: best skywatching events of 2026','https://www.almanac.com/best-skywatching-events-2026']],
 related:['how-to-calculate-life-path-number','how-to-wake-up-heavy-sleeper']},

{slug:'how-to-calculate-life-path-number',app:'ank-numerology',appName:'Ank Numerology',
 title:'How to Calculate Your Life Path Number (With Examples)',
 h1:'How to calculate your Life Path number, with a worked example',
 desc:'Work out your Life Path number from your birth date in under a minute, see what 1 to 9 and the master numbers mean in numerology, and find your 2027 Personal Year.',
 tldr:'Reduce your birth month, day and year to single digits, add them, and reduce again. For 14 July 1990: month 7, day 1+4 = 5, year 1+9+9+0 = 19, then 1+9 = 10, then 1. So 7 + 5 + 1 = 13, and 1 + 3 = <b>4</b>. Many numerologists keep 11, 22 and 33 unreduced as master numbers.',
 sections:[
 {h:'The method in four steps',html:fig(flow('Life Path number: 14 July 1990',[
   {t:'Reduce the month',d:'July is 07, so the month gives 7.'},
   {t:'Reduce the day',d:'14 becomes 1 + 4 = 5.'},
   {t:'Reduce the year',d:'1990 becomes 1 + 9 + 9 + 0 = 19, then 1 + 9 = 10, then 1 + 0 = 1.'},
   {t:'Add and reduce again',d:'7 + 5 + 1 = 13, and 1 + 3 = 4. The Life Path number is 4.',q:true}]),'The reduce-each-part method, worked through for an example birth date.','Flowchart')+`<p>Reducing each part first is the most common way, and it is how master numbers are spotted. If any step gives 11, 22 or 33, many numerologists stop there instead of reducing further.</p>`},
 {h:'What each Life Path number means',html:`<p>These are the traditional meanings used in Western numerology. Read them as prompts for reflection, not predictions.</p><table class="tbl"><tr><th>Number</th><th>Keyword</th><th>Traditional traits</th></tr><tr><td>1</td><td>The leader</td><td>Independent, driven, likes to go first</td></tr><tr><td>2</td><td>The peacemaker</td><td>Diplomatic, sensitive, works best in partnership</td></tr><tr><td>3</td><td>The communicator</td><td>Creative, expressive, social</td></tr><tr><td>4</td><td>The builder</td><td>Practical, steady, loves a plan</td></tr><tr><td>5</td><td>The explorer</td><td>Curious, restless, needs freedom</td></tr><tr><td>6</td><td>The nurturer</td><td>Caring, responsible, family-minded</td></tr><tr><td>7</td><td>The seeker</td><td>Thoughtful, private, asks big questions</td></tr><tr><td>8</td><td>The achiever</td><td>Ambitious, organised, focused on results</td></tr><tr><td>9</td><td>The humanitarian</td><td>Generous, idealistic, sees the big picture</td></tr><tr><td>11, 22, 33</td><td>Master numbers</td><td>Read as heightened versions of 2, 4 and 6</td></tr></table>`},
 {h:'Your Lo Shu grid from the same birth date',html:`<p>Vedic and Chinese-influenced numerology also place the digits of your birth date on a 3 by 3 Lo Shu grid. Digits that appear fill their box; missing digits leave gaps that numerologists read as areas to work on.</p>`+fig(loshu('Lo Shu grid for 14-07-1990',{1:2,4:1,7:1,9:2}),'Digits 1, 4, 0, 7, 1, 9, 9, 0 placed on the classic Lo Shu layout (4 9 2 / 3 5 7 / 8 1 6). Zeros are not placed.','Diagram')+`<p>In this example 1 and 9 appear twice, 4 and 7 once, and 2, 3, 5, 6 and 8 are missing.</p>`},
 {h:'Bonus: your 2027 Personal Year',html:`<p>Your Personal Year number uses your birth month and day with the coming year. For 2027, the year reduces to 2 + 0 + 2 + 7 = 11, then 2.</p><p>For the 14 July example: 7 + 5 + 2 = 14, and 1 + 4 = <b>5</b>. In numerology a 5 year is linked with change and movement, a 1 year with fresh starts and a 9 year with endings.</p>`},
 {h:'Check yours in the app',html:`<p><a href="/ank-numerology/">Ank Numerology</a> works out your Life Path, birth number and Lo Shu grid from your date of birth, shows which numbers are missing, and tests how well a name matches your numbers.</p>`+shot('/ank-numerology/img/loshu.webp','Ank Numerology Lo Shu grid screen','The Lo Shu grid screen in Ank Numerology.')}
 ],
 cta:{h:'Your numbers, worked out for you',p:'<a href="/ank-numerology/">Ank Numerology</a> calculates your Life Path, Lo Shu grid, name number and Personal Year in seconds. Pricing is on the <a href="/ank-numerology/">Ank Numerology page</a>.'},
 faq:[['Is the Life Path number the same as the birth number?','No. The birth number (Mulank) uses only the day you were born. The Life Path uses the full date.'],['Should I reduce 11, 22 and 33?','Many numerologists keep them as master numbers. Others reduce them to 2, 4 and 6. Both are common.'],['Is numerology scientific?','No. Numerology is a tradition people use for reflection and fun. It is not a science and should not guide major decisions on its own.']],
 sources:[],
 related:['geminid-meteor-shower-2026','how-to-wake-up-heavy-sleeper']},

{slug:'how-to-wake-up-heavy-sleeper',app:'alarm-klock',appName:'Alarm Klock',
 title:'Can\'t Wake Up to Your Alarm? 7 Fixes for Heavy Sleepers',
 h1:'Sleeping through your alarm? 7 fixes for heavy sleepers',
 desc:'Why you sleep through alarms and seven practical fixes, from getting enough sleep to alarms that make you move before they stop.',
 tldr:'Start with enough sleep: the CDC recommends 7 or more hours for adults aged 18 to 60. Then make the alarm impossible to ignore without getting up: put it across the room, keep one wake time every day, and use an alarm that only stops after you solve a task or walk.',
 sections:[
 {h:'First, check how much sleep you get',html:`<p>The most common reason people sleep through alarms is simply not getting enough sleep. Here is what the CDC recommends by age.</p>`+fig(ranges('Recommended sleep per night (CDC)',[
   {label:'Teens 13–17',lo:8,hi:10},
   {label:'Adults 18–60',lo:7,hi:7,plus:true,note:'7 or more hours'},
   {label:'Adults 61–64',lo:7,hi:9},
   {label:'Adults 65+',lo:7,hi:8}],{max:12,unit:'h'}),'Hours of sleep per night. Data: Centers for Disease Control and Prevention, "About Sleep".')},
 {h:'Why snoozing keeps you stuck',html:fig(flow('The snooze loop vs a mission alarm',[
   {t:'Alarm rings',d:'You are groggy and the snooze button is right there.'},
   {t:'Snooze, again and again',d:'Each tap buys a few minutes of broken, light sleep.',q:true},
   {t:'Mission alarm instead',d:'The alarm only stops after you solve a puzzle, walk or scan something.'},
   {t:'You are up',d:'By the time the task is done, you are out of bed and thinking.'}]),'How a task-based alarm breaks the snooze habit.','Flowchart')},
 {h:'7 fixes that work',html:`<ol><li><b>Protect your sleep time.</b> Count back from your alarm to give yourself the hours above.</li><li><b>Put the phone across the room.</b> Getting up to turn it off is half the battle.</li><li><b>Keep one wake time, every day.</b> Weekends included, so your body expects it.</li><li><b>Use a mission alarm.</b> Math, memory or typing tasks wake your brain before the alarm stops.</li><li><b>Make it physical.</b> Alarms that need steps, a shake or a photo of your sink get you moving.</li><li><b>Limit snoozes.</b> Set a snooze limit so you can't hit it ten times.</li><li><b>Turn on the lights.</b> Open the curtains or switch on a lamp as soon as you are up.</li></ol><p>If you regularly feel very sleepy even after enough sleep, talk to a doctor.</p>`},
 {h:'Try a mission alarm',html:`<p><a href="/alarm-klock/">Alarm Klock</a> is an alarm with wake-up missions. Choose math, memory, typing or colour puzzles, walk a set number of steps, shake the phone, or take a photo of a chosen spot before it goes quiet. It also has a gentle volume ramp and snooze limits.</p>`+shot('/alarm-klock/img/brain.webp','Alarm Klock brain mission screen','A brain mission in Alarm Klock.')}
 ],
 cta:{h:'An alarm you can\'t sleep through',p:'<a href="/alarm-klock/">Alarm Klock</a> for iPhone only stops when you finish a mission: a puzzle, steps, a shake or a photo. Pricing is on the <a href="/alarm-klock/">Alarm Klock page</a>.'},
 faq:[['How many hours of sleep do adults need?','The CDC recommends 7 or more hours for adults aged 18 to 60, 7 to 9 hours for ages 61 to 64, and 7 to 8 hours for 65 and older.'],['Is snoozing bad?','Snoozing breaks the last part of your sleep into short pieces and makes it easy to oversleep. Limiting snoozes helps.'],['What is a mission alarm?','An alarm that only stops after you complete a task, such as solving a sum, walking or scanning a code.']],
 sources:[['CDC: About Sleep','https://www.cdc.gov/sleep/about/index.html']],
 related:['geminid-meteor-shower-2026','how-to-calculate-life-path-number']}
]

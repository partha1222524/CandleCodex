/* CandleCodex — classic algo-trading strategies (textbook rules, adapted to a 5m crypto chart).
 * Same format as strategies.js. These are NOT taken from the bot; they are widely documented
 * systematic strategies chosen for clear rules, easy automation and a long public track record.
 */
const GROUPS = {
  core:    ['মূল স্ট্র্যাটেজি (বট থেকে)', 'Core strategies (from the bot)'],
  classic: ['ক্লাসিক অ্যালগো স্ট্র্যাটেজি', 'Classic algo strategies'],
};
const COMMON_CLASSIC = {
  bn: `<h3>কেন এই ১০টা বাছাই করা হলো</h3><ul>
<li><b>নিয়ম পরিষ্কার:</b> প্রতিটার এন্ট্রি, SL ও এক্সিট সংখ্যা দিয়ে লেখা যায়, তাই সহজেই কোডে বসানো যায় (অ্যালগো-বান্ধব)।</li>
<li><b>দীর্ঘ রেকর্ড:</b> বহু বছর ধরে বই, গবেষণা আর ট্রেডিং কমিউনিটিতে ব্যবহৃত ও আলোচিত।</li>
<li><b>বৈচিত্র্য:</b> ট্রেন্ড, ব্রেকআউট, মিন রিভার্সন আর প্যাটার্ন — বাজারের ভিন্ন ভিন্ন অবস্থার জন্য।</li></ul>
<p><b>সতর্কতা:</b> এগুলো টেক্সটবুক নিয়ম, এই সাইট কোনো ব্যাকটেস্ট ফল দাবি করে না। লাইভে ব্যবহারের আগে নিজের মার্কেট, টাইমফ্রেম ও ফি দিয়ে যাচাই করুন, এবং ছোট সাইজে শুরু করুন। এখানে TP-গুলো R (ঝুঁকি) এর গুণিতকে দেখানো হয়েছে।</p>`,
  en: `<h3>Why these 10 were chosen</h3><ul>
<li><b>Clear rules:</b> entry, stop and exit can each be written as numbers, so they are easy to automate.</li>
<li><b>Long track record:</b> used and discussed for years in books, research and trading communities.</li>
<li><b>Variety:</b> trend, breakout, mean reversion and pattern strategies — for different market conditions.</li></ul>
<p><b>Caution:</b> these are textbook rules; this site claims no backtest results. Validate on your own market, timeframe and fees before going live, and start small. Targets here are shown as multiples of R (risk).</p>`
};

STRATEGIES.push(
// ======================================================================
{ id: 'orb', group: 'classic', name: 'Opening Range Breakout (ORB)', type: 'trend',
  candles: [[100.8,101.6,100.2,101.2],[101.2,102.0,100.6,100.9],[100.9,101.5,100.0,101.4],[101.4,101.9,100.8,101.1],[101.1,101.8,100.5,101.6],
    [101.6,101.9,101.0,101.3],[101.3,101.8,101.0,101.7],[101.7,103.0,101.6,102.8],{to:107,n:7}],
  scenes: [
    [[], 'সেশনের শুরুর প্রথম ৩০ মিনিট বাজারের দিক ঠিক করে। সেই রেঞ্জ যেদিকে ভাঙে, সেদিকেই দিনের মুভ যাওয়ার সম্ভাবনা বেশি।',
         'The first 30 minutes of a session set the tone. Whichever way that range breaks, the day\'s move often follows.'],
    [[['c',0,5]], 'সেশন শুরু (যেমন UTC 00:00 বা নিউইয়র্ক ওপেন)। প্রথম ৬টা 5m ক্যান্ডেল…', 'Session open (e.g. UTC 00:00 or the New York open). The first six 5m candles…'],
    [[['z',0,5,100.0,102.0,Y,['ওপেনিং রেঞ্জ (৩০ মিনিট)','OPENING RANGE (30 min)']],['l',0,102.0,Y,'OR high','6'],['l',0,100.0,Y,'OR low','6']],
      '① এই ৩০ মিনিটের high আর low = <b>Opening Range</b>।', '① The high and low of these 30 minutes = the <b>opening range</b>.', 'setup'],
    [[['c',6,6]], 'দাম রেঞ্জের ভেতরেই আছে — কিছু করি না।', 'Price stays inside the range — we do nothing.'],
    [[['c',7,7,CY],['vb',0,[5,6,5,4,5,4,4,12],7]], '② ক্যান্ডেল বেশি ভলিউমে OR high-এর উপরে <b>ক্লোজ</b> করলো = ব্রেকআউট।', '② A candle <b>closes</b> above the OR high on strong volume = breakout.', 'cond'],
    [[['e',7,'L'],['lv',7,102.8,101.0,'L',[1,2]]], '③ LONG এন্ট্রি। SL = রেঞ্জের মাঝখান (101.0)। TP1 = 1R, TP2 = 2R।', '③ LONG entry. SL = middle of the range (101.0). TP1 = 1R, TP2 = 2R.', 'entry', 3.5],
    [[['c',8,14]], '④ দিনের ট্রেন্ড শুরু…', '④ The day\'s trend gets going…'],
    [[], 'SHORT: OR low-এর নিচে ক্লোজ। দিনে একবারই ট্রেড, আর সেশন শেষে খোলা পজিশন বন্ধ।', 'SHORT: close below the OR low. One trade per day; close anything still open at session end.'],
  ],
  text: {
    bn: `<h3>আইডিয়া</h3><p>সেশন শুরুর সময় সবচেয়ে বেশি অর্ডার আসে। প্রথম কিছু মিনিটের রেঞ্জ ভাঙলে বোঝা যায় বড় প্লেয়াররা কোন দিকে। ক্রিপ্টো ২৪ ঘণ্টা চলে, তাই "সেশন" হিসেবে UTC 00:00, লন্ডন বা নিউইয়র্ক ওপেন ব্যবহার করা হয়।</p>
<h3>নিয়ম</h3><ul><li>সেশনের প্রথম ১৫–৩০ মিনিটের high/low চিহ্নিত করুন</li><li>LONG: কোনো ক্যান্ডেল OR high-এর উপরে ক্লোজ করলে (ভলিউম গড়ের চেয়ে বেশি হলে ভালো)</li>
<li>SL: রেঞ্জের মাঝখান বা উল্টো প্রান্ত</li><li>TP: 1R–2R, অথবা সেশন শেষে এক্সিট; দিনে সর্বোচ্চ একটা ট্রেড</li></ul>
<h3>কখন ভালো / দুর্বলতা</h3><p>ট্রেন্ডিং বা খবরের দিনে দারুণ। খুব সরু বা খুব চওড়া রেঞ্জে ফেক ব্রেকআউট বেশি — অনেকে রেঞ্জ ATR-এর তুলনায় স্বাভাবিক কিনা দেখে তবেই ট্রেড নেয়।</p>`,
    en: `<h3>Idea</h3><p>The session open brings the most orders. When the first minutes' range breaks, it shows which side the big players are on. Crypto runs 24/7, so "session" usually means UTC 00:00, the London or the New York open.</p>
<h3>Rules</h3><ul><li>Mark the high/low of the first 15–30 minutes of the session</li><li>LONG: a candle closes above the OR high (above-average volume preferred)</li>
<li>SL: middle of the range or its opposite edge</li><li>TP: 1R–2R, or exit at session end; at most one trade per day</li></ul>
<h3>Strengths / weaknesses</h3><p>Excellent on trending or news days. Very narrow or very wide ranges produce more fakeouts — many traders only trade when the range is normal relative to ATR.</p>` } },
// ======================================================================
{ id: 'donchian', group: 'classic', name: 'Donchian Breakout (Turtle)', type: 'trend',
  candles: [[101,101.6,100.2,101.3],101.5,102.3,101.4,100.6,101.2,102.1,102.7,101.9,101.0,101.6,102.4,[102.4,103.8,102.3,103.6],{to:109,n:8}],
  scenes: [
    [[], 'বিখ্যাত "Turtle Traders"-এর নিয়ম: দাম যখন আগের ২০ ক্যান্ডেলের সর্বোচ্চ দাম ভাঙে, তখন কেনো — ট্রেন্ড যতক্ষণ চলে ধরে রাখো।',
         'The famous "Turtle Traders" rule: buy when price breaks the highest high of the last 20 candles, and ride the trend as long as it lasts.'],
    [[['c',0,11]], 'দাম একটা চ্যানেলের ভেতরে ঘুরছে…', 'Price moves inside a channel…'],
    [[['l',0,103.0,Y,['২০-ক্যান্ডেল high (Donchian upper)','20-bar high (Donchian upper)'],'6'],['l',0,100.3,Y,['২০-ক্যান্ডেল low','20-bar low'],'6']],
      '① Donchian Channel = আগের ২০ ক্যান্ডেলের সর্বোচ্চ ও সর্বনিম্ন দাম।', '① Donchian Channel = the highest high and lowest low of the last 20 candles.', 'setup'],
    [[['c',12,12,CY]], '② নতুন ২০-ক্যান্ডেল high! কোনো বাড়তি শর্ত নেই — নিয়ম খুব সরল।', '② A new 20-bar high! No extra conditions — the rule is deliberately simple.', 'cond'],
    [[['e',12,'L'],['lv',12,103.6,102.0,'L',[1,2,3]]], '③ LONG এন্ট্রি। SL = 2 × ATR নিচে। আসল Turtle এক্সিট: দাম ১০-ক্যান্ডেল low ভাঙলে।', '③ LONG entry. SL = 2 × ATR below. The original Turtle exit: when price breaks the 10-bar low.', 'entry', 4],
    [[['c',13,20]], '④ বড় ট্রেন্ড ধরতে পারলে কয়েকটা ছোট লস পুষিয়ে যায়।', '④ Catching one big trend pays for several small losses.'],
    [[], 'SHORT: ২০-ক্যান্ডেল low ভাঙলে। জয়ের হার কম (৩০–৪০%), কিন্তু জেতা ট্রেড অনেক বড় — এটাই ট্রেন্ড-ফলোয়িংয়ের স্বভাব।',
         'SHORT: on a break of the 20-bar low. Win rate is low (30–40%) but winners are large — that is the nature of trend following.'],
  ],
  text: {
    bn: `<h3>আইডিয়া</h3><p>১৯৮০-এর দশকে Richard Dennis আর William Eckhardt নতুন ট্রেডারদের ("Turtles") এই নিয়ম শিখিয়েছিলেন। মূল কথা: দাম নতুন উচ্চতায় গেলে সেটা প্রায়ই আরও উপরে যায়। কোনো ভবিষ্যদ্বাণী নেই, শুধু ট্রেন্ড অনুসরণ।</p>
<h3>নিয়ম</h3><ul><li>LONG: ক্লোজ &gt; আগের ২০ ক্যান্ডেলের সর্বোচ্চ high (ধীর সংস্করণে ৫৫)</li><li>SL: এন্ট্রি − 2 × ATR</li>
<li>এক্সিট: দাম আগের ১০ ক্যান্ডেলের low ভাঙলে (ট্রেইলিং)</li><li>সাইজ: ATR অনুযায়ী, যাতে প্রতিটা ট্রেডে একই পরিমাণ ঝুঁকি থাকে</li></ul>
<h3>কখন ভালো / দুর্বলতা</h3><p>শক্ত ট্রেন্ডে অসাধারণ। সাইডওয়েজ বাজারে বারবার ছোট লস (whipsaw) — তাই ধৈর্য ও কঠোর ঝুঁকি ব্যবস্থাপনা লাগে।</p>`,
    en: `<h3>Idea</h3><p>In the 1980s Richard Dennis and William Eckhardt taught these rules to novice traders (the "Turtles"). Core belief: price making new highs often keeps going. No prediction — just follow the trend.</p>
<h3>Rules</h3><ul><li>LONG: close &gt; highest high of the previous 20 candles (55 in the slower version)</li><li>SL: entry − 2 × ATR</li>
<li>Exit: when price breaks the 10-bar low (trailing)</li><li>Size by ATR so every trade risks the same amount</li></ul>
<h3>Strengths / weaknesses</h3><p>Outstanding in strong trends. Repeated small losses (whipsaws) in sideways markets — it needs patience and strict risk control.</p>` } },
// ======================================================================
{ id: 'ema-cross', group: 'classic', name: 'EMA 9/21 Crossover', type: 'trend',
  candles: [[104,104.3,103.2,103.4],103.0,102.4,102.0,101.6,101.9,102.5,102.9,[102.9,103.9,102.8,103.7],{to:108.8,n:8}],
  scenes: [
    [[], 'সবচেয়ে পরিচিত ট্রেন্ড সংকেত: দ্রুত গড় (EMA 9) যখন ধীর গড়কে (EMA 21) নিচ থেকে উপরে কাটে, ট্রেন্ড উপরের দিকে ঘুরছে।',
         'The best-known trend signal: when the fast average (EMA 9) crosses above the slow one (EMA 21), the trend is turning up.'],
    [[['c',0,4],['cv',[[0,104.6],[4,103.3]],B,'EMA21'],['cv',[[0,104.0],[4,102.2]],Y,'EMA9']], 'ডাউনট্রেন্ড: EMA 9 নিচে, EMA 21 উপরে।', 'Downtrend: EMA 9 below, EMA 21 above.'],
    [[['c',5,7],['cv',[[4,103.3],[7,102.9]],B],['cv',[[4,102.2],[6,102.1],[7,102.5]],Y]], '① দাম ঘুরে উঠছে, EMA 9 উপরে বাঁক নিচ্ছে…', '① Price turns up and EMA 9 curls higher…', 'setup'],
    [[['c',8,8,CY],['cv',[[7,102.9],[8,102.95]],B],['cv',[[7,102.5],[8,103.0]],Y],['t',8,105.0,['ক্রসওভার ✕','CROSSOVER ✕'],CY]],
      '② ক্যান্ডেল ক্লোজে EMA 9 > EMA 21 = <b>বুলিশ ক্রসওভার</b>। ভালো ফিল্টার: দাম EMA 200-এর উপরে থাকলে শুধু LONG।',
      '② At candle close EMA 9 > EMA 21 = <b>bullish crossover</b>. A good filter: only take LONGs when price is above EMA 200.', 'cond'],
    [[['e',8,'L'],['lv',8,103.7,101.3,'L',[1,2]]], '③ LONG এন্ট্রি। SL = সাম্প্রতিক swing low-এর নিচে।', '③ LONG entry. SL = below the recent swing low.', 'entry', 3.5],
    [[['c',9,16],['cv',[[8,103.0],[12,105.4],[16,107.6]],Y],['cv',[[8,102.95],[12,104.4],[16,106.2]],B]], '④ ট্রেন্ড চলছে — উল্টো ক্রসওভার না হওয়া পর্যন্ত ধরে রাখা যায়।', '④ The trend runs — you can hold until the opposite crossover.'],
    [[], 'SHORT: EMA 9 নিচে নামলে। দুর্বলতা: সংকেত দেরিতে আসে, আর রেঞ্জে বারবার ভুল ক্রস হয়।', 'SHORT: when EMA 9 crosses below. Weakness: signals are late, and ranges cause repeated false crosses.'],
  ],
  text: {
    bn: `<h3>আইডিয়া</h3><p>Moving average দামের "গড় দিক" দেখায়। ছোট গড় দ্রুত প্রতিক্রিয়া দেয়, বড় গড় ধীরে। ছোটটা বড়টাকে উপরে কাটলে নতুন আপট্রেন্ডের সম্ভাবনা।</p>
<h3>নিয়ম</h3><ul><li>LONG: ক্যান্ডেল ক্লোজে EMA 9 নিচ থেকে EMA 21-এর উপরে যায়</li><li>ফিল্টার (প্রস্তাবিত): ক্লোজ &gt; EMA 200, ADX &gt; 20</li>
<li>SL: সাম্প্রতিক swing low-এর নিচে বা 1.5 × ATR</li><li>এক্সিট: উল্টো ক্রসওভার, অথবা 2R টার্গেট</li></ul>
<h3>কখন ভালো / দুর্বলতা</h3><p>সহজ, শুরু করার জন্য আদর্শ, আর অন্য স্ট্র্যাটেজির ট্রেন্ড ফিল্টার হিসেবেও দারুণ। একা ব্যবহার করলে সাইডওয়েজ বাজারে অনেক ফলস সিগন্যাল দেয়।</p>`,
    en: `<h3>Idea</h3><p>Moving averages show price's "average direction". The short one reacts fast, the long one slowly. When the short crosses above the long, a new uptrend is likely.</p>
<h3>Rules</h3><ul><li>LONG: at candle close EMA 9 crosses above EMA 21</li><li>Filter (recommended): close &gt; EMA 200, ADX &gt; 20</li>
<li>SL: below the recent swing low or 1.5 × ATR</li><li>Exit: the opposite crossover, or a 2R target</li></ul>
<h3>Strengths / weaknesses</h3><p>Simple, ideal for beginners, and a great trend filter for other strategies. On its own it fires many false signals in sideways markets.</p>` } },
// ======================================================================
{ id: 'supertrend', group: 'classic', name: 'Supertrend Flip', type: 'trend',
  candles: [[104,104.4,103.1,103.3],102.8,102.2,102.5,101.8,101.5,102.0,102.6,103.2,[103.2,104.4,103.0,104.2],{to:110,n:8}],
  scenes: [
    [[], 'Supertrend = ATR দিয়ে বানানো একটা চলমান স্টপ লাইন। লাইন দামের উপরে (লাল) = ডাউনট্রেন্ড, নিচে (সবুজ) = আপট্রেন্ড।',
         'Supertrend = a moving stop line built from ATR. Line above price (red) = downtrend, below (green) = uptrend.'],
    [[['c',0,8],['cv',[[0,105.4],[2,104.6],[4,103.9],[8,103.9]],RD,'Supertrend ↓']], '① ডাউনট্রেন্ড: লাল লাইন দামের উপরে, শুধু নিচে নামতে পারে।', '① Downtrend: the red line sits above price and can only move down.', 'setup'],
    [[['c',9,9,CY]], '② ক্যান্ডেল লাল লাইনের (103.9) উপরে ক্লোজ করলো → Supertrend <b>উল্টে গেলো</b>!', '② A candle closes above the red line (103.9) → the Supertrend <b>flips</b>!', 'cond'],
    [[['cv',[[9,101.6],[10,101.6]],G,'Supertrend ↑']], '③ নতুন সবুজ লাইন দামের নিচে = এটাই আমাদের SL।', '③ The new green line below price = this is our SL.', 'setup'],
    [[['e',9,'L'],['lv',9,104.2,101.6,'L',[1,2]]], '④ LONG এন্ট্রি। সেটিং সাধারণত ATR 10, মাল্টিপ্লায়ার 3।', '④ LONG entry. Common settings: ATR 10, multiplier 3.', 'entry', 3.5],
    [[['c',10,17],['cv',[[10,101.6],[13,103.4],[17,106.6]],G]], '⑤ সবুজ লাইন দামের সাথে উপরে উঠছে — ট্রেইলিং স্টপের মতো কাজ করে।', '⑤ The green line rises with price — it works like a trailing stop.'],
    [[], 'SHORT: সবুজ লাইনের নিচে ক্লোজ → লাল। এক্সিট: লাইন আবার উল্টালে।', 'SHORT: close below the green line → turns red. Exit: when the line flips again.'],
  ],
  text: {
    bn: `<h3>আইডিয়া</h3><p>Supertrend = (high+low)/2 ± মাল্টিপ্লায়ার × ATR। আপট্রেন্ডে লাইন কেবল উপরে ওঠে, ডাউনট্রেন্ডে কেবল নামে। দাম লাইন পার হলেই ট্রেন্ড উল্টে যায়। একটা লাইনেই এন্ট্রি, দিক আর ট্রেইলিং স্টপ।</p>
<h3>নিয়ম</h3><ul><li>সেটিং: ATR 10, মাল্টিপ্লায়ার 3 (ক্রিপ্টো 5m-এ অনেকে 2–3 ব্যবহার করে)</li><li>LONG: ক্লোজ লাল লাইনের উপরে → লাইন সবুজ</li>
<li>SL: সবুজ লাইন, যেটা প্রতিটা ক্যান্ডেলে উপরে ওঠে</li><li>এক্সিট: লাইন আবার লাল হলে, বা আংশিক 1R/2R-এ</li></ul>
<h3>কখন ভালো / দুর্বলতা</h3><p>ট্রেন্ডিং বাজারে পরিষ্কার ও স্বয়ংক্রিয় করা খুব সহজ। রেঞ্জে বারবার উল্টায় — উচ্চ টাইমফ্রেমের Supertrend বা ADX ফিল্টার দিয়ে কমানো যায়।</p>`,
    en: `<h3>Idea</h3><p>Supertrend = (high+low)/2 ± multiplier × ATR. In an uptrend the line only rises; in a downtrend it only falls. When price crosses it, the trend flips. One line gives entry, direction and a trailing stop.</p>
<h3>Rules</h3><ul><li>Settings: ATR 10, multiplier 3 (many use 2–3 on crypto 5m)</li><li>LONG: close above the red line → line turns green</li>
<li>SL: the green line, which ratchets up every candle</li><li>Exit: when the line turns red again, or scale out at 1R/2R</li></ul>
<h3>Strengths / weaknesses</h3><p>Clean in trends and trivial to automate. Flips repeatedly in ranges — reduce that with a higher-timeframe Supertrend or an ADX filter.</p>` } },
// ======================================================================
{ id: 'ichimoku', group: 'classic', name: 'Ichimoku Cloud Breakout', type: 'trend',
  candles: [[100.5,101.0,99.8,100.2],100.6,100.1,100.9,101.4,101.0,101.8,102.4,[102.4,104.0,102.3,103.8],{to:108.6,n:8}],
  scenes: [
    [[], 'Ichimoku একটা পুরো সিস্টেম: মেঘ (Kumo) হলো সাপোর্ট/রেজিস্ট্যান্স জোন। দাম মেঘের উপরে = বুলিশ, নিচে = বেয়ারিশ।',
         'Ichimoku is a complete system: the cloud (Kumo) is a support/resistance zone. Price above the cloud = bullish, below = bearish.'],
    [[['bd',[[0,103.5],[4,103.4],[8,103.2],[16,102.9]],[[0,101.9],[4,101.7],[8,101.5],[16,102.0]],P,['মেঘ (Kumo)','Cloud (Kumo)']],['c',0,4]],
      '① দাম মেঘের নিচে — এখনো বেয়ারিশ এলাকা।', '① Price is below the cloud — still bearish territory.', 'setup'],
    [[['c',5,7],['cv',[[0,100.4],[7,101.8]],RD,'Tenkan'],['cv',[[0,100.9],[7,101.4]],B,'Kijun']], '② দাম মেঘের ভেতরে ঢুকলো। Tenkan (দ্রুত) Kijun-এর (ধীর) উপরে গেছে।', '② Price enters the cloud. Tenkan (fast) has crossed above Kijun (slow).'],
    [[['c',8,8,CY]], '③ ক্যান্ডেল মেঘের উপরে ক্লোজ করলো = <b>Kumo breakout</b>।', '③ A candle closes above the cloud = <b>Kumo breakout</b>.', 'cond'],
    [[['p',[['চেকলিস্ট','✔ ক্লোজ মেঘের উপরে','✔ Tenkan > Kijun','✔ সামনের মেঘ সবুজ (Senkou A > B)','✔ Chikou দাম ২৬ ক্যান্ডেল আগের দামের উপরে'],
             ['Checklist','✔ Close above the cloud','✔ Tenkan > Kijun','✔ Future cloud green (Senkou A > B)','✔ Chikou above price 26 bars ago']],'bl']],
      'যত বেশি উপাদান একমত, সংকেত তত শক্তিশালী।', 'The more components agree, the stronger the signal.', 'cond', 4],
    [[['e',8,'L'],['lv',8,103.8,101.6,'L',[1,2]]], '④ LONG এন্ট্রি। SL = Kijun বা মেঘের নিচে।', '④ LONG entry. SL = below Kijun or the cloud.', 'entry', 3.5],
    [[['c',9,16]], '⑤ মেঘ এখন নিচে সাপোর্ট হিসেবে কাজ করছে…', '⑤ The cloud now acts as support below…'],
    [[], 'SHORT: মেঘের নিচে ক্লোজ, Tenkan < Kijun। এক্সিট: দাম Kijun-এর নিচে ক্লোজ করলে।', 'SHORT: close below the cloud, Tenkan < Kijun. Exit: when price closes below Kijun.'],
  ],
  text: {
    bn: `<h3>আইডিয়া</h3><p>জাপানি সাংবাদিক Goichi Hosoda-র তৈরি। পাঁচটা লাইন একসাথে ট্রেন্ড, মোমেন্টাম আর সাপোর্ট/রেজিস্ট্যান্স দেখায়। মেঘের পুরুত্ব = সাপোর্ট কতটা শক্ত।</p>
<h3>উপাদান (ডিফল্ট 9/26/52)</h3><ul><li><b>Tenkan</b> = ৯ ক্যান্ডেলের (high+low)/2 — দ্রুত লাইন</li><li><b>Kijun</b> = ২৬ ক্যান্ডেলের (high+low)/2 — ধীর লাইন</li>
<li><b>Senkou A/B</b> = মেঘের দুই প্রান্ত, ২৬ ক্যান্ডেল সামনে আঁকা</li><li><b>Chikou</b> = বর্তমান ক্লোজ, ২৬ ক্যান্ডেল পেছনে আঁকা</li></ul>
<h3>নিয়ম</h3><ul><li>LONG: ক্লোজ মেঘের উপরে, Tenkan &gt; Kijun, সামনের মেঘ সবুজ</li><li>SL: Kijun বা মেঘের নিচে; এক্সিট: Kijun-এর নিচে ক্লোজ</li></ul>
<h3>কখন ভালো / দুর্বলতা</h3><p>ট্রেন্ড ধরতে খুব নির্ভরযোগ্য, অনেক ফিল্টার একসাথে। পাতলা মেঘ আর সাইডওয়েজ বাজারে দুর্বল; সিগন্যাল তুলনামূলক কম ও দেরিতে আসে।</p>`,
    en: `<h3>Idea</h3><p>Created by Japanese journalist Goichi Hosoda. Five lines show trend, momentum and support/resistance at once. Cloud thickness = how strong the support is.</p>
<h3>Components (default 9/26/52)</h3><ul><li><b>Tenkan</b> = (high+low)/2 over 9 candles — fast line</li><li><b>Kijun</b> = (high+low)/2 over 26 candles — slow line</li>
<li><b>Senkou A/B</b> = the two cloud edges, plotted 26 candles ahead</li><li><b>Chikou</b> = current close, plotted 26 candles back</li></ul>
<h3>Rules</h3><ul><li>LONG: close above the cloud, Tenkan &gt; Kijun, future cloud green</li><li>SL: below Kijun or the cloud; exit: close below Kijun</li></ul>
<h3>Strengths / weaknesses</h3><p>Very reliable for catching trends, with many filters built in. Weak with thin clouds and in sideways markets; signals are fewer and later.</p>` } },
// ======================================================================
{ id: 'rsi2', group: 'classic', name: 'RSI-2 Pullback (Connors)', type: 'reversal',
  candles: [[100,100.8,99.8,100.6],101.3,102.0,102.8,103.5,104.1,103.2,102.4,101.8,[101.8,102.6,101.6,102.4],103.4,104.0],
  scenes: [
    [[], 'Larry Connors-এর বিখ্যাত নিয়ম: বড় আপট্রেন্ডের ভেতরে ২-৩ দিনের তীব্র পতন হলো কেনার সুযোগ। এখানে RSI মাত্র ২ ক্যান্ডেলের।',
         'Larry Connors\' famous rule: a sharp 2–3 candle drop inside a big uptrend is a buying opportunity. Here RSI uses only 2 candles.'],
    [[['c',0,5],['cv',[[0,97.6],[5,98.2]],B,'SMA200'],['cv',[[0,99.8],[5,103.0]],Y,'SMA5']], '① আপট্রেন্ড: দাম SMA 200-এর অনেক উপরে।', '① Uptrend: price is well above SMA 200.', 'setup'],
    [[['c',6,8],['cv',[[5,103.0],[8,102.5]],Y],['t',8,100.9,'RSI(2) = 6',CY]], '② পরপর ৩টা লাল ক্যান্ডেল — RSI(2) ১০-এর নিচে নেমে গেলো = <b>চরম ওভারসোল্ড</b>।',
      '② Three red candles in a row — RSI(2) drops below 10 = <b>extremely oversold</b>.', 'cond'],
    [[['e',8,'L'],['lv',8,101.8,100.3,'L',[1]]], '③ ক্লোজে LONG। আসল নিয়মে কোনো স্টপ নেই; আমরা নিরাপত্তার জন্য 2 ATR স্টপ রাখছি।', '③ LONG at the close. The original rule has no stop; we add a 2 ATR stop for safety.', 'entry', 4],
    [[['c',9,11],['cv',[[8,102.5],[11,103.2]],Y]], '④ এক্সিট নিয়ম: দাম SMA 5-এর উপরে ক্লোজ করলেই বেরিয়ে যাও — সাধারণত ১-৩ ক্যান্ডেলে।', '④ Exit rule: get out as soon as price closes above SMA 5 — usually within 1–3 candles.', 'tp'],
    [[], 'SHORT: দাম SMA 200-এর নিচে আর RSI(2) > 90। ছোট লাভ, কিন্তু জয়ের হার সাধারণত বেশি।', 'SHORT: price below SMA 200 and RSI(2) > 90. Small gains, but typically a high win rate.'],
  ],
  text: {
    bn: `<h3>আইডিয়া</h3><p>স্টক মার্কেটে সবচেয়ে বেশি পরীক্ষিত মিন-রিভার্সন নিয়মগুলোর একটা। বড় ট্রেন্ডের ভেতরে ছোট আতঙ্কের পতন প্রায়ই দ্রুত পূরণ হয়। RSI(2) খুব সংবেদনশীল, তাই অল্প পতনেই চরম মান দেখায়।</p>
<h3>নিয়ম</h3><ul><li>ফিল্টার: ক্লোজ &gt; SMA 200</li><li>LONG: RSI(2) &lt; 10 (কঠোর সংস্করণে &lt; 5)</li>
<li>এক্সিট: ক্লোজ &gt; SMA 5</li><li>আসল সংস্করণে স্টপ নেই — ক্রিপ্টো লেভারেজে অবশ্যই একটা প্রটেক্টিভ স্টপ রাখুন</li></ul>
<h3>কখন ভালো / দুর্বলতা</h3><p>উচ্চ জয়ের হার, ছোট হোল্ডিং সময়। কিন্তু লাভ ছোট আর মাঝে মাঝে বড় লস — বাজার ট্রেন্ড বদলালে "সস্তা" আরও সস্তা হয়। ফি বেশি হলে লাভ খেয়ে ফেলে।</p>`,
    en: `<h3>Idea</h3><p>One of the most tested mean-reversion rules in stocks. Small panic drops inside a big trend are often recovered quickly. RSI(2) is very sensitive, so even a small dip shows an extreme reading.</p>
<h3>Rules</h3><ul><li>Filter: close &gt; SMA 200</li><li>LONG: RSI(2) &lt; 10 (&lt; 5 in the strict version)</li>
<li>Exit: close &gt; SMA 5</li><li>The original has no stop — with crypto leverage, always use a protective stop</li></ul>
<h3>Strengths / weaknesses</h3><p>High win rate, short holding time. But gains are small and occasional losses are large — when the trend changes, "cheap" gets cheaper. High fees eat the edge.</p>` } },
// ======================================================================
{ id: 'rsi-divergence', group: 'classic', name: 'RSI Bullish Divergence', type: 'reversal',
  candles: [[104,104.3,103.0,103.2],102.4,101.6,[101.6,101.8,100.7,101.0],101.8,102.3,101.6,100.9,[100.9,101.2,100.2,100.9],[100.9,102.0,100.8,101.9],{to:106.6,n:7}],
  scenes: [
    [[], 'Divergence = দাম আর মোমেন্টাম উল্টো কথা বলছে। দাম নতুন low করছে, কিন্তু RSI করছে না — বিক্রির চাপ ফুরিয়ে আসছে।',
         'Divergence = price and momentum disagree. Price makes a new low, but RSI does not — selling pressure is running out.'],
    [[['c',0,3],['t',3,100.0,'RSI 24',O]], '① প্রথম low: 100.7, RSI 24।', '① First low: 100.7, RSI 24.', 'setup'],
    [[['c',4,7]], 'ছোট বাউন্স, তারপর আবার পতন…', 'A small bounce, then another drop…'],
    [[['c',8,8],['t',8,99.5,'RSI 33',O],['sg',3,100.7,8,100.2,RD,['দাম: নিচু low ↓','Price: lower low ↓']]],
      '② দাম আরও নিচে নামলো (100.2), কিন্তু RSI এবার 33 — আগের চেয়ে <b>উঁচু</b>!', '② Price makes a lower low (100.2), but RSI is now 33 — <b>higher</b> than before!', 'setup'],
    [[['p',[['বুলিশ ডাইভারজেন্স','দাম:  100.7 → 100.2  (নিচু low)','RSI:  24 → 33  (উঁচু low)','মানে: পতনের গতি কমছে'],
             ['Bullish divergence','Price: 100.7 → 100.2  (lower low)','RSI:  24 → 33  (higher low)','Meaning: the fall is losing momentum']]]],
      'ডাইভারজেন্স একা এন্ট্রি নয় — নিশ্চিতকরণের জন্য অপেক্ষা করি।', 'Divergence alone is not an entry — we wait for confirmation.', 'cond', 4],
    [[['c',9,9,CY]], '③ নিশ্চিতকরণ: শক্তিশালী সবুজ ক্যান্ডেল আগের ক্যান্ডেলের high-এর উপরে ক্লোজ।', '③ Confirmation: a strong green candle closes above the previous candle\'s high.', 'cond'],
    [[['e',9,'L'],['lv',9,101.9,99.9,'L',[1,2]]], '④ LONG এন্ট্রি। SL = নতুন low-এর নিচে।', '④ LONG entry. SL = below the new low.', 'entry', 3.5],
    [[['c',10,16]], '⑤ ডাউনট্রেন্ড ঘুরে যাচ্ছে…', '⑤ The downtrend reverses…'],
    [[], 'বেয়ারিশ ডাইভারজেন্স (SHORT): দাম উঁচু high, কিন্তু RSI নিচু high।', 'Bearish divergence (SHORT): price makes a higher high, but RSI a lower high.'],
  ],
  text: {
    bn: `<h3>আইডিয়া</h3><p>RSI মাপে দাম কত জোরে নড়ছে। দাম নতুন low করলেও RSI যদি আগের চেয়ে উঁচু থাকে, পতনের "জ্বালানি" কমে গেছে। এটা ট্রেন্ড বদলের আগাম সতর্কসংকেত।</p>
<h3>নিয়ম</h3><ul><li>RSI(14)-এ দুটো swing low খুঁজুন: দামে নিচু low, RSI-তে উঁচু low</li><li>প্রথম low-এ RSI ওভারসোল্ড (&lt; 30) হলে ভালো</li>
<li>নিশ্চিতকরণ: সবুজ ক্যান্ডেল আগের high-এর উপরে ক্লোজ, বা ছোট স্ট্রাকচার ভাঙা</li><li>SL: নতুন low-এর নিচে; TP: 1R–2R বা আগের swing high</li></ul>
<h3>কখন ভালো / দুর্বলতা</h3><p>রিভার্সাল আগেভাগে ধরা যায়, ভালো R:R। কিন্তু শক্ত ট্রেন্ডে ডাইভারজেন্স একের পর এক আসতে পারে আর দাম নামতেই থাকে — তাই নিশ্চিতকরণ ছাড়া এন্ট্রি নয়। স্বয়ংক্রিয়ভাবে swing low চিহ্নিত করা একটু জটিল।</p>`,
    en: `<h3>Idea</h3><p>RSI measures how forcefully price moves. If price makes a new low but RSI stays higher than before, the fall has lost its "fuel" — an early warning of a trend change.</p>
<h3>Rules</h3><ul><li>Find two swing lows: lower low in price, higher low in RSI(14)</li><li>Better if RSI was oversold (&lt; 30) at the first low</li>
<li>Confirmation: a green candle closing above the previous high, or a small structure break</li><li>SL: below the new low; TP: 1R–2R or the previous swing high</li></ul>
<h3>Strengths / weaknesses</h3><p>Catches reversals early with good R:R. But in strong trends divergence can repeat while price keeps falling — never enter without confirmation. Detecting swing lows automatically takes some care.</p>` } },
// ======================================================================
{ id: 'fib-golden', group: 'classic', name: 'Fibonacci Golden Zone', type: 'trend',
  candles: [[100,100.6,99.8,100.4],101.3,102.4,103.6,104.7,105.8,105.0,104.1,103.3,[103.3,103.5,102.3,102.6],[102.6,103.6,102.4,103.4],{to:108.6,n:7}],
  scenes: [
    [[], 'একটা শক্ত মুভের পরে দাম সাধারণত তার একটা অংশ ফেরত দেয়। Fibonacci-র <b>0.5–0.618</b> এলাকা ("Golden Zone") থেকে প্রায়ই আবার ট্রেন্ড শুরু হয়।',
         'After a strong move, price usually gives back part of it. The Fibonacci <b>0.5–0.618</b> area (the "Golden Zone") is where trends often resume.'],
    [[['c',0,5]], '① শক্তিশালী ইমপালস: 99.8 থেকে 106.05।', '① A strong impulse: from 99.8 to 106.05.', 'setup'],
    [[['l',0,106.05,'#9d95cc','0% (106.05)','3'],['l',0,103.66,'#9d95cc','0.382','3'],['l',0,99.8,'#9d95cc','100% (99.8)','3'],['z',0,null,102.19,102.93,Y,'Golden Zone 0.5–0.618']],
      '② ইমপালসের low থেকে high পর্যন্ত Fibonacci টানা হলো।', '② Fibonacci is drawn from the impulse low to its high.', 'setup'],
    [[['c',6,9]], '③ পুলব্যাক Golden Zone-এ পৌঁছালো…', '③ The pullback reaches the Golden Zone…'],
    [[['c',10,10,CY]], '④ জোন থেকে সবুজ রিজেকশন ক্যান্ডেল (আগের ক্যান্ডেলকে প্রায় গিলে ফেলেছে) = নিশ্চিতকরণ।', '④ A green rejection candle from the zone (almost engulfing the previous one) = confirmation.', 'cond'],
    [[['e',10,'L'],['lv',10,103.4,101.1,'L',[1,2]]], '⑤ LONG এন্ট্রি। SL = 0.786 লেভেলের নিচে। টার্গেট: আগের high, তারপর এক্সটেনশন।', '⑤ LONG entry. SL = below the 0.786 level. Targets: the previous high, then an extension.', 'entry', 3.5],
    [[['c',11,17]], '⑥ ট্রেন্ড আবার শুরু…', '⑥ The trend resumes…'],
    [[], 'SHORT: পতনের পরে নিচ থেকে Golden Zone-এ ফেরত এসে লাল রিজেকশন। ট্রেন্ড ফিল্টারের সাথে ব্যবহার করলে সবচেয়ে ভালো।', 'SHORT: after a drop, price bounces into the Golden Zone and rejects red. Works best together with a trend filter.'],
  ],
  text: {
    bn: `<h3>আইডিয়া</h3><p>Fibonacci retracement লেভেল (0.382, 0.5, 0.618, 0.786) সারা বিশ্বের ট্রেডাররা দেখে, তাই এগুলো নিজেই নিজের সত্যি হওয়া লেভেল। 0.5–0.618 এলাকায় "স্মার্ট" ক্রেতারা ঢোকে।</p>
<h3>নিয়ম</h3><ul><li>পরিষ্কার ইমপালস চিহ্নিত করুন (যেমন ≥ 3 × ATR, বেশি ভলিউম)</li><li>low থেকে high পর্যন্ত Fibonacci টানুন</li>
<li>LONG: দাম 0.5–0.618 জোনে এসে রিজেকশন বা engulfing ক্যান্ডেল দিলে</li><li>SL: 0.786 লেভেলের নিচে; TP: আগের high (0%) ও −0.272 এক্সটেনশন</li></ul>
<h3>কখন ভালো / দুর্বলতা</h3><p>ট্রেন্ডে ঢোকার চমৎকার দাম আর ভালো R:R। কোন swing থেকে টানা হবে সেটা কিছুটা বিষয়ভিত্তিক — অ্যালগোতে swing চিহ্নিত করার নিয়ম আগে ঠিক করে নিতে হয়।</p>`,
    en: `<h3>Idea</h3><p>Fibonacci retracement levels (0.382, 0.5, 0.618, 0.786) are watched by traders everywhere, which makes them self-fulfilling. Patient buyers step in around 0.5–0.618.</p>
<h3>Rules</h3><ul><li>Identify a clear impulse (e.g. ≥ 3 × ATR with strong volume)</li><li>Draw Fibonacci from its low to its high</li>
<li>LONG: price reaches the 0.5–0.618 zone and prints a rejection or engulfing candle</li><li>SL: below 0.786; TP: the previous high (0%) and the −0.272 extension</li></ul>
<h3>Strengths / weaknesses</h3><p>Excellent entry prices into a trend with good R:R. Choosing the swing is somewhat subjective — an algo needs a fixed swing-detection rule first.</p>` } },
// ======================================================================
{ id: 'inside-bar', group: 'classic', name: 'Inside Bar Breakout', type: 'trend',
  candles: [100,100.9,101.8,[101.8,104.0,101.6,103.7],[103.7,103.9,102.6,102.9],[102.9,103.6,102.5,103.4],[103.4,104.9,103.3,104.7],{to:110,n:7}],
  scenes: [
    [[], 'Inside Bar = একটা ক্যান্ডেল পুরোপুরি আগের বড় ক্যান্ডেলের ("Mother bar") ভেতরে। বাজার দম নিচ্ছে — তারপর বিস্ফোরণ।',
         'Inside bar = a candle that sits completely within the previous big candle (the "mother bar"). The market pauses — then breaks out.'],
    [[['c',0,2]], 'আপট্রেন্ড চলছে…', 'An uptrend is underway…'],
    [[['c',3,3,WH],['z',3,null,101.6,104.0,'#6c64a0',['Mother bar রেঞ্জ','Mother bar range']]], '① বড় সবুজ Mother bar: high 104.0, low 101.6।', '① A big green mother bar: high 104.0, low 101.6.', 'setup'],
    [[['c',4,5,Y]], '② পরের দুটো ক্যান্ডেল পুরোপুরি এর ভেতরে = <b>Inside bars</b>। অস্থিরতা সংকুচিত হচ্ছে।', '② The next two candles stay fully inside it = <b>inside bars</b>. Volatility is compressing.', 'setup'],
    [[['l',3,104.0,Y,['Mother high = ব্রেকআউট লেভেল','Mother high = breakout level'],'6']], 'ব্রেকআউটের দিক আগে থেকে জানি না — ট্রেন্ডের দিকেই নেব।', 'We do not know the breakout direction in advance — we take it with the trend.'],
    [[['c',6,6,CY]], '③ ক্যান্ডেল Mother bar-এর high-এর উপরে ক্লোজ = ব্রেকআউট!', '③ A candle closes above the mother bar high = breakout!', 'cond'],
    [[['e',6,'L'],['lv',6,104.7,102.5,'L',[1,2]]], '④ LONG এন্ট্রি। SL = inside bar-এর low-এর নিচে (টাইট স্টপ, ভালো R:R)।', '④ LONG entry. SL = below the inside bar low (tight stop, good R:R).', 'entry', 3.5],
    [[['c',7,13]], '⑤ জমে থাকা শক্তি বেরিয়ে আসছে…', '⑤ The compressed energy is released…'],
    [[], 'SHORT: ডাউনট্রেন্ডে Mother bar-এর low-এর নিচে ক্লোজ। উল্টো দিকে ভাঙলে (ফেক) বেরিয়ে যান।', 'SHORT: in a downtrend, a close below the mother bar low. If it breaks the other way (fake), get out.'],
  ],
  text: {
    bn: `<h3>আইডিয়া</h3><p>Price action ট্রেডারদের প্রিয় প্যাটার্ন। Inside bar মানে ক্রেতা-বিক্রেতা দুজনেই অপেক্ষা করছে। এই সংকোচনের পরে যেদিকে ভাঙে, সেদিকে প্রায়ই জোরালো মুভ হয়। স্টপ ছোট হয় বলে R:R ভালো।</p>
<h3>নিয়ম</h3><ul><li>Mother bar: বড় ক্যান্ডেল (রেঞ্জ ≥ 1.2 × ATR হলে ভালো)</li><li>Inside bar: high &lt; Mother high এবং low &gt; Mother low (১–৩টা)</li>
<li>LONG: ট্রেন্ড উপরে (যেমন দাম &gt; EMA 50), এবং ক্লোজ &gt; Mother high</li><li>SL: inside bar-এর low (বা Mother low, রক্ষণশীল); TP: 1R–2R</li></ul>
<h3>কখন ভালো / দুর্বলতা</h3><p>নিয়ম খুব পরিষ্কার, কোডে লেখা সহজ, আর ট্রেন্ডের দিকে দারুণ কাজ করে। ছোট টাইমফ্রেমে নয়েজ বেশি — ট্রেন্ড ফিল্টার আর ক্লোজ-ভিত্তিক নিশ্চিতকরণ জরুরি।</p>`,
    en: `<h3>Idea</h3><p>A price-action favourite. An inside bar means buyers and sellers are both waiting. After this compression, the breakout direction often moves strongly. The stop is small, so R:R is good.</p>
<h3>Rules</h3><ul><li>Mother bar: a large candle (range ≥ 1.2 × ATR preferred)</li><li>Inside bar(s): high &lt; mother high and low &gt; mother low (1–3 bars)</li>
<li>LONG: trend up (e.g. price &gt; EMA 50) and close &gt; mother high</li><li>SL: inside bar low (or mother low, conservative); TP: 1R–2R</li></ul>
<h3>Strengths / weaknesses</h3><p>Very clear rules, easy to code, works well with the trend. Low timeframes are noisy — a trend filter and close-based confirmation are essential.</p>` } },
// ======================================================================
{ id: 'range-sr', group: 'classic', name: 'Range Support Bounce', type: 'reversal',
  candles: [[102,103.8,101.8,103.5],[103.5,104.0,102.6,102.8],[102.8,103.0,100.2,100.6],[100.6,101.8,100.1,101.5],[101.5,103.4,101.3,103.2],
    [103.2,103.9,102.9,103.3],[103.3,103.5,101.6,101.8],[101.8,102.0,100.6,100.9],[100.9,101.6,100.1,101.4],{to:104.3,n:6}],
  scenes: [
    [[], 'বাজার বেশিরভাগ সময় ট্রেন্ডে থাকে না, একটা রেঞ্জে ঘোরে। রেঞ্জের নিচে কেনা, উপরে বেচা — সবচেয়ে পুরনো ট্রেডিং কৌশল।',
         'Markets spend most of their time ranging, not trending. Buy at the bottom of the range, sell at the top — the oldest trading idea.'],
    [[['c',0,7]], 'দাম 100 আর 104-এর মধ্যে বারবার ঘুরছে…', 'Price swings between 100 and 104 again and again…'],
    [[['l',0,104.0,RD,['রেজিস্ট্যান্স 104','Resistance 104'],'6'],['l',0,100.1,G,['সাপোর্ট 100','Support 100'],'6'],['l',0,102.05,'#9d95cc',['রেঞ্জের মাঝখান','Range middle'],'3']],
      '① প্রতিটা লেভেল অন্তত ২ বার ছোঁয়া হয়েছে = নিশ্চিত রেঞ্জ।', '① Each level has been touched at least twice = a confirmed range.', 'setup'],
    [[['p',[['রেঞ্জ ফিল্টার','✔ ADX < 20 (ট্রেন্ড নেই)','✔ সাপোর্ট ও রেজিস্ট্যান্স ≥ ২ বার টেস্ট','✔ রেঞ্জ ≥ 3 × ATR (লাভের জায়গা আছে)'],
             ['Range filter','✔ ADX < 20 (no trend)','✔ Support and resistance tested ≥ 2 times','✔ Range ≥ 3 × ATR (room for profit)']]]],
      'ট্রেন্ডিং বাজারে এটা বিপজ্জনক — তাই ADX দিয়ে নিশ্চিত হই যে বাজার সত্যিই রেঞ্জে।', 'This is dangerous in a trend — so ADX confirms the market really is ranging.', 'cond', 4],
    [[['c',8,8,CY]], '② সাপোর্টে লম্বা নিচের wick (hammer) আর সবুজ ক্লোজ = ক্রেতারা লেভেল রক্ষা করছে।', '② A long lower wick (hammer) at support with a green close = buyers defend the level.', 'cond'],
    [[['e',8,'L'],['lv',8,101.4,99.7,'L',[1,1.6]]], '③ LONG এন্ট্রি। SL = সাপোর্টের নিচে। TP1 ≈ রেঞ্জের মাঝখান, TP2 ≈ রেজিস্ট্যান্সের ঠিক নিচে।', '③ LONG entry. SL = below support. TP1 ≈ range middle, TP2 ≈ just under resistance.', 'entry', 4],
    [[['c',9,14]], '④ দাম রেঞ্জের উপরের দিকে যাচ্ছে…', '④ Price travels to the top of the range…'],
    [[], 'SHORT: রেজিস্ট্যান্সে লম্বা উপরের wick আর লাল ক্লোজ। রেঞ্জ ভেঙে গেলে (ক্লোজ বাইরে) এই কৌশল বন্ধ করে ব্রেকআউট কৌশলে যান।',
         'SHORT: a long upper wick and red close at resistance. When the range breaks (close outside), stop this and switch to a breakout strategy.'],
  ],
  text: {
    bn: `<h3>আইডিয়া</h3><p>সাপোর্টে ক্রেতারা আর রেজিস্ট্যান্সে বিক্রেতারা বারবার অর্ডার দেয়। যতক্ষণ রেঞ্জ টিকে আছে, প্রান্ত থেকে মাঝখান/উল্টো প্রান্ত পর্যন্ত ট্রেড করা যায়। ব্রেকআউট স্ট্র্যাটেজির ঠিক বিপরীত মানসিকতা।</p>
<h3>নিয়ম</h3><ul><li>রেঞ্জ: অন্তত ২টা করে high ও low কাছাকাছি লেভেলে, ADX &lt; 20</li><li>LONG: সাপোর্টের কাছে রিজেকশন ক্যান্ডেল (hammer/engulfing), সবুজ ক্লোজ</li>
<li>SL: সাপোর্টের নিচে (≈ 0.5 ATR বাফার)</li><li>TP1: রেঞ্জের মাঝখান; TP2: রেজিস্ট্যান্সের ঠিক আগে</li></ul>
<h3>কখন ভালো / দুর্বলতা</h3><p>শান্ত বাজারে (যেমন উইকেন্ডে বা এশিয়ান সেশনে) ভালো কাজ করে, অনেক সুযোগ দেয়। রেঞ্জ ভাঙলে প্রথম ট্রেডটা লস হয় — তাই স্টপ কখনো সরানো যাবে না।</p>`,
    en: `<h3>Idea</h3><p>Buyers keep defending support and sellers keep defending resistance. While the range holds, you can trade from an edge to the middle or the opposite edge — the exact opposite mindset of a breakout strategy.</p>
<h3>Rules</h3><ul><li>Range: at least two highs and two lows near the same levels, ADX &lt; 20</li><li>LONG: rejection candle (hammer/engulfing) near support, green close</li>
<li>SL: below support (≈ 0.5 ATR buffer)</li><li>TP1: range middle; TP2: just before resistance</li></ul>
<h3>Strengths / weaknesses</h3><p>Works well in quiet markets (weekends, the Asian session) and gives many setups. When the range breaks, the first trade loses — so never move the stop.</p>` } },
);

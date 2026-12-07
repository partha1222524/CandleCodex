/* CandleCodex strategy library.
 * To add a strategy: append one object to STRATEGIES (see README.md for the format).
 * candles: [o,h,l,c] arrays, a bare number (= next close, open = previous close),
 *          or {to: price, n: count} (auto-generated trending run).
 * scenes:  [ops, captionBn, captionEn, sound?, minSeconds?]
 *   ops:   ['c', from, to, highlight]        reveal candles one by one
 *          ['z', i0, i1|null, low, high, color, label]   shaded zone
 *          ['l', i0, price, color, label, dash]           horizontal line
 *          ['t', i, price, text, color]                  text tag
 *          ['p', [bnLines, enLines], 'bl'?]              checklist panel
 *          ['e', i, 'L'|'S']                             entry arrow
 *          ['lv', i, entry, sl, 'L'|'S']                 entry/SL/TP1-3 lines; TP/SL hits are auto-detected
 *          ['cv', [[i,price],...], color, label, dash]   curve (EMA, VWAP, bands)
 *          ['vb', i0, [volumes], highlightFrom]           volume bars
 *   sound: 'setup' | 'cond' | 'entry' | 'tp' | 'sl'
 */
const Y = '#ffcc33', P = '#8b6cff', CY = '#00e5ff', G = '#26d07c', RD = '#ff4d6a', O = '#ff9f43', B = '#6c8cff', WH = '#ffffff';

const COMMON = {
  bn: `<h3>সব স্ট্র্যাটেজির সাধারণ নিয়ম</h3><ul>
<li><b>শুধু বন্ধ ক্যান্ডেল:</b> সিগন্যাল চেক হয় ক্যান্ডেল ক্লোজ হওয়ার পরে — চলমান ক্যান্ডেলে নয়।</li>
<li><b>Anti-chase:</b> লাইভ দাম যদি সিগন্যাল ক্লোজ থেকে 0.65 × ATR-এর বেশি দূরে চলে যায়, এন্ট্রি বাতিল।</li>
<li><b>SL আগেই ভাঙলে বাতিল:</b> লাইভ দাম যদি ইতিমধ্যে স্ট্রাকচারাল SL পার করে, এন্ট্রি নেই।</li>
<li><b>SL:</b> স্ট্রাকচার লেভেল (anchor) থেকে আরও 0.25 × ATR দূরে, তারপর সর্বনিম্ন/সর্বোচ্চ % সীমার মধ্যে রাখা হয়।</li>
<li><b>TP ল্যাডার:</b> R = |এন্ট্রি − SL|। TP1 = 1R, TP2 = 1.9R, TP3 = 3R।</li>
<li><b>স্কোর:</b> প্রতিটা সিগন্যাল একটা কনফিডেন্স স্কোর পায় (ভলিউম, buy pressure, BTC/15m ট্রেন্ড, R:R, ফান্ডিং দেখে)। একসাথে কয়েকটা সিগন্যাল এলে বেশি স্কোরেরটা জেতে।</li></ul>`,
  en: `<h3>Rules shared by every strategy</h3><ul>
<li><b>Closed candles only:</b> signals are evaluated after the candle closes, never on the live candle.</li>
<li><b>Anti-chase:</b> if live price has already run more than 0.65 × ATR past the signal close, the entry is skipped.</li>
<li><b>Skip if SL already breached:</b> no entry when live price is already beyond the structural stop.</li>
<li><b>SL:</b> structural anchor plus a 0.25 × ATR buffer, then clamped to the configured min/max %.</li>
<li><b>TP ladder:</b> R = |entry − SL|. TP1 = 1R, TP2 = 1.9R, TP3 = 3R.</li>
<li><b>Score:</b> every signal gets a confidence score (volume, buy pressure, BTC/15m trend, R:R, funding). When several fire at once, the highest score wins.</li></ul>`
};

const STRATEGIES = [
// ======================================================================
{ id: 'smc-fvg', name: 'SMC FVG + Order Block', type: 'trend',
  candles: [[100,101,99.2,100.5],[100.5,101.2,99.8,100.2],[100.2,100.6,99.4,99.7],[99.8,103.2,99.7,103.0],[102.9,104,101.6,103.7],
    [103.7,104.3,103.2,104.0],[104,104.2,102.8,103.1],[103.1,103.3,102.0,102.3],[102.2,102.6,101.2,102.5],{to:113,n:7}],
  scenes: [
    [[], 'SMC = Smart Money Concept। আমরা খুঁজি বড় প্লেয়ারদের পায়ের ছাপ: <b>Order Block</b> + <b>Fair Value Gap</b>, তারপর দাম ফিরে এলে এন্ট্রি।',
         'SMC = Smart Money Concept. We look for the footprints of big players: an <b>Order Block</b> + a <b>Fair Value Gap</b>, then enter when price comes back.'],
    [[['c',0,1]], 'প্রথমে সাধারণ কিছু ক্যান্ডেল…', 'First, a few ordinary candles…'],
    [[['c',2,2,Y],['z',2,null,99.4,100.6,Y,['অর্ডার ব্লক','ORDER BLOCK']]],
      '① বড় ঊর্ধ্বমুখী ধাক্কার ঠিক আগের <b>শেষ লাল ক্যান্ডেল</b> = Order Block। এখানে বড় প্লেয়াররা অর্ডার বসিয়েছিল।',
      '① The <b>last red candle</b> right before a strong push up = Order Block. Big players placed orders here.', 'setup'],
    [[['c',3,3,WH]], '② <b>Displacement</b>: বিশাল সবুজ ক্যান্ডেল, বডি ≥ 0.8 × ATR।', '② <b>Displacement</b>: a huge green candle, body ≥ 0.8 × ATR.'],
    [[['c',4,4],['z',2,null,100.6,101.6,P,'FVG'],['l',2,101.1,P,'mid','3']],
      '③ ৩-ক্যান্ডেল প্যাটার্ন: ক্যান্ডেল-৩ এর LOW (101.6) > ক্যান্ডেল-১ এর HIGH (100.6)। মাঝের ফাঁকা জায়গা = <b>Bullish FVG</b>।',
      '③ 3-candle pattern: candle 3 LOW (101.6) > candle 1 HIGH (100.6). The empty gap between = <b>Bullish FVG</b>.', 'setup'],
    [[['p',[['ফিল্টার চেক','✔ 15m ট্রেন্ড = BULLISH','✔ Volume ratio ≥ 0.70','✔ জোন অন্তত ২ ক্যান্ডেল পুরনো','✔ জোন fresh — কেউ mid ছোঁয়নি'],
             ['Filter check','✔ 15m trend = BULLISH','✔ Volume ratio ≥ 0.70','✔ Zone is at least 2 candles old','✔ Zone is fresh — mid not touched yet']]]],
      'এন্ট্রির আগে শর্ত: বড় টাইমফ্রেম বুলিশ, ভলিউম যথেষ্ট, এবং FVG এখনো অব্যবহৃত (unmitigated)।',
      'Before entry: higher timeframe bullish, enough volume, and the FVG still unmitigated.', 'cond', 4],
    [[['c',5,7]], '④ দাম উপরে গিয়ে আবার নামছে (pullback)। আমরা তাড়া করি না — অপেক্ষা করি।', '④ Price rallies and pulls back. We do not chase — we wait.'],
    [[['c',8,8,CY]], '⑤ সিগন্যাল ক্যান্ডেল: wick দিয়ে FVG-তে ঢুকলো, কিন্তু সবুজ হয়ে জোনের উপরে ক্লোজ = <b>Rejection</b>। Buy pressure ≥ 54%।',
      '⑤ Signal candle: wicks into the FVG but closes green above the zone = <b>Rejection</b>. Buy pressure ≥ 54%.', 'cond'],
    [[['e',8,'L'],['lv',8,102.5,99.2,'L']], '⑥ LONG এন্ট্রি। SL = OB / ক্যান্ডেল low-এর নিচে (0.25 ATR বাফার)। TP = 1R, 1.9R, 3R।',
      '⑥ LONG entry. SL = below the OB / candle low (0.25 ATR buffer). TPs = 1R, 1.9R, 3R.', 'entry', 4],
    [[['c',9,15]], '⑦ দাম জোন থেকে উপরে ছুটছে — প্রতিটা TP হিট হলে শব্দ শুনবেন।', '⑦ Price launches from the zone — you will hear each TP hit.'],
    [[], 'SHORT হলো আয়না: Bearish FVG + শেষ সবুজ OB, 15m BEARISH, উপরে wick দিয়ে rejection, buy pressure ≤ 46%।',
         'SHORT is the mirror: Bearish FVG + last green OB, 15m BEARISH, upper-wick rejection, buy pressure ≤ 46%.'],
  ],
  text: {
    bn: `<h3>আইডিয়া</h3><p>বড় প্রতিষ্ঠান (smart money) যখন জোরে কেনে, দাম এত দ্রুত ওঠে যে চার্টে একটা "ফাঁকা জায়গা" থাকে — <b>Fair Value Gap (FVG)</b>। দাম প্রায়ই সেই ফাঁক পূরণ করতে ফিরে আসে, আর সেখান থেকে আবার আসল দিকে যায়। ধাক্কার আগের শেষ উল্টো রঙের ক্যান্ডেলটা হলো <b>Order Block (OB)</b>।</p>
<h3>জোন খোঁজা</h3><ul><li>শেষ ২৪টি ক্যান্ডেলে ৩-ক্যান্ডেল প্যাটার্ন: মাঝেরটা সবুজ, বডি ≥ 0.8 × ATR, এবং ক্যান্ডেল-৩ এর low &gt; ক্যান্ডেল-১ এর high।</li>
<li>OB = ধাক্কার আগের ৩ ক্যান্ডেলের মধ্যে শেষ লাল ক্যান্ডেল।</li><li>জোন <b>fresh</b> হতে হবে: পরের কোনো ক্যান্ডেল mid ছোঁয়নি বা জোনের নিচে ক্লোজ করেনি। বয়স ≥ ২ ক্যান্ডেল।</li></ul>
<h3>এন্ট্রি (LONG)</h3><ul><li>15m ট্রেন্ড BULLISH, volume ratio ≥ 0.70</li><li>সিগন্যাল ক্যান্ডেলের low জোনে ঢুকেছে (জোনের নিচে 0.25 ATR-এর বেশি নয়)</li>
<li>সবুজ ক্লোজ এবং: (জোনের উপরে ক্লোজ ও বডি ≥ 35%) <i>অথবা</i> (নিচের wick ≥ 35% ও ক্লোজ ≥ mid)</li><li>Buy pressure ≥ 54%</li></ul>
<h3>এক্সিট</h3><p>SL = ক্যান্ডেল low ও OB low-এর মধ্যে নিচেরটা − 0.25 ATR। দাম OB পর্যন্তও নামলে স্কোর বেশি (37 বনাম 35)।</p>`,
    en: `<h3>Idea</h3><p>When institutions buy aggressively, price moves so fast it leaves an "empty" area on the chart — a <b>Fair Value Gap (FVG)</b>. Price often returns to fill it and then continues in the original direction. The last opposite-colored candle before the push is the <b>Order Block (OB)</b>.</p>
<h3>Finding the zone</h3><ul><li>In the last 24 candles, a 3-candle pattern: middle candle green with body ≥ 0.8 × ATR, and candle 3 low &gt; candle 1 high.</li>
<li>OB = the last red candle within 3 bars before the displacement.</li><li>The zone must be <b>fresh</b>: no later candle touched its midpoint or closed below it. Age ≥ 2 candles.</li></ul>
<h3>Entry (LONG)</h3><ul><li>15m trend BULLISH, volume ratio ≥ 0.70</li><li>Signal candle low dips into the zone (no more than 0.25 ATR below it)</li>
<li>Green close and either (close above zone with body ≥ 35%) <i>or</i> (lower wick ≥ 35% and close ≥ mid)</li><li>Buy pressure ≥ 54%</li></ul>
<h3>Exit</h3><p>SL = lower of candle low and OB low − 0.25 ATR. Reaching into the OB itself scores higher (37 vs 35).</p>` } },
// ======================================================================
{ id: 'smc-choch', name: 'SMC CHoCH + Liquidity', type: 'reversal',
  candles: [[104,104.5,103.2,103.4],[103.4,103.8,102.4,102.6],[102.6,103.2,101.8,102.9],[102.9,103.1,101.6,101.8],[101.8,102.2,100.6,100.9],
    [100.9,101.8,100.0,101.5],[101.5,102.3,101.1,102.0],[102.0,102.4,101.0,101.3],[101.3,101.7,100.4,100.7],[100.7,101.4,100.3,101.1],
    [101.1,101.6,100.5,100.7],[100.7,100.9,99.3,99.6],[99.6,100.6,99.4,100.4],[100.4,101.2,100.1,100.6],[100.6,101.0,100.2,100.5],
    [100.5,102.3,100.4,102.1],{to:111.8,n:9}],
  scenes: [
    [[], 'CHoCH = Change of Character (ট্রেন্ডের চরিত্র বদল)। আইডিয়া: আগে নিচের Stop-loss গুলো ঝেড়ে নেওয়া, তারপর উল্টো দিকে ঘুরে যাওয়া।',
         'CHoCH = Change of Character. The idea: first sweep the stop-losses below, then reverse the other way.'],
    [[['c',0,9]], 'দাম নামছে — বিক্রেতারা নিয়ন্ত্রণে…', 'Price is falling — sellers are in control…'],
    [[['z',0,9,99.9,104.6,'#6c64a0'],['l',0,100.0,Y,['আগের ১৫ ক্যান্ডেলের low = 100.0 (Liquidity)','prior 15-bar low = 100.0 (Liquidity)'],'6']],
      '① আগের ১৫ ক্যান্ডেলের সবচেয়ে নিচের দাম। এর ঠিক নিচে অনেকের Stop-loss জমে থাকে = <b>Liquidity পুল</b>।',
      '① The lowest low of the prior 15 candles. Many stop-losses sit just below it = a <b>liquidity pool</b>.', 'setup'],
    [[['c',10,11,Y],['t',11,98.8,'SWEEP!',Y]], '② <b>Liquidity Sweep</b>: দাম 100-এর নিচে 99.3 পর্যন্ত নেমে সবার Stop-loss তুলে নিলো — কিন্তু টিকলো না।',
      '② <b>Liquidity sweep</b>: price dips to 99.3, below 100, triggering everyone\'s stops — but cannot stay there.', 'setup'],
    [[['c',12,14]], 'দাম আবার উপরে ফিরছে…', 'Price climbs back…'],
    [[['z',10,14,99.2,101.7,P],['l',10,101.6,'#b9a6ff','micro swing high = 101.6','4']],
      '③ সাম্প্রতিক ৫ ক্যান্ডেলের সর্বোচ্চ দাম (micro swing high)। এটা ভাঙাই হবে CHoCH।',
      '③ The highest high of the last 5 candles (micro swing high). Breaking it = CHoCH.'],
    [[['p',[['ফিল্টার চেক','✔ ADX < 28 (খুব শক্ত ট্রেন্ড নয়)','✔ Volume ratio ≥ 0.90','✔ Sweep হয়েছে','ⓘ 15m ট্রেন্ড ফিল্টার নেই — reversal'],
             ['Filter check','✔ ADX < 28 (trend not too strong)','✔ Volume ratio ≥ 0.90','✔ A sweep happened','ⓘ No 15m trend filter — reversal']]]],
      'এটা reversal স্ট্র্যাটেজি, তাই শক্তিশালী ট্রেন্ডে (ADX ≥ 28) চলে না — পড়ন্ত ছুরি ধরা নয়।',
      'This is a reversal strategy, so it is blocked in strong trends (ADX ≥ 28) — no catching falling knives.', 'cond', 4],
    [[['c',15,15,CY],['t',15,102.9,'CHoCH ↑',CY]], '④ সবুজ ক্যান্ডেল 101.6-এর উপরে ক্লোজ। বডি ≥ 30%, উপরের wick < 45%, buy pressure ≥ 55% → চরিত্র বদল নিশ্চিত!',
      '④ Green candle closes above 101.6. Body ≥ 30%, upper wick < 45%, buy pressure ≥ 55% → change of character confirmed!', 'cond'],
    [[['e',15,'L'],['lv',15,102.1,99.0,'L']], '⑤ LONG এন্ট্রি। SL = sweep-এর সর্বনিম্ন দাম (99.3)-এর নিচে।', '⑤ LONG entry. SL = below the sweep low (99.3).', 'entry', 3.5],
    [[['c',16,24]], '⑥ নতুন আপট্রেন্ড শুরু…', '⑥ A new uptrend begins…'],
    [[], 'SHORT হলো আয়না: আগের high-এর উপরে sweep, তারপর লাল ক্যান্ডেল micro swing low-এর নিচে ক্লোজ, buy pressure ≤ 45%।',
         'SHORT mirror: sweep above the prior high, then a red candle closes below the micro swing low, buy pressure ≤ 45%.'],
  ],
  text: {
    bn: `<h3>আইডিয়া</h3><p>বড় প্লেয়াররা বড় অর্ডার ভরতে liquidity খোঁজে — যা থাকে সবার Stop-loss-এ। দাম প্রথমে পরিচিত low ভেঙে stop তুলে নেয় (<b>sweep</b>), তারপর ঘুরে সাম্প্রতিক high ভাঙে (<b>CHoCH</b>)। এটা ট্রেন্ড বদলের সংকেত।</p>
<h3>শর্ত (LONG)</h3><ul><li>ADX &lt; 28, volume ratio ≥ 0.90</li><li>শেষ ৫ ক্যান্ডেলের low &lt; তার আগের ১৫ ক্যান্ডেলের low (sweep)</li>
<li>সিগন্যাল ক্যান্ডেল সবুজ, ক্লোজ &gt; শেষ ৫ ক্যান্ডেলের high এবং &gt; আগের low</li><li>বডি ≥ 30% অথবা নিচের wick ≥ 35%; উপরের wick &lt; 45%</li><li>Buy pressure ≥ 55%</li></ul>
<h3>এক্সিট</h3><p>SL = sweep low (micro swing low) − 0.25 ATR। Reversal মোডে স্কোর করা হয়।</p>`,
    en: `<h3>Idea</h3><p>Big players need liquidity to fill large orders — and liquidity sits in everyone's stop-losses. Price first breaks an obvious low to trigger those stops (<b>sweep</b>), then turns and breaks the recent high (<b>CHoCH</b>), signalling a trend change.</p>
<h3>Conditions (LONG)</h3><ul><li>ADX &lt; 28, volume ratio ≥ 0.90</li><li>Low of the last 5 candles &lt; low of the 15 candles before them (sweep)</li>
<li>Signal candle green, close &gt; high of the last 5 candles and &gt; the prior low</li><li>Body ≥ 30% or lower wick ≥ 35%; upper wick &lt; 45%</li><li>Buy pressure ≥ 55%</li></ul>
<h3>Exit</h3><p>SL = sweep low (micro swing low) − 0.25 ATR. Scored in reversal mode.</p>` } },
// ======================================================================
{ id: 'bos-retest', name: 'BOS + Retest', type: 'trend',
  candles: [[100.5,101.4,100.0,101.2],[101.2,102.0,100.9,101.1],[101.1,101.5,100.2,100.4],[100.4,101.2,100.1,101.0],[101.0,101.9,100.8,101.6],
    [101.6,101.9,100.9,101.0],[101.0,101.3,100.3,100.6],[100.6,101.7,100.5,101.5],[101.5,102.8,101.4,102.6],[102.6,103.3,102.05,103.1],{to:108.4,n:9}],
  scenes: [
    [[], 'BOS = Break of Structure। রেজিস্ট্যান্স ভাঙার পরে দাম যখন সেটাকে আবার ছুঁয়ে <b>সাপোর্ট</b> হিসেবে মেনে নেয় — তখন এন্ট্রি।',
         'BOS = Break of Structure. After resistance breaks, price comes back to touch it and accepts it as <b>support</b> — that is the entry.'],
    [[['c',0,7]], 'দাম একটা রেঞ্জে আটকে আছে…', 'Price is stuck in a range…'],
    [[['l',0,102.0,Y,['আগের ২০ ক্যান্ডেলের high = 102.0','prior 20-bar high = 102.0'],'6']], '① আগের ২০ ক্যান্ডেলের সর্বোচ্চ দাম = রেজিস্ট্যান্স।', '① The highest high of the prior 20 candles = resistance.', 'setup'],
    [[['c',8,8,WH],['t',8,103.3,'BOS ↑',WH]], '② <b>Break of Structure</b>: আগের ক্যান্ডেল 102.0-এর উপরে ক্লোজ করলো।', '② <b>Break of Structure</b>: the previous candle closes above 102.0.', 'setup'],
    [[['c',9,9,CY]], '③ <b>Retest</b>: পরের ক্যান্ডেলের low আবার 102.0 ছুঁয়ে গেলো (0.25%-এর মধ্যে), কিন্তু উপরে সবুজ ক্লোজ — পুরনো রেজিস্ট্যান্স এখন সাপোর্ট!',
      '③ <b>Retest</b>: the next candle low touches 102.0 again (within 0.25%) but closes green above — old resistance is now support!', 'cond'],
    [[['p',[['ফিল্টার চেক','✔ বডি ≥ 28% বা নিচের wick ≥ 32%','✔ উপরের wick < 45%','✔ Buy pressure ≥ 50%, Volume ≥ 0.75','✔ 15m ট্রেন্ড BEARISH নয়'],
             ['Filter check','✔ Body ≥ 28% or lower wick ≥ 32%','✔ Upper wick < 45%','✔ Buy pressure ≥ 50%, volume ≥ 0.75','✔ 15m trend is not BEARISH']],'bl']],
      'Retest খুব গভীর হলে চলবে না: low সর্বোচ্চ 0.40 ATR পর্যন্ত লেভেলের নিচে যেতে পারে।', 'The retest must not be too deep: the low may go at most 0.40 ATR below the level.', 'cond', 4],
    [[['e',9,'L'],['lv',9,103.1,101.6,'L']], '④ LONG এন্ট্রি। SL = ব্রেক লেভেল / ক্যান্ডেল low-এর নিচে।', '④ LONG entry. SL = below the break level / candle low.', 'entry', 3.5],
    [[['c',10,18]], '⑤ ব্রেকআউট চলতে থাকে…', '⑤ The breakout continues…'],
    [[], 'SHORT: আগের ২০ ক্যান্ডেলের low-এর নিচে ক্লোজ, তারপর নিচ থেকে retest করে লাল ক্লোজ, 15m BULLISH নয়।', 'SHORT: close below the prior 20-bar low, then a retest from below with a red close, 15m not BULLISH.'],
  ],
  text: {
    bn: `<h3>আইডিয়া</h3><p>একটা লেভেল ভাঙলেই এন্ট্রি নিলে প্রায়ই ফেক ব্রেকআউটে ধরা খেতে হয়। তাই আমরা অপেক্ষা করি: ভাঙা লেভেলে দাম ফিরে এসে <b>সেখান থেকে বাউন্স</b> করলো কিনা। করলে বোঝা যায় ব্রেকআউটটা আসল।</p>
<h3>শর্ত (LONG)</h3><ul><li>আগের ক্যান্ডেলের ক্লোজ &gt; আগের ২০ ক্যান্ডেলের high (BOS)</li><li>সিগন্যাল ক্যান্ডেলের low ≤ সেই high × 1.0025 (retest), এবং ক্লোজ তার উপরে</li>
<li>Low সেই লেভেলের নিচে 0.40 ATR-এর বেশি নয়</li><li>সবুজ ক্লোজ, বডি ≥ 28% বা নিচের wick ≥ 32%, উপরের wick &lt; 45%</li><li>Buy pressure ≥ 50%, volume ratio ≥ 0.75, 15m BEARISH নয়</li></ul>
<h3>এক্সিট</h3><p>SL = ক্যান্ডেল low ও ব্রেক লেভেলের মধ্যে নিচেরটা − 0.25 ATR।</p>`,
    en: `<h3>Idea</h3><p>Entering the moment a level breaks often means getting caught in a fakeout. So we wait: does price come back to the broken level and <b>bounce from it</b>? If yes, the breakout is real.</p>
<h3>Conditions (LONG)</h3><ul><li>Previous candle close &gt; high of the prior 20 candles (BOS)</li><li>Signal candle low ≤ that high × 1.0025 (retest) and close above it</li>
<li>Low no more than 0.40 ATR below the level</li><li>Green close, body ≥ 28% or lower wick ≥ 32%, upper wick &lt; 45%</li><li>Buy pressure ≥ 50%, volume ratio ≥ 0.75, 15m not BEARISH</li></ul>
<h3>Exit</h3><p>SL = lower of candle low and the break level − 0.25 ATR.</p>` } },
// ======================================================================
{ id: 'liquidity-sweep', name: 'Liquidity Sweep', type: 'reversal',
  candles: [[102,102.8,101.4,102.5],[102.5,103.0,101.6,101.8],[101.8,102.2,100.0,100.5],[100.5,101.6,100.3,101.4],[101.4,102.6,101.2,102.3],
    [102.3,102.7,101.3,101.5],[101.5,101.9,100.5,100.8],[100.8,101.5,100.4,101.2],[101.2,101.4,100.3,100.6],[100.6,101.3,98.9,101.1],{to:109.2,n:9}],
  scenes: [
    [[], 'Liquidity Sweep = <b>Stop hunt</b>। একটা মাত্র ক্যান্ডেল low-এর নিচে লম্বা wick দিয়ে stop তুলে নিয়ে আবার উপরে ক্লোজ করে।',
         'Liquidity Sweep = a <b>stop hunt</b>. A single candle spikes a long wick below the low to grab stops, then closes back above.'],
    [[['c',0,8]], 'রেঞ্জের ভেতরে দাম ঘোরাফেরা করছে…', 'Price ranges back and forth…'],
    [[['l',0,100.0,Y,['আগের ১৫ ক্যান্ডেলের low = 100.0','prior 15-bar low = 100.0'],'6']], '① সবাই দেখছে এই low — এর নিচে Stop-loss জমা।', '① Everyone sees this low — stops pile up beneath it.', 'setup'],
    [[['c',9,9,CY],['t',9,98.4,'STOP HUNT',Y]], '② এক ক্যান্ডেলে 98.9 পর্যন্ত নেমে stop তুলে নিলো, তারপর 100-এর উপরে ক্লোজ। নিচের wick ≥ 42%!',
      '② In one candle price dips to 98.9, takes the stops, then closes back above 100. Lower wick ≥ 42%!', 'cond'],
    [[['p',[['ফিল্টার চেক','✔ ADX < 26 (রেঞ্জিং বাজার)','✔ Volume ratio ≥ 1.1','✔ বডি ≥ 8% (doji নয়)','✔ Buy pressure ≥ 50%'],
             ['Filter check','✔ ADX < 26 (ranging market)','✔ Volume ratio ≥ 1.1','✔ Body ≥ 8% (not a doji)','✔ Buy pressure ≥ 50%']]]],
      'ক্যান্ডেল সবুজ হবে, অথবা অন্তত low-এর উপরে 0.15 ATR দূরে ক্লোজ করবে।', 'The candle must be green, or at least close 0.15 ATR above the low.', 'cond', 4],
    [[['e',9,'L'],['lv',9,101.1,98.6,'L']], '③ LONG এন্ট্রি। SL = wick-এর একদম নিচের দামের নিচে।', '③ LONG entry. SL = below the very tip of the wick.', 'entry', 3.5],
    [[['c',10,18]], '④ ফাঁদে পড়া বিক্রেতারা বেরিয়ে যাচ্ছে, দাম উঠছে…', '④ Trapped sellers exit and price rises…'],
    [[], 'SHORT: আগের ১৫ ক্যান্ডেলের high-এর উপরে wick, নিচে ক্লোজ, উপরের wick ≥ 42%, buy pressure ≤ 50%।', 'SHORT: wick above the prior 15-bar high, close back below, upper wick ≥ 42%, buy pressure ≤ 50%.'],
  ],
  text: {
    bn: `<h3>আইডিয়া</h3><p>CHoCH-এর মতোই stop hunt, কিন্তু অনেক দ্রুত: <b>একটা মাত্র ক্যান্ডেলেই</b> sweep আর reclaim হয়ে যায়। CHoCH-এর মতো সাম্প্রতিক high ভাঙার অপেক্ষা নেই।</p>
<h3>শর্ত (LONG)</h3><ul><li>ADX &lt; 26, volume ratio ≥ 1.1</li><li>ক্যান্ডেলের low &lt; আগের ১৫ ক্যান্ডেলের low, কিন্তু ক্লোজ তার উপরে</li>
<li>নিচের wick ≥ 42%, বডি ≥ 8%</li><li>সবুজ ক্লোজ অথবা low থেকে ক্লোজ ≥ 0.15 ATR উপরে</li><li>Buy pressure ≥ 50%</li></ul>
<h3>এক্সিট</h3><p>SL = ক্যান্ডেলের low − 0.25 ATR।</p>`,
    en: `<h3>Idea</h3><p>A stop hunt like CHoCH, but much faster: the sweep and reclaim happen <b>within a single candle</b>. There is no wait for a recent high to break.</p>
<h3>Conditions (LONG)</h3><ul><li>ADX &lt; 26, volume ratio ≥ 1.1</li><li>Candle low &lt; low of the prior 15 candles, but close above it</li>
<li>Lower wick ≥ 42%, body ≥ 8%</li><li>Green close, or close ≥ 0.15 ATR above that low</li><li>Buy pressure ≥ 50%</li></ul>
<h3>Exit</h3><p>SL = candle low − 0.25 ATR.</p>` } },
// ======================================================================
{ id: 'mtf-pullback', name: 'MTF Trend Pullback', type: 'trend',
  candles: [[99.6,100.4,99.4,100.2],100.9,101.7,102.6,103.2,104.1,105.0,105.8,105.2,104.6,[104.6,105.6,104.1,105.4],{to:111.4,n:9}],
  scenes: [
    [[], 'MTF = Multi-TimeFrame। বড় ট্রেন্ডের দিকে, ছোট পুলব্যাকে কেনা — "ট্রেন্ড তোমার বন্ধু"।', 'MTF = Multi-TimeFrame. Buy small pullbacks in the direction of the bigger trend — "the trend is your friend".'],
    [[['c',0,7],['cv',[[0,99.0],[4,101.4],[7,103.4]],Y,'EMA21'],['cv',[[0,98.2],[4,99.9],[7,101.6]],O,'EMA50'],['cv',[[0,96.8],[7,98.2]],B,'EMA200']],
      '① শক্ত আপট্রেন্ড: দাম > EMA200, এবং EMA21 > EMA50।', '① Strong uptrend: price > EMA200, and EMA21 > EMA50.', 'setup'],
    [[['p',[['বড় ছবি','✔ 15m ট্রেন্ড = BULLISH','✔ 5m: ক্লোজ > EMA200','✔ 5m: EMA21 > EMA50','✔ অতিরিক্ত ওভারবট নয় (RSI গার্ড)'],
             ['Big picture','✔ 15m trend = BULLISH','✔ 5m: close > EMA200','✔ 5m: EMA21 > EMA50','✔ Not overextended (RSI guard)']],'bl']],
      '15 মিনিট আর 5 মিনিট দুটোই একই দিকে — তাই "Multi-TimeFrame"।', 'Both the 15-minute and 5-minute charts agree — hence "Multi-TimeFrame".', 'cond', 4],
    [[['c',8,9],['cv',[[7,103.4],[9,104.2]],Y]], '② দাম একটু নামছে — EMA21-এর দিকে পুলব্যাক।', '② Price dips — a pullback toward EMA21.'],
    [[['c',10,10,CY],['cv',[[9,104.2],[10,104.4]],Y],['t',10,103.5,'EMA21 touch',Y]],
      '③ সিগন্যাল: low EMA21 ছুঁয়েছে, কিন্তু সবুজ হয়ে EMA21-এর উপরে ক্লোজ। বডি ≥ 25% বা নিচের wick ≥ 30%।',
      '③ Signal: the low touches EMA21 but the candle closes green above it. Body ≥ 25% or lower wick ≥ 30%.', 'cond'],
    [[['e',10,'L'],['lv',10,105.4,103.6,'L']], '④ LONG এন্ট্রি। SL = পুলব্যাকের সর্বনিম্ন দামের নিচে।', '④ LONG entry. SL = below the pullback low.', 'entry', 3.5],
    [[['c',11,19],['cv',[[10,104.4],[14,106.4],[19,109.6]],Y]], '⑤ ট্রেন্ড আবার চলতে শুরু করলো…', '⑤ The trend resumes…'],
    [[], 'SHORT: 15m BEARISH, দাম < EMA200, EMA21 < EMA50, high EMA21 ছুঁয়ে লাল ক্লোজ EMA21-এর নিচে।', 'SHORT: 15m BEARISH, price < EMA200, EMA21 < EMA50, high tags EMA21 and closes red below it.'],
  ],
  text: {
    bn: `<h3>আইডিয়া</h3><p>সবচেয়ে ক্লাসিক এবং নির্ভরযোগ্য ধারণা: ট্রেন্ড চলছে, দাম একটু বিশ্রাম নিতে EMA21-এ ফিরে এলো, সেখান থেকে কেনা। আমরা ট্রেন্ডের বিরুদ্ধে যাই না, শুধু ভালো দামে ঢুকি।</p>
<h3>শর্ত (LONG)</h3><ul><li>15m ট্রেন্ড BULLISH; 5m-এ ক্লোজ &gt; EMA200 এবং EMA21 &gt; EMA50</li><li>আগের বা বর্তমান ক্যান্ডেলের low EMA21 ছুঁয়েছে (≈0.35% সহনশীলতা)</li>
<li>ক্লোজ &gt; EMA21 এবং ≥ EMA50, এবং EMA21 থেকে 1.5 ATR-এর বেশি দূরে নয়</li><li>সবুজ, বডি ≥ 25% বা নিচের wick ≥ 30%, উপরের wick &lt; 50%</li><li>Buy pressure ≥ 46%</li>
<li><b>Exhaustion গার্ড:</b> 15m/5m RSI খুব বেশি বা দাম 15m EMA21 থেকে অনেক দূরে থাকলে বাদ — টপ তাড়া করা নয়।</li></ul>
<h3>এক্সিট</h3><p>SL = আগের ও বর্তমান ক্যান্ডেলের low-এর মধ্যে নিচেরটা − 0.25 ATR।</p>`,
    en: `<h3>Idea</h3><p>The most classic and reliable idea: a trend is running, price rests back to EMA21, and we buy there. We never fight the trend — we just get a better price.</p>
<h3>Conditions (LONG)</h3><ul><li>15m trend BULLISH; on 5m close &gt; EMA200 and EMA21 &gt; EMA50</li><li>Previous or current candle low touched EMA21 (≈0.35% tolerance)</li>
<li>Close &gt; EMA21 and ≥ EMA50, and within 1.5 ATR of EMA21</li><li>Green, body ≥ 25% or lower wick ≥ 30%, upper wick &lt; 50%</li><li>Buy pressure ≥ 46%</li>
<li><b>Exhaustion guard:</b> skipped if 15m/5m RSI is stretched or price is far above the 15m EMA21 — no chasing tops.</li></ul>
<h3>Exit</h3><p>SL = lower of the previous and current candle lows − 0.25 ATR.</p>` } },
// ======================================================================
{ id: 'squeeze', name: 'Volatility Squeeze Expansion', type: 'trend',
  candles: [[100,101.6,99.6,101.2],[101.2,102.4,100.7,100.9],[100.9,102.9,100.6,102.6],[102.6,103.2,101.4,101.7],[101.7,102.3,101.6,102.1],
    [102.1,102.4,101.8,101.9],[101.9,102.3,101.7,102.2],[102.2,102.4,101.8,102.0],[102.0,102.3,101.7,101.9],[101.9,102.3,101.8,102.2],
    [102.2,103.9,102.1,103.7],{to:111.3,n:9}],
  scenes: [
    [[], 'বাজার যখন চুপচাপ হয়ে যায়, তার পরেই সাধারণত বড় মুভ আসে। <b>Squeeze</b> = Bollinger Band সংকুচিত, <b>Expansion</b> = বিস্ফোরণ।',
         'When the market goes quiet, a big move usually follows. <b>Squeeze</b> = Bollinger Bands contract, <b>Expansion</b> = the breakout.'],
    [[['c',0,3],['cv',[[0,104.2],[3,104.0]],P,null,'5'],['cv',[[0,99.0],[3,99.4]],P,null,'5']], 'স্বাভাবিক ওঠানামা, Bollinger Band চওড়া…', 'Normal swings, wide Bollinger Bands…'],
    [[['c',4,9],['cv',[[3,104.0],[5,103.0],[9,102.7]],P,'BB upper','5'],['cv',[[3,99.4],[5,101.0],[9,101.4]],P,'BB lower','5']],
      '① ক্যান্ডেল ছোট হয়ে আসছে, ব্যান্ড সরু হচ্ছে = <b>Squeeze</b>।', '① Candles shrink and the bands narrow = <b>squeeze</b>.'],
    [[['z',4,9,101.6,102.4,Y,['স্কুইজ','SQUEEZE']]],
      '② শেষ ৪ ক্যান্ডেলের অন্তত ৩টিতে band width আগের ৩০ ক্যান্ডেলের নিচের ২৫%-এর মধ্যে।', '② In at least 3 of the last 4 candles, band width is in the bottom 25% of the prior 30 candles.', 'setup'],
    [[['c',10,10,CY],['cv',[[9,102.7],[10,103.3]],P,null,'5'],['cv',[[9,101.4],[10,101.0]],P,null,'5']],
      '③ <b>Expansion</b>: বড় সবুজ ক্যান্ডেল upper band-এর বাইরে ক্লোজ করলো, ব্যান্ড চওড়া হতে শুরু করলো।', '③ <b>Expansion</b>: a big green candle closes outside the upper band and the bands start widening.', 'cond'],
    [[['p',[['ফিল্টার চেক','✔ Volume ratio ≥ 1.3','✔ বডি ≥ 38%','✔ Buy pressure ≥ 54%','✔ 15m ট্রেন্ড = BULLISH'],
             ['Filter check','✔ Volume ratio ≥ 1.3','✔ Body ≥ 38%','✔ Buy pressure ≥ 54%','✔ 15m trend = BULLISH']],'bl']],
      'আগের ক্যান্ডেল band-এর ভেতরে ছিল — মানে এটাই প্রথম ব্রেকআউট।', 'The previous candle was still inside the band — so this is the first breakout.', 'cond', 4],
    [[['e',10,'L'],['lv',10,103.7,101.3,'L']], '④ LONG এন্ট্রি। SL = স্কুইজ রেঞ্জের low-এর নিচে।', '④ LONG entry. SL = below the squeeze range low.', 'entry', 3.5],
    [[['c',11,19]], '⑤ জমে থাকা শক্তি বেরিয়ে আসছে…', '⑤ The stored energy is released…'],
    [[], 'SHORT: একই স্কুইজ, কিন্তু lower band-এর নিচে লাল ক্লোজ, buy pressure ≤ 46%, 15m BEARISH।', 'SHORT: the same squeeze, but a red close below the lower band, buy pressure ≤ 46%, 15m BEARISH.'],
  ],
  text: {
    bn: `<h3>আইডিয়া</h3><p>ভোলাটিলিটি চক্রাকারে চলে: শান্ত → বিস্ফোরণ → শান্ত। Bollinger Band যখন অনেক সরু হয়ে যায়, বাজার একটা বড় মুভের জন্য শক্তি জমাচ্ছে। প্রথম শক্তিশালী ব্রেকআউটের দিকে আমরা যাই।</p>
<h3>শর্ত (LONG)</h3><ul><li>Volume ratio ≥ 1.3</li><li>ব্রেকআউটের আগের ৪টির মধ্যে ≥ ৩টি ক্যান্ডেলের band width ≤ আগের ৩০ ক্যান্ডেলের 25th percentile; আসল সংকোচন (25th pct ≤ median × 0.92)</li>
<li>সিগন্যাল ক্যান্ডেলে band width বাড়ছে, বডি ≥ 38%</li><li>ক্লোজ &gt; upper band, আগের ক্লোজ ≤ upper band</li><li>সবুজ, buy pressure ≥ 54%, 15m BULLISH</li></ul>
<h3>এক্সিট</h3><p>SL = শেষ ৬ ক্যান্ডেলের (স্কুইজ) low − 0.25 ATR।</p>`,
    en: `<h3>Idea</h3><p>Volatility is cyclical: calm → explosion → calm. When Bollinger Bands get very narrow, the market is storing energy for a big move. We join the first strong breakout.</p>
<h3>Conditions (LONG)</h3><ul><li>Volume ratio ≥ 1.3</li><li>≥ 3 of the 4 pre-breakout candles have band width ≤ the 25th percentile of the prior 30; genuine contraction (25th pct ≤ median × 0.92)</li>
<li>Band width expanding on the signal candle, body ≥ 38%</li><li>Close &gt; upper band, previous close ≤ upper band</li><li>Green, buy pressure ≥ 54%, 15m BULLISH</li></ul>
<h3>Exit</h3><p>SL = low of the last 6 (squeeze) candles − 0.25 ATR.</p>` } },
// ======================================================================
{ id: 'funding-squeeze', name: 'Funding Squeeze Reversal', type: 'reversal',
  candles: [[104,104.4,103.2,103.5],103.0,102.6,103.1,102.2,101.6,102.0,101.2,100.6,[100.6,101.2,99.2,101.0],{to:107.6,n:9}],
  scenes: [
    [[], 'ফিউচার্সে <b>Funding rate</b> দেখায় কে বেশি — লং না শর্ট। ফান্ডিং খুব নেগেটিভ মানে সবাই শর্টে, আর তারা ফাঁদে পড়লে <b>short squeeze</b> হয়।',
         'In futures, the <b>funding rate</b> shows who is crowded — longs or shorts. Very negative funding means everyone is short, and if they get trapped a <b>short squeeze</b> follows.'],
    [[['c',0,8]], 'দাম নামছে, সবাই শর্ট করছে…', 'Price falls and everyone piles into shorts…'],
    [[['p',[['ফান্ডিং','Funding = −0.035%  (≤ −0.02%)','শর্টরা লংদের টাকা দিচ্ছে','বাজার এক দিকে বেশি ভিড়'],
             ['Funding','Funding = −0.035%  (≤ −0.02%)','Shorts are paying longs','The market is crowded on one side']]],
      ['l',0,100.35,Y,['আগের ১৫ ক্যান্ডেলের low','prior 15-bar low'],'6']], '① ফান্ডিং −0.02%-এর নিচে, আর দাম একটা স্ট্রাকচার লেভেলে (১৫ ক্যান্ডেলের low বা VWAP −2σ)।',
      '① Funding below −0.02%, and price is at a structural level (15-bar low or VWAP −2σ).', 'setup', 4],
    [[['c',9,9,CY]], '② লম্বা নিচের wick (≥ 38%) দিয়ে low ভেঙে সবুজ ক্লোজ। RSI < 42, buy pressure ≥ 52%, volume ≥ 1.2।',
      '② A long lower wick (≥ 38%) breaks the low, then a green close. RSI < 42, buy pressure ≥ 52%, volume ≥ 1.2.', 'cond'],
    [[['e',9,'L'],['lv',9,101.0,98.9,'L']], '③ LONG এন্ট্রি। SL = wick-এর low-এর নিচে।', '③ LONG entry. SL = below the wick low.', 'entry', 3.5],
    [[['c',10,18]], '④ শর্টরা পজিশন বন্ধ করতে কিনতে বাধ্য হচ্ছে — দাম দ্রুত উঠছে!', '④ Shorts are forced to buy back to close — price rips higher!'],
    [[], 'SHORT: ফান্ডিং ≥ +0.035% (সবাই লং), দাম high-এ উপরের wick ≥ 38%, RSI > 58, buy pressure ≤ 48% → long squeeze।',
         'SHORT: funding ≥ +0.035% (everyone long), upper wick ≥ 38% at a high, RSI > 58, buy pressure ≤ 48% → long squeeze.'],
  ],
  text: {
    bn: `<h3>আইডিয়া</h3><p>Perpetual ফিউচার্সে প্রতি ৮ ঘণ্টায় funding দিতে হয়। নেগেটিভ funding = শর্টরা লংদের টাকা দিচ্ছে = বাজারে অতিরিক্ত শর্ট। দাম একটু উল্টো দিকে গেলেই তারা stop/liquidation-এ কিনতে বাধ্য হয়, যা দামকে আরো ঠেলে তোলে।</p>
<h3>শর্ত (LONG)</h3><ul><li>Funding ≤ −0.02%, volume ratio ≥ 1.2</li><li>Low &lt; আগের ১৫ ক্যান্ডেলের low <i>অথবা</i> ≤ VWAP −2σ</li>
<li>সবুজ, বডি ≥ 8%, নিচের wick ≥ 38%</li><li>RSI &lt; 42, buy pressure ≥ 52%</li></ul>
<h3>এক্সিট</h3><p>SL = ক্যান্ডেলের low − 0.25 ATR।</p>`,
    en: `<h3>Idea</h3><p>Perpetual futures charge funding every 8 hours. Negative funding = shorts pay longs = the market is over-shorted. A small move against them forces stops and liquidations to buy, pushing price even higher.</p>
<h3>Conditions (LONG)</h3><ul><li>Funding ≤ −0.02%, volume ratio ≥ 1.2</li><li>Low &lt; prior 15-bar low <i>or</i> ≤ VWAP −2σ</li>
<li>Green, body ≥ 8%, lower wick ≥ 38%</li><li>RSI &lt; 42, buy pressure ≥ 52%</li></ul>
<h3>Exit</h3><p>SL = candle low − 0.25 ATR.</p>` } },
// ======================================================================
{ id: 'order-flow', name: 'Order Flow Imbalance', type: 'trend',
  candles: [[100.5,101.4,100.0,101.2],[101.2,102.0,100.9,101.1],[101.1,101.5,100.2,100.4],[100.4,101.2,100.1,101.0],[101.0,101.9,100.8,101.6],
    [101.6,101.9,100.9,101.0],[101.0,101.5,100.6,101.3],[101.3,101.8,101.0,101.7],[101.7,103.1,101.6,103.0],{to:108.6,n:9}],
  scenes: [
    [[], 'Order Flow = কে বেশি আক্রমণাত্মক — মার্কেট অর্ডারে কিনছে না বেচছে। ক্রেতারা যখন হঠাৎ ঝাঁপিয়ে পড়ে, আমরা তাদের সাথে যাই।',
         'Order flow = who is more aggressive — buying or selling with market orders. When buyers suddenly rush in, we ride with them.'],
    [[['c',0,7],['vb',0,[5,6,4,5,6,4,5,5],99]], 'রেঞ্জ, সাধারণ ভলিউম…', 'A range with ordinary volume…'],
    [[['l',0,102.0,Y,['আগের ১৫ ক্যান্ডেলের high','prior 15-bar high'],'6']], '① রেঞ্জের উপরের সীমা।', '① The top of the range.', 'setup'],
    [[['c',8,8,CY],['vb',0,[5,6,4,5,6,4,5,5,13],8]], '② বিশাল ভলিউমে (≥ 1.4×) সবুজ ক্যান্ডেল রেঞ্জের উপরে ক্লোজ। উপরের wick ছোট (< 35%)।',
      '② A green candle on huge volume (≥ 1.4×) closes above the range. Small upper wick (< 35%).', 'cond'],
    [[['p',[['Order flow','Buy pressure = 68%  (≥ 64%)','৩-ক্যান্ডেল delta = +15%  (≥ +12%)','EMA21 থেকে ≤ 1.8 ATR (বেশি দূরে নয়)','15m ট্রেন্ড = BULLISH'],
             ['Order flow','Buy pressure = 68%  (≥ 64%)','3-bar delta = +15%  (≥ +12%)','Within 1.8 ATR of EMA21 (not extended)','15m trend = BULLISH']],'bl']],
      'Buy pressure = মোট ভলিউমের কত % taker buy। Delta = কেনা − বেচা।', 'Buy pressure = % of volume from taker buys. Delta = buys − sells.', 'cond', 4.5],
    [[['e',8,'L'],['lv',8,103.0,101.3,'L']], '③ LONG এন্ট্রি। SL = রেঞ্জ high / ক্যান্ডেল low-এর নিচে।', '③ LONG entry. SL = below the range high / candle low.', 'entry', 3.5],
    [[['c',9,17]], '④ ক্রেতাদের চাপ দাম ঠেলে তুলছে…', '④ Buying pressure pushes price higher…'],
    [[], 'SHORT: রেঞ্জের নিচে ক্লোজ, buy pressure ≤ 36%, delta ≤ −12%, volume ≥ 1.4, 15m BEARISH।', 'SHORT: close below the range, buy pressure ≤ 36%, delta ≤ −12%, volume ≥ 1.4, 15m BEARISH.'],
  ],
  text: {
    bn: `<h3>আইডিয়া</h3><p>ক্যান্ডেল শুধু দাম দেখায়, কিন্তু <b>কারা</b> দাম নাড়াচ্ছে সেটা দেখায় order flow। যখন taker buy (মার্কেট অর্ডারে কেনা) হঠাৎ অনেক বেড়ে যায় আর দাম রেঞ্জ ভাঙে, সেটা আসল চাহিদা।</p>
<h3>শর্ত (LONG)</h3><ul><li>ক্লোজ &gt; আগের ১৫ ক্যান্ডেলের high</li><li>Buy pressure ≥ 64%, ৩-ক্যান্ডেল delta ≥ +12%, volume ratio ≥ 1.4</li>
<li>সবুজ, উপরের wick &lt; 35%</li><li>EMA21 থেকে ≤ 1.8 ATR দূরে (অতিরিক্ত দৌড়ানো নয়)</li><li>15m BULLISH</li></ul>
<h3>এক্সিট</h3><p>SL = ক্যান্ডেল low ও রেঞ্জ high-এর মধ্যে নিচেরটা − 0.25 ATR। এই স্ট্র্যাটেজির স্কোর সর্বোচ্চ 84-এ সীমিত, কারণ flow ইতিমধ্যে শর্তের মধ্যে আছে।</p>`,
    en: `<h3>Idea</h3><p>Candles show price, but order flow shows <b>who</b> is moving it. When taker buys (market-order buying) suddenly surge and price breaks the range, that is real demand.</p>
<h3>Conditions (LONG)</h3><ul><li>Close &gt; high of the prior 15 candles</li><li>Buy pressure ≥ 64%, 3-bar delta ≥ +12%, volume ratio ≥ 1.4</li>
<li>Green, upper wick &lt; 35%</li><li>Within 1.8 ATR of EMA21 (not overextended)</li><li>15m BULLISH</li></ul>
<h3>Exit</h3><p>SL = lower of candle low and range high − 0.25 ATR. Score is capped at 84 because flow is already part of the trigger.</p>` } },
// ======================================================================
{ id: 'vwap-reversion', name: 'VWAP Deviation Mean Reversion', type: 'reversal',
  candles: [[103.2,103.8,102.8,103.5],103.1,103.6,102.9,102.4,101.9,102.2,101.4,100.9,[100.8,101.5,99.9,101.3],{to:104.9,n:7}],
  scenes: [
    [[], 'VWAP = দিনের গড় দাম (ভলিউম অনুযায়ী)। দাম যখন VWAP থেকে অনেক দূরে চলে যায়, রাবার ব্যান্ডের মতো আবার ফিরে আসতে চায় — <b>Mean Reversion</b>।',
         'VWAP = the volume-weighted average price. When price stretches far from VWAP it tends to snap back like a rubber band — <b>mean reversion</b>.'],
    [[['l',0,103.0,B,'VWAP'],['l',0,100.3,O,'VWAP −1.8σ','4'],['l',0,99.9,RD,'VWAP −2σ','2']], '① VWAP আর তার নিচের ব্যান্ড (−1.8σ, −2σ)।', '① VWAP and its lower bands (−1.8σ, −2σ).', 'setup'],
    [[['c',0,8]], '② দাম VWAP থেকে নেমে অনেক দূরে চলে যাচ্ছে…', '② Price drifts far below VWAP…'],
    [[['c',9,9,CY]], '③ সিগন্যাল ক্যান্ডেল −1.8σ / −2σ ছুঁয়ে আবার উপরে সবুজ ক্লোজ (reclaim)।', '③ The signal candle tags −1.8σ / −2σ, then closes green back above (reclaim).', 'cond'],
    [[['p',[['ফিল্টার চেক','✔ ADX < 30 (রেঞ্জিং, শক্ত ট্রেন্ড নয়)','✔ RSI ≤ 38 (ওভারসোল্ড)','✔ VWAP পর্যন্ত ≥ 0.4 ATR জায়গা আছে','✔ Buy pressure ≥ 48%'],
             ['Filter check','✔ ADX < 30 (ranging, not a strong trend)','✔ RSI ≤ 38 (oversold)','✔ ≥ 0.4 ATR of room to VWAP','✔ Buy pressure ≥ 48%']]]],
      'শক্ত ট্রেন্ডে এটা বিপজ্জনক — তাই ADX গার্ড।', 'This is dangerous in a strong trend — hence the ADX guard.', 'cond', 4],
    [[['e',9,'L'],['lv',9,101.3,99.6,'L']], '④ LONG এন্ট্রি। TP1 প্রায় VWAP-এর কাছেই — যেখানে "চুম্বক" টানছে।', '④ LONG entry. TP1 sits right near VWAP — where the "magnet" pulls.', 'entry', 3.5],
    [[['c',10,16]], '⑤ দাম গড়ের দিকে ফিরছে… খেয়াল করুন, VWAP-এর পরে গতি কমে যায়।', '⑤ Price returns toward the mean… notice momentum fades after VWAP.'],
    [[], 'Mean reversion-এ প্রায়ই TP3 পর্যন্ত যায় না — VWAP-ই মূল লক্ষ্য। SHORT: +1.8σ/+2σ থেকে লাল rejection, RSI ≥ 58।',
         'Mean reversion often never reaches TP3 — VWAP is the real target. SHORT: red rejection from +1.8σ/+2σ, RSI ≥ 58.'],
  ],
  text: {
    bn: `<h3>আইডিয়া</h3><p>রেঞ্জিং বাজারে দাম VWAP-এর চারপাশে ঘোরে। স্ট্যান্ডার্ড ডেভিয়েশন (σ) ব্যান্ডের বাইরে গেলে দাম "অতিরিক্ত সস্তা/দামি", আর ফিরে আসার সম্ভাবনা বেশি।</p>
<h3>শর্ত (LONG)</h3><ul><li>ADX &lt; 30 (এবং ADX ≥ 26 হলে ADX বাড়ার গতি ≤ 2.5)</li><li>বর্তমান বা আগের ক্যান্ডেল VWAP −1.8σ/−2σ ছুঁয়েছে, অথবা z-score ≤ −1.75</li>
<li>RSI: দুই ক্যান্ডেলের কম RSI ≤ 38 এবং বর্তমান RSI ≤ 42</li><li>VWAP − ক্লোজ ≥ 0.4 ATR (লাভের জায়গা আছে)</li><li>সবুজ, এবং নিচের wick ≥ 25% অথবা ব্যান্ডের উপরে reclaim</li><li>Buy pressure ≥ 48%</li></ul>
<h3>এক্সিট</h3><p>SL = ক্যান্ডেল low (দুই ক্যান্ডেলের sweep হলে দুটোর মধ্যে নিচেরটা) − 0.25 ATR। দূরত্ব যত বেশি (z ≥ 2 / 2.4), স্কোর তত বেশি।</p>`,
    en: `<h3>Idea</h3><p>In a ranging market price oscillates around VWAP. Outside the standard-deviation (σ) bands it is "too cheap/too expensive" and likely to revert.</p>
<h3>Conditions (LONG)</h3><ul><li>ADX &lt; 30 (and if ADX ≥ 26, ADX slope ≤ 2.5)</li><li>Current or previous candle tagged VWAP −1.8σ/−2σ, or z-score ≤ −1.75</li>
<li>RSI: lower of the two candles ≤ 38 and current RSI ≤ 42</li><li>VWAP − close ≥ 0.4 ATR (room to profit)</li><li>Green, and lower wick ≥ 25% or a reclaim above the band</li><li>Buy pressure ≥ 48%</li></ul>
<h3>Exit</h3><p>SL = candle low (or the lower of two candles for a 2-bar sweep) − 0.25 ATR. Larger deviation (z ≥ 2 / 2.4) scores higher.</p>` } },
// ======================================================================
{ id: 'failed-breakout', name: 'Failed Breakout / Liquidity Trap', type: 'reversal',
  candles: [[102,102.6,101.2,101.5],[101.5,101.8,100.0,100.4],[100.4,101.6,100.2,101.4],[101.4,102.5,101.2,102.2],[102.2,102.4,101.0,101.2],
    [101.2,101.5,100.1,100.5],[100.5,101.4,100.3,101.1],[101.1,101.3,100.4,100.6],[100.6,101.2,99.2,101.0],
    [101.0,101.9,100.8,101.7],[101.7,102.0,100.6,100.8],[100.8,101.0,99.6,99.8],[99.8,100.0,98.6,98.8]],
  scenes: [
    [[], 'Failed Breakout = <b>ফাঁদ</b>। দাম সাপোর্ট ভেঙে নিচে যায়, ব্রেকডাউন ট্রেডাররা শর্ট করে — তারপর দাম আবার উপরে ফিরে তাদের আটকে দেয় (<b>bear trap</b>)।',
         'Failed Breakout = a <b>trap</b>. Price breaks support, breakdown traders go short — then price snaps back and traps them (<b>bear trap</b>).'],
    [[['c',0,7]], 'একটা সাপোর্ট বারবার টেস্ট হচ্ছে…', 'A support level is tested again and again…'],
    [[['l',0,100.0,Y,['আগের ২০ ক্যান্ডেলের low = 100.0','prior 20-bar low = 100.0'],'6']], '① আগের ২০ ক্যান্ডেলের low — সবার চোখে পরিষ্কার সাপোর্ট।', '① The prior 20-bar low — obvious support everyone sees.', 'setup'],
    [[['c',8,8,CY],['t',8,98.6,'TRAP',Y]], '② ভেঙে নিচে গেলো, কিন্তু সবুজ হয়ে 100-এর উপরে ক্লোজ। নিচের wick ≥ 40%। ব্রেকডাউন ব্যর্থ!',
      '② It breaks below, but closes green back above 100. Lower wick ≥ 40%. The breakdown failed!', 'cond'],
    [[['p',[['ফিল্টার চেক','✔ ADX < 26','✔ Volume ratio ≥ 1.2','✔ Buy pressure ≥ 50%','+ wick ≥ 50% বা reclaim ≥ 0.15 ATR হলে বাড়তি স্কোর'],
             ['Filter check','✔ ADX < 26','✔ Volume ratio ≥ 1.2','✔ Buy pressure ≥ 50%','+ bonus score if wick ≥ 50% or reclaim ≥ 0.15 ATR']]]],
      'Liquidity Sweep-এর মতো, কিন্তু ২০ ক্যান্ডেলের বড় লেভেল আর বেশি ভলিউম লাগে।', 'Like Liquidity Sweep, but it needs a bigger 20-bar level and more volume.', 'cond', 4],
    [[['e',8,'L'],['lv',8,101.0,98.9,'L']], '③ LONG এন্ট্রি। SL = ট্র্যাপ ক্যান্ডেলের low-এর নিচে।', '③ LONG entry. SL = below the trap candle low.', 'entry', 3.5],
    [[['c',9,12]], '④ কিন্তু এবার… বিক্রেতারা আবার ফিরে এলো!', '④ But this time… sellers come back!'],
    [[], '<b>প্রতিটা সেটআপ জেতে না।</b> এখানে SL হিট হয়ে ছোট, নির্দিষ্ট লস হলো। SL-ই আপনার অ্যাকাউন্টকে বাঁচায় — এটা কখনো সরাবেন না।',
         '<b>Not every setup wins.</b> Here the SL is hit for a small, defined loss. The SL is what protects your account — never move it away.', null, 4],
  ],
  text: {
    bn: `<h3>আইডিয়া</h3><p>যখন একটা পরিষ্কার লেভেল ভাঙে কিন্তু দাম সেখানে <b>টিকতে পারে না</b>, তখন যারা ব্রেকআউটে ঢুকেছিল তারা ভুল দিকে আটকে যায়। তাদের stop-loss-গুলো উল্টো দিকে জ্বালানি হয়।</p>
<h3>শর্ত (LONG)</h3><ul><li>ADX &lt; 26, volume ratio ≥ 1.2</li><li>Low &lt; আগের ২০ ক্যান্ডেলের low, কিন্তু ক্লোজ তার উপরে</li>
<li>নিচের wick ≥ 40%, সবুজ ক্লোজ</li><li>Buy pressure ≥ 50%</li></ul>
<h3>এক্সিট</h3><p>SL = ক্যান্ডেলের low − 0.25 ATR। এই উদাহরণে ইচ্ছে করে একটা <b>লসের ট্রেড</b> দেখানো হয়েছে — শেখার জন্য জরুরি যে SL কাজ করে এবং লস ছোট থাকে।</p>`,
    en: `<h3>Idea</h3><p>When an obvious level breaks but price <b>cannot hold</b> beyond it, everyone who entered the breakout is trapped on the wrong side. Their stop-losses become fuel for the move the other way.</p>
<h3>Conditions (LONG)</h3><ul><li>ADX &lt; 26, volume ratio ≥ 1.2</li><li>Low &lt; low of the prior 20 candles, but close above it</li>
<li>Lower wick ≥ 40%, green close</li><li>Buy pressure ≥ 50%</li></ul>
<h3>Exit</h3><p>SL = candle low − 0.25 ATR. This example deliberately shows a <b>losing trade</b> — an important lesson that the SL works and keeps the loss small.</p>` } },
];

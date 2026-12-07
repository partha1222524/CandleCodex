# CandleCodex

**Learn trading strategies by watching them happen — no hours of videos.**

CandleCodex is a single-page, open-source library of animated strategy explainers. Pick a strategy on the left and watch it play out candle by candle: how the setup forms, which filters must pass, where the entry goes, where the stop-loss and take-profits sit, and how the trade exits. Every step has a caption, and below the chart there is a full written breakdown.

- 🎬 Animated candlestick charts with pause, step back/forward, slow motion (0.25x–1.5x) and click-to-seek
- 🔊 Sound cues for setup, filter check, entry, take-profit and stop-loss (Web Audio, no files; can be muted)
- 🌐 Bangla ⇄ English switch at any moment, remembered between visits
- ⌨️ Keyboard: `Space` pause/play, `←` `→` step
- 📱 Works on desktop and mobile, no build step, no dependencies

## Strategies

| # | Strategy | Type |
|---|---|---|
| 01 | SMC FVG + Order Block | Trend-following |
| 02 | SMC CHoCH + Liquidity | Reversal |
| 03 | BOS + Retest | Trend-following |
| 04 | Liquidity Sweep | Reversal |
| 05 | MTF Trend Pullback | Trend-following |
| 06 | Volatility Squeeze Expansion | Trend-following |
| 07 | Funding Squeeze Reversal | Reversal |
| 08 | Order Flow Imbalance | Trend-following |
| 09 | VWAP Deviation Mean Reversion | Reversal |
| 10 | Failed Breakout / Liquidity Trap | Reversal |

The rules come from the code of a real Binance Futures scalping bot (5-minute chart, 15-minute trend filter). Exact thresholds are listed on each page.

## Run it

Open `index.html` through any static server, for example:

```
python -m http.server 8000
```

Or publish it with **GitHub Pages**: *Settings → Pages → Deploy from branch → `main` / root*.

## Add a strategy

Everything lives in `strategies.js`. Append one object to `STRATEGIES`:

```js
{ id: 'my-setup', name: 'My Setup', type: 'trend',          // or 'reversal'
  candles: [[100,101,99,100.5], 101.2, 100.8, {to: 108, n: 8}],
  scenes: [
    [[['c', 0, 2]], 'বাংলা ক্যাপশন', 'English caption'],
    [[['e', 2, 'L'], ['lv', 2, 100.8, 99.5, 'L']], '…', '…', 'entry'],
    [[['c', 3, 10]], '…', '…'],
  ],
  text: { bn: '<h3>…</h3>', en: '<h3>…</h3>' } }
```

- **candles**: `[open, high, low, close]`, a bare number (the next close, opening at the previous close), or `{to, n}` (an auto-generated run of `n` candles toward `to`).
- **scenes**: `[ops, captionBn, captionEn, sound?, minSeconds?]`. Each scene is one step for the ⏮/⏭ buttons.
- **ops**: `c` candles · `z` zone · `l` line · `t` tag · `p` checklist panel · `e` entry arrow · `lv` entry/SL/TP lines · `cv` curve · `vb` volume bars. The header comment in `strategies.js` lists the full format.
- Once `lv` is set, TP1/TP2/TP3 (1R / 1.9R / 3R) and SL hits are detected and announced automatically as candles appear.

## Disclaimer

For education only. Nothing here is financial advice. Crypto futures trading carries a high risk of loss.

## License

MIT

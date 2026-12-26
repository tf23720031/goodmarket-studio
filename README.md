# GoodMarket Studio

幫學校與展覽團隊決定：撤展後的東西留幾件、放哪裡、交給誰。

網站：https://tf23720031.github.io/goodmarket-studio/

網頁裡的展覽、數量和金額都是範例，不是真實公司的資料。

- `index.html`：網站與計算程式
- `experiments/`：模擬資料、實驗程式與結果，可自行重跑
- `lib/`：three.js（MIT）、qrcode-generator（MIT，Kazuhiko Arase）
- `lib/pool.js`：共用物資的資料格式與三套計算的讀取方式，說明見 `docs/data-format.md`
- `lib/yalps.js`：整數規劃（YALPS，MIT，Ian Manske），本專題加了一個提早停止的選項

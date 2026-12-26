# 實驗資料與重現方式

需要 gcc、Node.js 18 以上、Python 3（含 numpy、scipy、ortools）。

```
sh run_all.sh
```

約 4–5 分鐘。結果列在 `results/summary.txt`，括號內的編號對應網站「全部實驗」的項目。

| 檔案 | 內容 |
|---|---|
| `data/demand_seeds.txt` | 100 組需求（4 場展覽 × 3 類物資，每格 0–20 件，亂數產生） |
| `data/public_titas_stands.csv` | 台北紡織展聯展的展示台數量，抄自公開文件 |
| `data/algo_choice_cases.txt`、`more_types_cases.txt` | 實驗 1、2 的題目 |
| `src/engine.js` | 網站使用的計算程式 |
| `src/specs.js` | 規格實驗，含五種對照做法 |
| `src/small_show_budget.py` | 小型展覽設備預算：沿用、租用與重做 |
| `src/multi_shows.py` | 多場展覽共用物資：逐場安排與一起安排（實驗 10） |
| `src/check_*.py`、`check_*.js` | 以另一套寫法核對結果 |
| `rules/` | 執行前寫定的比較對象與判斷標準。規則 9 的結果在 `results/rule9/` |
| `results/rule9/` | 實驗 11 的報告與逐題結果。程式待補，`run_all.sh` 不會重跑這一項 |

說明：

- `src/ask.c` 的金額是網站的 1/6（保管費與重製費同比例），百分比不受影響。
- `results/misestimate_b.csv` 約 6 MB，未放入，執行後會自動產生。
- 改裝接合方式的費用與修補費相同，皆為假設值。

公開資料來源：

- 2019、2020 年設備表：https://www.sttra.org.tw/upload/files/202107050831483343.pdf
- 2022 年設備表：https://sttra.org.tw/upload/files/202306191042318208.pdf
- 租價：https://cloudcdn.taiwantradeshows.com.tw/2019/inst/manual-ch/p30-40.pdf

限制：需求與成本是假設或公開行情，不是企業資料，不能當成實際節省金額。

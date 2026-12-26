#!/bin/sh
# 重跑全部模擬。需要 gcc、Node.js 18 以上、Python 3（numpy、scipy、ortools）。約 3–5 分鐘。
set -e
cd "$(dirname "$0")"; mkdir -p results build
for f in ask base algo_choice more_types misestimate; do gcc -O3 -o build/$f src/$f.c -lm; done
build/ask < data/demand_seeds.txt > results/ask.csv
build/base < data/demand_seeds.txt > results/base.csv
build/algo_choice < data/algo_choice_cases.txt > results/algo_choice.csv
build/more_types < data/more_types_cases.txt > results/more_types.csv
(cd results && ../build/misestimate < ../data/demand_seeds.txt && mv a.csv misestimate_a.csv && mv b.csv misestimate_b.csv && mv c.csv misestimate_c.csv)
node src/methods.js
node src/specs.js
python3 src/allocate_limits.py > results/allocate_limits.txt
python3 src/allocate_improved.py > results/allocate_improved.txt
node src/public_cases.js > results/public_cases.txt
python3 src/small_show_budget.py > results/small_show_budget.txt
python3 src/multi_shows.py > results/multi_shows.txt
node src/check_repair.js > results/checks.txt
node src/specs_sample.js && python3 src/check_specs.py results/specs_sample.json >> results/checks.txt
python3 report.py | tee results/summary.txt

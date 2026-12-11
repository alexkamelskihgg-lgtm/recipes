#!/usr/bin/env python3
"""Добавляет рецепт из текстового файла в recipes.json.
Использование: python add_recipe.py recipe.txt
Формат текста: первая строка - название; блок «ингредиенты», блок «приготовление»;
строка с КБЖУ в виде 305/39,7/4,5/23,5 (необязательно). Результат проверьте в recipes.json."""
import json, pathlib, re, sys

F = pathlib.Path(__file__).with_name("recipes.json")

def clean(s, step=False):
    if step:
        s = re.sub(r"^\s*\d+[\uFE0F\u20E3.)]*\s*", "", s)
    return re.sub(r"^[\W_]+", "", s).strip()

if len(sys.argv) > 2 and sys.argv[1] == "--json":  # рецепты, присланные с сайта (кнопка «Отправить»)
    new = json.loads(pathlib.Path(sys.argv[2]).read_text(encoding="utf-8"))
    new = new if isinstance(new, list) else [new]
    data = json.loads(F.read_text(encoding="utf-8"))
    for r in new:
        r = {k: v for k, v in r.items() if not k.startswith("_")}
        r["id"] = max([x["id"] for x in data], default=0) + 1
        data.append(r)
        print("Добавлено:", r["title"], f"(id {r['id']})")
    F.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    sys.exit()

text = pathlib.Path(sys.argv[1]).read_text(encoding="utf-8")
lines = [l.strip() for l in text.splitlines() if l.strip()]
low = [l.lower() for l in lines]
KB = re.compile(r"(\d+[.,]?\d*)\s*/\s*(\d+[.,]?\d*)\s*/\s*(\d+[.,]?\d*)\s*/\s*(\d+[.,]?\d*)")

kb = KB.search(text)
body = [l for l in lines if not KB.search(l) and "кбжу" not in l.lower()]
low = [l.lower() for l in body]
ii = next((i for i, l in enumerate(low) if "ингредиент" in l), None)
pi = next((i for i, l in enumerate(low) if "приготовлен" in l), None)
if ii is None:
    sys.exit("Не нашёл строку «ингредиенты». Проверьте текст.")
if pi is not None and pi > ii:
    ing, steps = body[ii + 1:pi], body[pi + 1:]
else:  # нет заголовка «приготовление»: ингредиенты - короткие строки подряд
    j = ii + 1
    while j < len(body) and len(body[j]) < 70:
        j += 1
    ing, steps = body[ii + 1:j], body[j:]

cats = [c.strip() for c in input("Категории через запятую (Завтрак, Обед, Ужин, Ланчбокс): ").split(",") if c.strip()]
tags = [t.strip().lower() for t in input("Теги и продукты через запятую (Enter - пропустить): ").split(",") if t.strip()]
data = json.loads(F.read_text(encoding="utf-8")) if F.exists() else []
rec = {
    "id": max([r["id"] for r in data], default=0) + 1,
    "title": clean(body[0]),
    "category": cats[0] if cats else "",
    "categories": cats,
    "tags": tags,
    "ingredients": [clean(l) for l in ing if clean(l)],
    "steps": [clean(l, True) for l in steps if clean(l, True)],
}
if kb:
    per = input("КБЖУ указано на (всё / порцию / 100 г) [всё]: ").strip() or "всё"
    k, p, f, c = (float(x.replace(",", ".")) for x in kb.groups())
    rec["kbzhu"] = {"per": "на " + per if per in ("всё", "100 г") else per, "kcal": k, "p": p, "f": f, "c": c}
src = input("Источник (ссылка или Enter): ").strip()
if src:
    rec["source"] = src
data.append(rec)
F.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
print("Добавлено:", rec["title"], f"(id {rec['id']})")

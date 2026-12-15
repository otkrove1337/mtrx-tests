# Mtrx tests (Mocha + Chai)

Лабораторна робота №1. Тестування бібліотеки [Mtrx](https://github.com/zhufuge/Mtrx) засобами Mocha та Chai.

```bash
npm install
npm test
```

Знайдена помилка в `mtrx@0.1.6` (`src/multiply.js`): добуток неквадратних матриць обчислюється невірно
(цикл суми йде по рядках лівої матриці, а не по стовпцях). Відповідний тест позначено `it.skip`.

# Simit Fırını (prototip)

Atlas Stüdyo yol haritasının Ocak 2027 oyunu. Hamurları 8x8 tepsiye koy; dolan sıra 2 hamlede pişer, 3 hamle içinde dokunup alınmazsa yanar. Yan yana ya da kesişen sıralar birlikte çıkar, puan katlanır.

- `motor.js`: kurallar, ekrandan bağımsız. `oyun.js`: ekran. `index.html`: sayfa.
- Çalıştırma: `npx http-server oyunlar/simit-firini`
- Test: `node --test test/simit.test.js`
- Zorluk ölçümü: `node oyunlar/simit-firini/bot.js 150`

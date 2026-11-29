# „Wyrównaj” — prostowanie i piony (1.18.4–1.18.5, 29.11.2026)

Wszystko jest w `js/korekta.js` (czyste funkcje, działają w przeglądarce i w Node). Zmiany względem 1.18.3:

## 1.18.4 — piony bez rozciągania
- `przeksztalcenie()`: piony to obrót aparatu do poziomu (K·Rx(θ)·K⁻¹, jak obiektyw z przesuwem), a nie trapez → prostokąt.
  Trapez poszerzał górę bez wydłużenia: aparat w górę → rzeczy szersze do ~19%, w dół → wyższe do ~11%.
  Teraz kwadrat na ścianie zostaje kwadratem (±1%, także przy innej ogniskowej niż zakładana).
- `OGNISKOWA = 0.6` (ułamek dłuższego boku, ok. 21 mm ekwiwalentu). Zdjęcia nie mają EXIF (zmniejszane przy dodawaniu), błąd ogniskowej zmienia wynik o ≤ 1–2%.
- Znaczenie parametru `piony` bez zmian (zbieżność: górna krawędź = (1 − p)·dolnej) — zapisane parametry są zgodne,
  ale ten sam `piony` daje teraz inny (poprawny) obraz.

## 1.18.5 — lepszy pomiar
- `pionyAuto()`: punkt zbiegu pionowych krawędzi (kierunki z tensora struktury — odporne na schodki po zmniejszeniu,
  punkt zbiegu = najmniejszy wektor własny, odrzucanie odstających, słabe założenie „bez przechyłu”). Jedna runda.
  Nie myli już pochylenia z przechyłem (szeroki aparat skierowany w dół był obracany nawet o 8°).
- Niewiarygodny wynik (przechył > 10° albo punkt zbiegu bliżej niż 1 wysokość zdjęcia) → `{ obrot: 0, piony: 0 }`.
- `autoWyrownanie()`: prostuje w pełni, dopóki w kadrze zostaje ≥ `MIN_POKRYCIE` (0,7) zdjęcia; przy mocniejszym pochyleniu
  piony zmniejszane do tej granicy. Nowe eksporty: `pokrycie(W, H, p)`, `MIN_POKRYCIE`.
- `analiza()` i `ocenaZdjecia()` korzystają z tego samego pomiaru.
- `ZAKRES.piony` = ±0,8 (było ±0,4); suwak „Zbieżność pionów” w `js/edytorZdjec.js` ma ten sam zakres.

## Co przenieść do innej aplikacji (np. Moja Agencja, kopia w `apps/ogloszenia/static/biuro/am/`)
1. Pliki: `js/korekta.js` (cały), `js/edytorZdjec.js` (zakres suwaka pionów), `test/korekta.test.mjs`.
   W Mojej Agencji: `manage.py aktualizuj_ogloszenia <klon lewym90/ogloszenia na commicie 1.18.5 lub nowszym>`.
2. Zdjęcia wyrównane wcześniej mają stare parametry — ponowne „Wyrównaj” musi je przeliczyć. W AM Oferty robi to znacznik
   `pv: 3` w parametrach korekty (`wyrownajRdzen` w `js/app.js`: „już wyrównane” tylko gdy `pv === 3`, zapis z `pv: 3`).
   Jeśli druga aplikacja ma własne „Wyrównaj” (np. zapis w `Material.korekta`), trzeba dodać to samo sprawdzenie.
3. Gotowe pliki wynikowe (już zapisane, poprawione zdjęcia) się nie zmieniają — dopiero ponowne „Wyrównaj” albo zapis w edytorze.
4. Testy: `node test/korekta.test.mjs` (51 testów, w tym prawdziwy rzut aparatu: proporcje, jedna strona krawędzi,
   granica 70%, kreski na zrzucie ekranu) i `python3 test/ui_korekta_test.py [chromium|webkit] [szer wys]`.

## Sprawdzenie dokładności
`node narzedzia/wyrownanie/sprawdz.mjs [starszy/korekta.js]` — sceny z prawdziwym rzutem aparatu (bez zdjęć), zmniejszane
jak w aplikacji; pokazuje błąd pionów i obrotu (z argumentem — porównanie ze starszą wersją).
Prywatnych zdjęć właściciela (mieszkanie) nie trzymamy w repozytorium — porównania na nich robione tylko lokalnie.

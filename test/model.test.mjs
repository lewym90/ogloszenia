// Testy modelu: node test/model.test.mjs
import assert from 'node:assert/strict';
import * as M from '../js/model.js';

const o = {
  ...M.nowaOferta('t1'), transakcja: 'sprzedaz', rodzaj: 'mieszkanie', cena: 489000, pow: 52.4, pokoje: 3, nieprzechodnie: true,
  pietro: 3, pieter: 4, winda: 'nie', rok: 1978, material: 'blok', technologia: 'wielka_plyta', stan: 'odswiezenie', ogrzewanie: 'miejskie',
  okna: 'plastikowe', ekspozycja: 'wschód i zachód', balkon: 'balkon', balkonPow: 3.2, piwnica: 'piwnica', parking: 'ulica',
  wlasnosc: 'spoldzielcze', czynsz: 640, czynszObejmuje: 'zaliczki na wodę, ogrzewanie i fundusz remontowy', media: 180,
  dzielnica: 'Czuby Północne', ulica: 'Wileńska', pokazUlice: true, prowizjaKl: 'brak', dostepneOd: '2027-04-01',
  zr: { pow: 'pom', rok: 'dok', czynsz: 'dok', media: 'wl', wlasnosc: 'dok' },
  pom: [{ id: 'p1', typ: 'Pokój', nazwa: 'Pokój dzienny', m: 17.8, opis: 'wyjście na balkon, okno na zachód' }, { id: 'p2', nazwa: 'Sypialnia', m: 11.2 },
    { id: 'p3', nazwa: 'Pokój', m: 8.9 }, { id: 'p4', nazwa: 'Kuchnia', m: 6.1, opis: 'z oknem' }, { id: 'p5', nazwa: 'Łazienka z WC', m: 3.4, opis: 'remont w 2021' }, { id: 'p6', nazwa: 'Przedpokój', m: 5 }],
  atuty: [{ t: 'okna wymienione w 2019' }, { t: 'piony wodne wymienione przez spółdzielnię w 2023' }],
  minusy: [{ t: 'brak windy — 3. piętro' }, { t: 'od strony wschodniej ruchliwa ulica, okna w sypialni wychodzą na podwórze' }],
  okolica: [{ nazwa: 'przystanek MPK', min: 3, jak: 'pieszo' }, { nazwa: 'szkoła podstawowa nr 51', min: 7 }, { nazwa: 'Zalew Zemborzycki', min: 10, jak: 'rower' }],
  weryf: { kw: { ok: true, d: '2027-03-02' }, oplaty: { ok: true, d: '2027-03-05' } },
  swiad: 'tak', eu: 98.4, ek: 120.1, ep: 145.7, oze: 0, co2: 0.0412,
};
let ok = 0;
const test = (n, f) => { f(); ok++; console.log('✔', n); };

test('tytuł', () => {
  assert.equal(M.tytul(o), '3 pokoje, 52,4\u00a0m², ul.\u00a0Wileńska, Czuby Północne — balkon 3,2\u00a0m², pokoje nieprzechodnie');
  assert.equal(M.tytul({ ...o, tytul: 'Własny tytuł' }), 'Własny tytuł');
  assert.equal(M.pokojeSlowo(1), 'pokój'); assert.equal(M.pokojeSlowo(5), 'pokoi'); assert.equal(M.pokojeSlowo(22), 'pokoje'); assert.equal(M.pokojeSlowo(12), 'pokoi');
});
test('liczby po polsku', () => {
  assert.equal(M.zl(489000), '489 000 zł');
  assert.equal(M.parsujLiczbe('52,4'), 52.4); assert.equal(M.parsujLiczbe('489 000 zł'), 489000); assert.equal(M.parsujLiczbe(''), null);
});
test('opis prozą, fakty i koszty w jednym bloku na końcu', () => {
  const t = M.opis(o, { agent: { nazwa: 'Marek Lewandowski', telefon: '600 100 200' } });
  console.log('\n----- OPIS -----\n' + t + '\n----- KONIEC -----\n');
  assert.match(t, /^Na sprzedaż trzypokojowe mieszkanie o powierzchni 52,4\sm² w Lublinie, w dzielnicy Czuby Północne \(ul\.\sWileńska\)\./);
  assert.doesNotMatch(M.opis({ ...o, pokazUlice: false }), /Wileńsk/);
  assert.doesNotMatch(M.tytul({ ...o, pokazUlice: false }), /Wileńsk/);
  assert.match(t, /Mieszkanie jest na 3\.\spiętrze w bloku z\s1978\sroku, bez windy\. Jest do odświeżenia/);
  assert.match(t, /Kuchnia z oknem\./);
  assert.match(t, /słońce jest tu rano i po południu/);
  assert.match(t, /Blisko: przystanek MPK \(3\sminuty pieszo\)/);
  assert.doesNotMatch(t, /Warto wiedzieć: brak windy/, 'winda jest już we wstępie');
  assert.match(t, /Przed publikacją sprawdziliśmy księgę wieczystą/);
  assert.match(t, /\n\nNajważniejsze informacje\nCena: 489\s000\szł \(9\s332\szł\/m²\)/);
  assert.match(t, /Media: średnio ok\. 180\szł\/mies\. \(wg właściciela\)/);
  assert.match(t, /Prowizja: kupujący nie płaci/);
  assert.match(t, /piętro 3 z\s4, bez windy/);
  assert.match(t, /EP 145,7 kWh/);
  assert.doesNotMatch(t, /^[A-ZĄĆĘŁŃÓŚŹŻ ]{6,}$/m, 'bez nagłówków wielkimi literami');
  assert.doesNotMatch(t, /^– /m, 'bez list z myślnikami');
  assert.doesNotMatch(t, /undefined|NaN|null/);
});
test('krótka wersja i pola portalu', () => {
  const k = M.krotki(o, { agent: { nazwa: 'Marek', telefon: '600' } });
  console.log('----- KRÓTKA -----\n' + k + '\n');
  assert.match(k, /^NA SPRZEDAŻ \| 3 pokoje/);
  const p = M.polaPortalu(o);
  assert.ok(p.find((x) => x.e === 'Cena (zł)').v === '489000');
  assert.ok(p.find((x) => x.e === 'Powierzchnia (m²)').v === '52,4');
  assert.ok(p.some((x) => x.e.startsWith('EP')));
});
test('najem: koszty i warunki w bloku faktów', () => {
  const n = { ...o, transakcja: 'najem', cena: 2400, kaucja: 4800, umeblowanie: 'tak', zwierzeta: 'uzgodnienie', minOkres: 12, umowaNajmu: 'okazjonalny' };
  const t = M.opis(n, {});
  assert.match(t, /^Do wynajęcia trzypokojowe mieszkanie/);
  assert.match(t, /Jest umeblowane, do odświeżenia/);
  assert.match(t, /Najem: 2\s400\szł\/mies\. \+ czynsz administracyjny 640\szł\/mies\./);
  assert.match(t, /Razem co miesiąc: 3\s040\szł \+ media, średnio ok\. 180\szł/);
  assert.match(t, /Na start: 7\s840\szł \(pierwszy miesiąc i kaucja\)/);
  assert.match(t, /Warunki: najem okazjonalny na minimum 12\smies\. · zwierzęta do uzgodnienia/);
  assert.doesNotMatch(t, /fundusz remontowy/, 'przy najmie bez składników czynszu');
  assert.match(t, /Kaucja: 4\s800\szł \(zwrotna\)/);
  assert.match(t, /Prowizja: najemca nie płaci/);
  assert.doesNotMatch(t, /Cena:|zł\/m²\)/);
});
test('prowizja równa czynszowi przelicza się z ceną', () => {
  const n = { ...o, transakcja: 'najem', cena: 3500, kaucja: 7000, prowizjaKl: 'tak', prowizjaKlCzynsz: true };
  assert.match(M.opis(n), /Prowizja biura: 3\u00a0500\u00a0zł \(równowartość miesięcznego czynszu najmu\)/);
  assert.match(M.opis({ ...n, cena: 3800 }), /Prowizja biura: 3\u00a0800\u00a0zł/);
  assert.match(M.krotki(n), /Prowizja od najemcy: 3\u00a0500/);
  assert.ok(M.checklista(n).find((x) => x.id === 'prowizja').ok);
  assert.equal(M.checklista({ ...n, cena: undefined }).find((x) => x.id === 'prowizja').ok, false);
  const pole = (k) => M.SEKCJE.flatMap((s) => s.pola).find((p) => p.k === k);
  assert.equal(M.poleWidoczne(pole('prowizjaKlTekst'), n), false, 'ręczne pole chowa się przy czynszu');
  assert.equal(M.poleWidoczne(pole('prowizjaKlCzynsz'), { ...n, transakcja: 'sprzedaz' }), false, 'przy sprzedaży nie ma czynszu');
  assert.match(M.opis({ ...n, transakcja: 'sprzedaz', prowizjaKlTekst: '2% ceny' }), /Prowizja biura: 2% ceny/);
});
test('brak informacji nie trafia do ogłoszenia, wymiary liczą metraż', () => {
  const n = { ...o, technologia: 'nieznane', ogrzewanie: 'nieznane', okna: 'nieznane', material: 'blok', rok: undefined, rokNieznany: true,
    pom: [{ id: 'p1', nazwa: 'Salon', a: 4.2, b: 4.24, m: M.metrazZWymiarow(4.2, 4.24) }] };
  const t = M.opis(n);
  assert.doesNotMatch(t, /Brak informacji|nieznane/);
  assert.match(t, /Budynek: blok\n/);
  assert.doesNotMatch(t, /Ogrzewanie|Okna są/);
  assert.match(t, /W mieszkaniu jest: salon \(17,81\u00a0m²\)/);
  assert.ok(!M.polaPortalu(n).some((p) => /Brak informacji/.test(p.v)));
  assert.equal(M.metrazZWymiarow(3, 0), null); assert.equal(M.metrazZWymiarow('2.5', 4), 10);
  assert.ok(M.checklista(n).find((x) => x.id === 'rok').ok, 'nie wiem = punkt zaliczony');
});
test('kontrola słów', () => {
  assert.equal(M.kontrolaSlow(o).length, 0);
  const z = M.kontrolaSlow({ ...o, lead: 'Prawdziwa PEREŁKA! Okazja, nie przegap', atuty: [{ t: 'idealne dla rodziny' }] });
  const frazy = z.map((x) => x.fraza.toLowerCase());
  for (const f of ['perełk', '!', 'okazj', 'nie przegap', 'idealn']) assert.ok(frazy.some((x) => x.includes(f)), f);
});
test('checklista blokuje braki', () => {
  let g = M.gotowosc(o);
  assert.equal(g.wszystkieTwarde, false);
  const ids = g.braki.map((b) => b.id);
  assert.ok(ids.includes('zdjIlosc') && ids.includes('rzut') && ids.includes('glowne') && ids.includes('zdjPom'));
  const zdj = [];
  o.pom.forEach((p, i) => { zdj.push({ id: `z${i}a`, pom: p.id }); zdj.push({ id: `z${i}b`, pom: p.id }); });
  zdj.push({ id: 'rz', pom: 'rzut' }); zdj[0].glowne = true;
  g = M.gotowosc({ ...o, zdj });
  assert.equal(g.wszystkieTwarde, true, JSON.stringify(g.braki));
  // wizualizacja bez oryginału blokuje, jako główne też
  g = M.gotowosc({ ...o, zdj: [...zdj, { id: 'w1', pom: 'p1', wiz: true }] });
  assert.ok(g.braki.some((b) => b.id === 'wiz'));
  // świadectwo „tak” bez wskaźników blokuje
  g = M.gotowosc({ ...o, zdj, ep: undefined });
  assert.ok(g.braki.some((b) => b.id === 'swiadPola'));
  // pusty slogan blokuje
  g = M.gotowosc({ ...o, zdj, lead: 'Wyjątkowe mieszkanie!' });
  assert.ok(g.braki.some((b) => b.id === 'slowa'));
});
test('pola zależne od rodzaju i transakcji', () => {
  const pole = (k) => M.SEKCJE.flatMap((s) => s.pola).find((p) => p.k === k);
  assert.equal(M.poleWidoczne(pole('kaucja'), { transakcja: 'sprzedaz' }), false);
  assert.equal(M.poleWidoczne(pole('kaucja'), { transakcja: 'najem' }), true);
  assert.equal(M.poleWidoczne(pole('dzialkaPow'), { rodzaj: 'mieszkanie' }), false);
  assert.equal(M.poleWidoczne(pole('eu'), { swiad: 'nie' }), false);
});
test('wyposażenie w ogłoszeniu i polach portalu', () => {
  const n = { ...M.nowaOferta('w1'), transakcja: 'najem', wyp: { lodowka: true, pralka: true }, wypInne: [{ t: 'Robot sprzątający' }] };
  const t = M.opis(n);
  assert.match(t, /W kuchni: lodówka\. W łazience: pralka\. Zostaje też: robot sprzątający\./);
  assert.ok(M.polaPortalu(n).some((x) => x.v === 'Lodówka, Pralka, Robot sprzątający'));
  assert.match(M.opis({ ...n, transakcja: 'sprzedaz' }), /W cenie zostaje wyposażenie\. W kuchni/);
  assert.ok(M.kontrolaSlow({ ...n, wypUwagi: 'Idealne meble!' }).length >= 2, 'uwagi do wyposażenia przechodzą kontrolę słów');
});
test('klienci, prezentacje i dokumenty nie trafiają do ogłoszenia', () => {
  const n = { ...o, kl_a1: { imie: 'Jan Tajny', tel: '600999888', t: 2 }, kl_b2: { imie: 'Ewa', status: 'rezygnacja', t: 3 },
    wz_x1: { kiedy: '2026-11-25T10:00' }, wz_x2: { kiedy: '2026-11-21T17:30' }, wz_x3: { kiedy: '2026-11-01T12:00', status: 'odbyla' },
    dk_kw: { s: 'jest', pliki: [{ id: 'p1', nazwa: 'kw.pdf' }] }, dk_q1: { nazwa: 'Regulamin wspólnoty', t: 1 } };
  const t = M.opis(n) + M.krotki(n) + JSON.stringify(M.polaPortalu(n));
  assert.ok(!/Jan Tajny|600999888|Regulamin|kw\.pdf/.test(t));
  assert.deepEqual(M.klienci(n).map((x) => x._k), ['kl_a1', 'kl_b2'], 'rezygnacje na końcu');
  const w = M.wizyty(n);
  assert.deepEqual(w.nad.map((x) => x._k), ['wz_x2', 'wz_x1']); assert.deepEqual(w.po.map((x) => x._k), ['wz_x3']);
  const d = M.dokumenty(n);
  assert.ok(d.find((x) => x._k === 'dk_kw').s === 'jest' && d.some((x) => x.n === 'Regulamin wspólnoty' && !x.std));
  assert.ok(M.dokumentyWymagane({ transakcja: 'najem', rodzaj: 'mieszkanie', umowaNajmu: 'okazjonalny' }).some((x) => x.k === 'egzekucja'));
  assert.ok(M.dokumentyWymagane({ transakcja: 'sprzedaz', rodzaj: 'dom' }).some((x) => x.k === 'wypis'));
  assert.ok(!M.dokumentyWymagane({ transakcja: 'sprzedaz', rodzaj: 'mieszkanie' }).some((x) => x.k === 'wypis'));
});
test('wstęp z faktów, własny wstęp go zastępuje', () => {
  const auto = M.wstepAuto(o);
  assert.ok(M.opis(o).startsWith(auto));
  const w = M.opis({ ...o, lead: 'Mieszkanie po jednym właścicielu' });
  assert.ok(w.startsWith('Mieszkanie po jednym właścicielu.') && !w.includes(auto));
  assert.equal(M.tytulAuto({ ...o, tytul: 'Mój tytuł' }), M.tytul(o));
});
test('najem: razem co miesiąc, ponad tę kwotę i koszt na start', () => {
  const n = { transakcja: 'najem', rodzaj: 'mieszkanie', miasto: 'Kraków', cena: 3500, czynsz: 500, czynszKto: 'najemca', czynszObejmuje: 'fundusz remontowy',
    prad: 'licznik', internet: 'najemca', kaucja: 3500, prowizjaKl: 'tak', prowizjaKlCzynsz: true };
  const k = M.koszty(n).join('|').replace(/\u00a0/g, ' ');
  assert.ok(k.startsWith('Najem: 3 500 zł/mies. + czynsz administracyjny 500 zł/mies.|'), k);
  assert.ok(k.includes('Razem co miesiąc: 4 000 zł + prąd według licznika i internet we własnym zakresie'), k);
  assert.ok(k.includes('Kaucja: 3 500 zł (zwrotna)'), k);
  assert.ok(k.includes('Na start: 11 000 zł (pierwszy miesiąc, kaucja i prowizja)'), k);
  // czynsz wliczony w najem nie liczy się drugi raz, ryczałt za prąd wchodzi do sumy
  const k2 = M.koszty({ ...n, czynszKto: 'w_cenie', prad: 'ryczalt', pradKwota: 150, internet: 'w_cenie' }).join('|').replace(/\u00a0/g, ' ');
  assert.ok(k2.includes('czynsz administracyjny wliczony|Razem co miesiąc: 3 650 zł (w tym ryczałt za prąd 150 zł i internet)|'), k2);
  // prowizja wpisana tekstem — kosztu na start nie zgadujemy
  assert.ok(!M.koszty({ ...n, prowizjaKlCzynsz: false, prowizjaKlTekst: '50% czynszu' }).some((x) => x.startsWith('Na start')));
  // przy sprzedaży bez sum
  assert.ok(!M.koszty({ ...n, transakcja: 'sprzedaz' }).some((x) => /Razem|Na start/.test(x)));
});
test('miasto nie podstawia się samo, świadectwo nie blokuje', () => {
  const bez = { transakcja: 'najem', rodzaj: 'mieszkanie', dzielnica: 'Podgórze', pow: 40 };
  assert.ok(!/Lublin/.test(M.opis(bez)), 'bez miejscowości nie ma domyślnego miasta');
  assert.equal(M.checklista(bez).find((x) => x.id === 'lokalizacja').ok, false);
  const sw = M.checklista({ ...bez, miasto: 'Kraków' }).find((x) => x.id === 'swiad');
  assert.equal(sw.twarde, false, 'brak świadectwa w ogłoszeniu nie zatrzymuje publikacji');
  assert.equal(M.dataSlownie('2026-12-01'), '1\u00a0grudnia 2026');
});
test('wpisy z pól: literówki, krzyk, puste słowa i powtórki', () => {
  assert.equal(M.oczysc('Plac zabaw dla dzieci w pezposrednim sąsiedztwie!'), 'Plac zabaw dla dzieci w bezpośrednim sąsiedztwie.');
  assert.equal(M.oczysc('SUPER  lokalizacja ,blisko'), 'super lokalizacja, blisko');
  assert.equal(M.oczysc('Liczne sklepy, KFC, żłobek'), 'Liczne sklepy, KFC, żłobek', 'skróty i nazwy zostają');
  const t = M.opis({ ...M.nowaOferta('a1'), transakcja: 'najem', rodzaj: 'mieszkanie', miasto: 'Lublin', dzielnica: 'Wrotków', pow: 50, pokoje: 3,
    balkon: 'balkon', balkonPow: 12, wyp: { klima: true },
    atuty: [{ t: 'Jasne i przestronne wnętrze, ogromny balkon, klimatyzacja, najwyższa jakość materiałów wnętrza,' }],
    okolica: [{ nazwa: 'Liczne sklepy, KFC, żłobek i przedszkole w bezpośredniej okolicy' }, { nazwa: 'Biedronka', min: 2 }],
    minusy: [{ t: 'Plac zabaw dla dzieci w pezposrednim sąsiedztwie' }] });
  assert.match(t, /Jasne i przestronne wnętrze\./);
  assert.doesNotMatch(t, /ogromny|najwyższa jakość|pezposrednim/);
  assert.match(t, /Blisko: Biedronka \(2\sminuty pieszo\)/, 'nazwa własna wielką literą');
  assert.match(t, /Liczne sklepy, KFC, żłobek i przedszkole w bezpośredniej okolicy\./);
  assert.equal((t.split('Najważniejsze')[0].match(/klimatyzac/gi) || []).length, 1, 'klimatyzacja raz, nie w każdym akapicie');
  console.log('----- Z WPISÓW -----\n' + t + '\n');
});
console.log(`\nModel: ${ok} testów OK`);

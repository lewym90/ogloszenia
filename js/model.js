// AM Oferty — model karty nieruchomości: pola, generator ogłoszenia (bez AI), kontrola słów, checklista.
// Czyste funkcje, działają w przeglądarce i w Node (testy).

export const TRANSAKCJE = { sprzedaz: 'Sprzedaż', najem: 'Wynajem' };
export const RODZAJE = { mieszkanie: 'Mieszkanie', dom: 'Dom', lokal: 'Lokal użytkowy', dzialka: 'Działka', pokoj: 'Pokój', garaz: 'Garaż / miejsce postojowe' };
export const STATUSY = {
  przygotowanie: 'W przygotowaniu', gotowa: 'Gotowa do publikacji', opublikowana: 'Opublikowana',
  rezerwacja: 'Rezerwacja', zakonczona: 'Zakończona',
};
export const ZRODLA = { dok: 'Dokument', pom: 'Pomiar', ogl: 'Oględziny', wl: 'Wg właściciela' };
export const DZIELNICE_LUBLIN = ['Abramowice', 'Bronowice', 'Czechów Południowy', 'Czechów Północny', 'Czuby Południowe', 'Czuby Północne',
  'Dziesiąta', 'Felin', 'Głusk', 'Hajdów-Zadębie', 'Kalinowszczyzna', 'Konstantynów', 'Kośminek', 'Ponikwoda', 'Rury', 'Sławin', 'Sławinek',
  'Stare Miasto', 'Szerokie', 'Śródmieście', 'Tatary', 'Węglin Południowy', 'Węglin Północny', 'Wieniawa', 'Wrotków', 'Za Cukrownią', 'Zemborzyce'];
export const TYPY_POM = ['Salon', 'Salon z aneksem kuchennym', 'Kuchnia', 'Aneks kuchenny', 'Sypialnia', 'Pokój', 'Pokój dziecięcy', 'Gabinet',
  'Łazienka', 'Łazienka z WC', 'WC', 'Przedpokój', 'Garderoba', 'Spiżarnia', 'Pralnia', 'Kotłownia', 'Strych', 'Sala sprzedaży', 'Zaplecze', 'Biuro'];
export const MIEJSCA_ZDJEC = { rzut: 'Rzut', budynek: 'Budynek i wejście', klatka: 'Klatka schodowa', balkon: 'Balkon / taras', widok: 'Widok z okna',
  okolica: 'Okolica', parking: 'Parking / garaż', dzialka: 'Działka / ogród', inne: 'Inne' };
export const WERYFIKACJA = [
  { k: 'kw', t: 'Księga wieczysta sprawdzona (właściciel, hipoteki, roszczenia)', og: 'Księga wieczysta: właściciel, hipoteki, roszczenia', dla: 'sprzedaz' },
  { k: 'kwN', t: 'Właściciel potwierdzony w księdze wieczystej', og: 'Właściciel zgodny z księgą wieczystą', dla: 'najem' },
  { k: 'oplaty', t: 'Zaświadczenie o braku zaległości w opłatach', og: 'Brak zaległości w opłatach (zaświadczenie)' },
  { k: 'meldunek', t: 'Brak osób zameldowanych', og: 'Brak osób zameldowanych', dla: 'sprzedaz' },
  { k: 'mpzp', t: 'Plan miejscowy / warunki zabudowy sprawdzone', og: 'Plan miejscowy / warunki zabudowy' },
  { k: 'pomiar', t: 'Powierzchnia sprawdzona pomiarem', og: 'Powierzchnia zmierzona na miejscu' },
  { k: 'stan', t: 'Stan techniczny obejrzany na miejscu', og: 'Stan techniczny obejrzany na miejscu' },
  { k: 'swiad', t: 'Świadectwo charakterystyki energetycznej sprawdzone', og: 'Świadectwo charakterystyki energetycznej' },
];

// ---------- wyposażenie (w najmie: co jest w lokalu; w sprzedaży: co zostaje w cenie) ----------
export const WYPOSAZENIE = [
  { g: 'Kuchnia', el: { lodowka: 'Lodówka', zmywarka: 'Zmywarka', piekarnik: 'Piekarnik', plyta: 'Płyta grzewcza', okap: 'Okap', mikrofala: 'Mikrofalówka', zabudowaKuch: 'Zabudowa kuchenna' } },
  { g: 'Łazienka i pranie', el: { pralka: 'Pralka', suszarka: 'Suszarka', wanna: 'Wanna', prysznic: 'Prysznic' } },
  { g: 'Meble', el: { szafy: 'Szafy wnękowe', lozko: 'Łóżko', sofa: 'Sofa', naroznik: 'Narożnik', stol: 'Stół z krzesłami', biurko: 'Biurko' } },
  { g: 'Technika i bezpieczeństwo', el: { tv: 'Telewizor', klima: 'Klimatyzacja', internet: 'Światłowód', domofon: 'Domofon', wideodomofon: 'Wideodomofon', drzwiAntyw: 'Drzwi antywłamaniowe', alarm: 'Alarm / monitoring', rolety: 'Rolety zewnętrzne', moskitiery: 'Moskitiery' } },
];
export const WYP_NAZWY = Object.fromEntries(WYPOSAZENIE.flatMap((g) => Object.entries(g.el)));
// lista zaznaczonego wyposażenia w kolejności grup (+ dopisane ręcznie)
export function wyposazenie(o) {
  const w = o.wyp || {};
  const L = WYPOSAZENIE.map((g) => ({ g: g.g, el: Object.entries(g.el).filter(([k]) => w[k]).map(([, n]) => n) })).filter((g) => g.el.length);
  const inne = (o.wypInne || []).map((x) => String(x.t || '').trim()).filter(Boolean);
  if (inne.length) L.push({ g: 'Inne', el: inne });
  return L;
}

// ---------- obsługa: klienci, prezentacje, dokumenty ----------
// Każdy klient / prezentacja / dokument to osobne pole oferty (kl_…, wz_…, dk_…),
// więc dwaj wspólnicy dodający wpisy w tym samym czasie nie nadpisują się nawzajem.
export const KLIENT_STATUSY = { nowy: 'Nowy kontakt', umowiony: 'Umówiony na prezentację', po: 'Po prezentacji', oferta: 'Złożył ofertę', transakcja: 'Transakcja', rezygnacja: 'Rezygnacja' };
export const KLIENT_ZRODLA = { otodom: 'Otodom', olx: 'OLX', facebook: 'Facebook / Instagram', strona: 'Nasza strona', telefon: 'Telefon z baneru', polecenie: 'Polecenie', baza: 'Z naszej bazy', inne: 'Inne' };
export const FINANSOWANIE = { gotowka: 'Gotówka', kredyt: 'Kredyt', decyzja: 'Kredyt z decyzją banku', nieznane: 'Brak informacji' };
export const WIZYTA_STATUSY = { plan: 'Zaplanowana', odbyla: 'Odbyła się', odwolana: 'Odwołana' };
export const DOK_STATUSY = { brak: 'Brak', zamowiony: 'Zamówiony', jest: 'Jest', nd: 'Nie dotyczy' };
export const wpisy = (o, prefiks) => Object.keys(o).filter((k) => k.startsWith(prefiks) && o[k] && typeof o[k] === 'object').map((k) => ({ ...o[k], _k: k }));
export const klienci = (o) => wpisy(o, 'kl_').sort((a, b) => (a.status === 'rezygnacja') - (b.status === 'rezygnacja') || (b.t || 0) - (a.t || 0));
export function wizyty(o) {
  const L = wpisy(o, 'wz_');
  const nad = L.filter((w) => (w.status || 'plan') === 'plan').sort((a, b) => String(a.kiedy || '9').localeCompare(String(b.kiedy || '9')));
  const po = L.filter((w) => (w.status || 'plan') !== 'plan').sort((a, b) => String(b.kiedy || '').localeCompare(String(a.kiedy || '')));
  return { nad, po };
}
// ---------- AML: karta strony transakcji (am_…) — ustawa z 1.03.2018, art. 33–49 ----------
export const AML_ROLE = { sprzedajacy: 'Sprzedający', kupujacy: 'Kupujący', wynajmujacy: 'Wynajmujący', najemca: 'Najemca' };
export const AML_TYPY = { osoba: 'Osoba fizyczna', jdg: 'Przedsiębiorca (JDG)', firma: 'Firma (spółka, inna jednostka)' };
export const AML_DOKUMENTY = { dowod: 'Dowód osobisty', mdowod: 'mDowód (mObywatel)', paszport: 'Paszport', karta: 'Karta pobytu', inny: 'Inny dokument' };
export const AML_SPOSOBY = { osobiscie: 'Osobiście, oryginał dokumentu', mobywatel: 'mObywatel', rejestr: 'Odpis z KRS / CEIDG', inny: 'Inaczej (opisz w notatce)' };
export const AML_PEP = { nie: 'Nie', pep: 'Tak — PEP', rodzina: 'Rodzina PEP', wspolpracownik: 'Współpracownik PEP' };
export const AML_SANKCJE = { brak: 'Brak trafień', trafienie: 'Trafienie — nie zawierać umowy, zawiadomić GIIF' };
export const AML_POZIOMY = { niskie: 'Niskie', standardowe: 'Standardowe', wysokie: 'Wysokie' };
// czynniki wyższego ryzyka (art. 43 ust. 2, art. 44, 46) — każdy oznacza ryzyko wysokie
export const AML_CZYNNIKI = {
  cz_pep: 'PEP, jego rodzina albo bliski współpracownik',
  cz_panstwo: 'Powiązanie z państwem wysokiego ryzyka lub objętym sankcjami',
  cz_gotowka: 'Płatność gotówką lub z niejasnego źródła',
  cz_trzecia: 'Płaci nieznana osoba trzecia lub firma bez związku z klientem',
  cz_struktura: 'Nietypowa lub zbyt złożona struktura własności firmy',
  cz_zdalnie: 'Klient nieobecny fizycznie przy weryfikacji',
  cz_cena: 'Cena wyraźnie odbiegająca od rynkowej albo szybka odsprzedaż',
  cz_pelnomocnik: 'Pełnomocnik bez wyraźnego powodu',
  cz_inwestycja: 'Obywatelstwo lub pobyt w zamian za inwestycje',
};
export const AML_DECYZJE = { tak: 'Potwierdzone — zawiadomić GIIF w 2 dni robocze', nie: 'Niepotwierdzone' };
export const amlKarty = (o) => wpisy(o, 'am_').sort((a, b) => (a.t || 0) - (b.t || 0));
export function amlPoziom(x) {
  if (Object.keys(AML_CZYNNIKI).some((k) => x[k]) || (x.pep && x.pep !== 'nie')) return 'wysokie';
  return x.ryzyko === 'niskie' ? 'niskie' : x.ryzyko || null;
}
// czego brakuje do kompletnej karty (identyfikacja art. 36, weryfikacja art. 37, PEP art. 46, sankcje art. 117, ryzyko art. 33)
export function amlBraki(x) {
  const b = [];
  const typ = x.typ || 'osoba';
  if (typ === 'firma') {
    for (const [k, n] of [['nazwa', 'nazwa firmy'], ['forma', 'forma organizacyjna'], ['adres', 'adres siedziby'], ['repImie', 'osoba reprezentująca'], ['beneficjenci', 'beneficjent rzeczywisty']]) if (!x[k]) b.push(n);
    if (!x.nip && !(x.rejestr && x.rejestrNr)) b.push('NIP albo dane rejestru');
  } else {
    for (const [k, n] of [['imie', 'imię i nazwisko'], ['obywatelstwo', 'obywatelstwo'], ['dokNr', 'seria i numer dokumentu']]) if (!x[k]) b.push(n);
    if (!x.pesel && !(x.dataUr && x.krajUr)) b.push('PESEL albo data i państwo urodzenia');
    if (typ === 'jdg' && (!x.nazwa || !x.nip)) b.push('firma i NIP działalności');
  }
  if (!x.weryfData) b.push('weryfikacja dokumentu');
  if (!x.pep) b.push('status PEP');
  else if (x.pep !== 'nie' && !x.pepZgoda) b.push('zgoda drugiego wspólnika (PEP)');
  if (!x.sankcjeData || !x.sankcje) b.push('sprawdzenie list sankcyjnych');
  if (!amlPoziom(x)) b.push('ocena ryzyka');
  return b;
}
export function amlUsuniecie(x) { // 5 lat od zakończenia współpracy (art. 49)
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(x?.zakonczenie || ''));
  return m ? new Date(+m[1] + 5, +m[2] - 1, +m[3]) : null;
}
export const amlNazwa = (x) => (x.typ === 'firma' ? x.nazwa : x.imie) || 'Strona bez nazwy';

// ---------- RODO: klauzula informacyjna z danych firmy (art. 13 i 14) ----------
export function klauzula(f = {}, dla = 'klient') {
  const z = (v, d) => (String(v || '').trim() || `[${d}]`);
  const wsp = [1, 2].map((i) => `${z(f[`imie${i}`], `imię i nazwisko wspólnika ${i}`)} (${z(f[`firma${i}`], `firma wspólnika ${i}`)}, NIP ${z(f[`nip${i}`], 'NIP')})`).join(' i ');
  const kontakt = `${z(f.email, 'e-mail biura')}, tel. ${z(f.telefon, 'telefon biura')}`;
  const host = z(f.hosting, 'dostawca serwera');
  const L = [`Informacja o przetwarzaniu Pani/Pana danych osobowych`, '',
    `1. Administratorzy. Pani/Pana dane przetwarzają wspólnie ${wsp}, wspólnicy spółki cywilnej ${z(f.nazwaSc, 'nazwa spółki')}, ${z(f.adres, 'adres')}. Każdy z nich przyjmuje i załatwia Pani/Pana sprawy dotyczące danych. Kontakt: ${kontakt}.`];
  if (dla === 'wlasciciel') {
    L.push('2. Cele i podstawy. Przetwarzamy dane, aby zawrzeć i wykonać umowę pośrednictwa (art. 6 ust. 1 lit. b RODO); wykonać obowiązki z ustawy o przeciwdziałaniu praniu pieniędzy oraz finansowaniu terroryzmu i przepisów podatkowych (art. 6 ust. 1 lit. c RODO); ustalić, dochodzić lub bronić roszczeń z umowy — to nasz prawnie uzasadniony interes (art. 6 ust. 1 lit. f RODO).',
      '3. Obowiązek podania danych. Podanie danych jest warunkiem zawarcia umowy. Dane wymagane przez ustawę o przeciwdziałaniu praniu pieniędzy (m.in. PESEL, seria i numer dokumentu tożsamości) musimy zebrać z mocy prawa; bez nich nie możemy zawrzeć umowy ani prowadzić transakcji (art. 41 tej ustawy).',
      `4. Odbiorcy. Dostawca serwera naszej aplikacji (${host}) na podstawie umowy powierzenia; biuro rachunkowe; strony transakcji i notariusz w zakresie potrzebnym do jej zawarcia; Generalny Inspektor Informacji Finansowej i inne organy, gdy wymagają tego przepisy. Nie przekazujemy danych poza Europejski Obszar Gospodarczy.`,
      '5. Jak długo. Dane z umowy — do 31 grudnia szóstego roku po jej zakończeniu (przedawnienie roszczeń, art. 118 Kodeksu cywilnego). Dane zebrane na podstawie przepisów o przeciwdziałaniu praniu pieniędzy — 5 lat od zakończenia współpracy lub transakcji (art. 49 tej ustawy). Dokumenty księgowe — przez okres wymagany przepisami podatkowymi. Jeśli umowa nie zostanie zawarta — 12 miesięcy od zakończenia oferty.');
  } else {
    L.push('2. Cele i podstawy. Przetwarzamy dane, aby odpowiedzieć na Pani/Pana zapytanie, umówić i przeprowadzić prezentację nieruchomości oraz informować o ofercie, o którą Pani/Pan pyta — to nasz prawnie uzasadniony interes (art. 6 ust. 1 lit. f RODO). Jeśli podpisze Pani/Pan z nami umowę pośrednictwa — także w celu jej wykonania (art. 6 ust. 1 lit. b RODO) i wykonania obowiązków z ustawy o przeciwdziałaniu praniu pieniędzy oraz finansowaniu terroryzmu i przepisów podatkowych (art. 6 ust. 1 lit. c RODO).',
      '3. Obowiązek podania danych. Podanie danych jest dobrowolne, ale bez telefonu lub e-maila nie umówimy prezentacji. Przy umowie pośrednictwa i transakcji dane wymagane przez ustawę o przeciwdziałaniu praniu pieniędzy musimy zebrać z mocy prawa.',
      `4. Odbiorcy. Dostawca serwera naszej aplikacji (${host}) na podstawie umowy powierzenia; właściciel nieruchomości — wyłącznie Pani/Pana wrażenia z prezentacji, bez danych kontaktowych; przy transakcji — strony i notariusz; organy państwa, gdy wymagają tego przepisy. Nie przekazujemy danych poza Europejski Obszar Gospodarczy.`,
      '5. Jak długo. 12 miesięcy od ostatniego kontaktu z nami. Jeśli dojdzie do transakcji — 5 lat od jej zawarcia, a dane zebrane na podstawie przepisów o przeciwdziałaniu praniu pieniędzy — 5 lat od zakończenia współpracy lub transakcji (art. 49 tej ustawy).');
  }
  L.push('6. Pani/Pana prawa. Dostęp do danych, ich sprostowanie, usunięcie, ograniczenie przetwarzania i przeniesienie, a także sprzeciw wobec przetwarzania opartego na naszym prawnie uzasadnionym interesie. Usunięcie nie dotyczy danych, które musimy przechowywać z mocy prawa. Skarga do Prezesa Urzędu Ochrony Danych Osobowych (ul. Stawki 2, 00-193 Warszawa).',
    '7. Nie podejmujemy wobec Pani/Pana decyzji wyłącznie automatycznie i nie profilujemy.');
  return L.join('\n');
}
export const firmaUzupelniona = (f = {}) => ['imie1', 'firma1', 'nip1', 'imie2', 'firma2', 'nip2', 'nazwaSc', 'adres', 'email', 'telefon'].every((k) => String(f[k] || '').trim());

// lista dokumentów zależna od transakcji, rodzaju i formy własności
export function dokumentyWymagane(o) {
  const r = o.rodzaj, najem = o.transakcja === 'najem';
  const D = [{ k: 'umowaPosr', n: 'Umowa pośrednictwa (podpisana)' }, { k: 'tytul', n: 'Dokument własności (akt notarialny, postanowienie)' }];
  if (r !== 'pokoj') D.push({ k: 'kw', n: 'Odpis z księgi wieczystej' });
  if (BUD.includes(r)) D.push({ k: 'swiad', n: 'Świadectwo charakterystyki energetycznej' });
  if (['mieszkanie', 'dom', 'lokal'].includes(r)) D.push({ k: 'rzut', n: 'Rzut lokalu / projekt' });
  if (!najem) {
    if (['mieszkanie', 'lokal', 'garaz'].includes(r)) D.push({ k: 'zaswOplaty', n: 'Zaświadczenie o braku zaległości (spółdzielnia / wspólnota)' });
    if (o.wlasnosc === 'spoldzielcze') D.push({ k: 'zaswSpoldz', n: 'Zaświadczenie ze spółdzielni o przysługującym prawie' });
    if (['mieszkanie', 'dom'].includes(r)) D.push({ k: 'meldunek', n: 'Zaświadczenie o braku osób zameldowanych' });
    if (['dom', 'dzialka'].includes(r)) {
      D.push({ k: 'podatek', n: 'Zaświadczenie o niezaleganiu w podatku od nieruchomości' });
      D.push({ k: 'wypis', n: 'Wypis z rejestru gruntów i mapa ewidencyjna' });
      D.push({ k: 'mpzp', n: 'Wypis z planu miejscowego / warunki zabudowy' });
    }
    if (r === 'dom') D.push({ k: 'uzytkowanie', n: 'Pozwolenie na użytkowanie / zawiadomienie o zakończeniu budowy' });
  } else {
    D.push({ k: 'projektUmowy', n: 'Projekt umowy najmu' });
    D.push({ k: 'protokol', n: 'Protokół zdawczo-odbiorczy (ze stanami liczników)' });
    if (o.umowaNajmu === 'okazjonalny') {
      D.push({ k: 'egzekucja', n: 'Oświadczenie najemcy o poddaniu się egzekucji (notariusz)' });
      D.push({ k: 'zgloszenieUS', n: 'Zgłoszenie najmu okazjonalnego do urzędu skarbowego' });
    }
  }
  return D;
}
// standardowe + dopisane ręcznie, ze stanem z oferty
export function dokumenty(o) {
  const std = dokumentyWymagane(o).map((d) => ({ ...d, _k: `dk_${d.k}`, ...(o[`dk_${d.k}`] || {}), std: true }));
  const wlasne = wpisy(o, 'dk_').filter((d) => d.nazwa && !std.some((s) => s._k === d._k)).sort((a, b) => (a.t || 0) - (b.t || 0)).map((d) => ({ ...d, n: d.nazwa }));
  return [...std, ...wlasne];
}

// ---------- pola karty ----------
// t: tekst, n: liczba, w: wybór, b: tak/nie, d: data
const WSZ = ['mieszkanie', 'dom', 'lokal', 'dzialka', 'pokoj', 'garaz'];
const BUD = ['mieszkanie', 'dom', 'lokal', 'pokoj'];
export const SEKCJE = [
  { id: 'podstawy', tytul: 'Podstawy', pola: [
    { k: 'roboczy', e: 'Nazwa robocza', t: 't', pl: 'tylko dla nas, np. Narutowicza 12/4' },
    { k: 'transakcja', e: 'Transakcja', t: 'w', o: TRANSAKCJE },
    { k: 'rodzaj', e: 'Rodzaj', t: 'w', o: RODZAJE },
    { k: 'cena', e: 'Cena', t: 'n', j: 'zł', jNajem: 'zł / mies.' },
    { k: 'cenaNeg', e: 'Cena do negocjacji', t: 'b' },
    { k: 'prowizjaKl', e: 'Prowizja od kupującego / najemcy', t: 'w', o: { brak: 'Brak (płaci właściciel)', tak: 'Tak' } },
    { k: 'prowizjaKlCzynsz', e: 'Prowizja równa miesięcznemu czynszowi (bez opłat administracyjnych)', t: 'b', gdy: (o) => o.prowizjaKl === 'tak' && o.transakcja === 'najem',
      info: (o) => (o.prowizjaKlCzynsz ? (o.cena ? `Teraz: ${zl(o.cena)}. Zmieni się sama, gdy zmienisz cenę najmu.` : 'Wpisz cenę najmu — prowizja przeliczy się sama.') : '') },
    { k: 'prowizjaKlTekst', e: 'Wysokość prowizji od kupującego / najemcy', t: 't', gdy: (o) => o.prowizjaKl === 'tak' && !(o.transakcja === 'najem' && o.prowizjaKlCzynsz), pl: 'np. 2% ceny' },
  ] },
  { id: 'lokalizacja', tytul: 'Lokalizacja', pola: [
    { k: 'miasto', e: 'Miejscowość', t: 't', pl: 'np. Kraków' },
    { k: 'dzielnica', e: 'Dzielnica / osiedle', t: 't', lista: 'dzielnice' },
    { k: 'ulica', e: 'Ulica', t: 't', pl: 'bez numeru' },
    { k: 'pokazUlice', e: 'Pokazuj ulicę w ogłoszeniu', t: 'b' },
  ] },
  { id: 'lokal', tytul: 'Nieruchomość', pola: [
    { k: 'pow', e: 'Powierzchnia', t: 'n', j: 'm²', zr: true },
    { k: 'dzialkaPow', e: 'Powierzchnia działki', t: 'n', j: 'm²', zr: true, dla: ['dom', 'dzialka'] },
    { k: 'pokoje', e: 'Liczba pokoi', t: 'n', dla: ['mieszkanie', 'dom', 'lokal'] },
    { k: 'nieprzechodnie', e: 'Wszystkie pokoje nieprzechodnie', t: 'b', dla: ['mieszkanie', 'dom'] },
    { k: 'pietro', e: 'Piętro (0 = parter)', t: 'n', dla: ['mieszkanie', 'lokal', 'pokoj'] },
    { k: 'pieter', e: 'Liczba pięter w budynku', t: 'n', dla: ['mieszkanie', 'lokal', 'pokoj', 'dom'] },
    { k: 'winda', e: 'Winda', t: 'w', o: { tak: 'Jest', nie: 'Brak' }, dla: ['mieszkanie', 'lokal', 'pokoj'] },
    { k: 'rok', e: 'Rok budowy', t: 'n', zr: true, nieWiem: 'rokNieznany', dla: ['mieszkanie', 'dom', 'lokal', 'pokoj', 'garaz'] },
    { k: 'material', e: 'Budynek', t: 'w', o: { blok: 'Blok', kamienica: 'Kamienica', apartamentowiec: 'Apartamentowiec', szeregowiec: 'Szeregowiec', blizniak: 'Bliźniak', wolnostojacy: 'Wolnostojący', biurowiec: 'Budynek usługowy / biurowy', nieznane: 'Brak informacji' }, dla: BUD },
    { k: 'technologia', e: 'Technologia', t: 'w', o: { cegla: 'Cegła', wielka_plyta: 'Wielka płyta', zelbet: 'Żelbet / monolit', pustak: 'Pustak / bloczek', drewno: 'Drewno', inna: 'Inna', nieznane: 'Brak informacji' }, dla: BUD },
    { k: 'stan', e: 'Stan', t: 'w', o: { gotowy: 'Do zamieszkania', odswiezenie: 'Do odświeżenia', remont: 'Do remontu', wykonczenie: 'Do wykończenia (stan deweloperski)' }, dla: BUD },
    { k: 'ogrzewanie', e: 'Ogrzewanie', t: 'w', o: { miejskie: 'Miejskie', gazowe: 'Gazowe', elektryczne: 'Elektryczne', pompa: 'Pompa ciepła', kominek: 'Kominek', piec: 'Piec / kocioł', inne: 'Inne', nieznane: 'Brak informacji' }, dla: BUD, zr: true },
    { k: 'okna', e: 'Okna', t: 'w', o: { plastikowe: 'Plastikowe', drewniane: 'Drewniane', aluminiowe: 'Aluminiowe', nieznane: 'Brak informacji' }, dla: BUD },
    { k: 'ekspozycja', e: 'Strony świata okien', t: 't', pl: 'np. wschód, zachód', dla: BUD },
    { k: 'balkon', e: 'Balkon / taras / ogródek', t: 'w', o: { brak: 'Brak', balkon: 'Balkon', loggia: 'Loggia', taras: 'Taras', ogrodek: 'Ogródek' }, dla: BUD },
    { k: 'balkonPow', e: 'Powierzchnia balkonu / tarasu / ogródka', t: 'n', j: 'm²', gdy: (o) => o.balkon && o.balkon !== 'brak', dla: BUD },
    { k: 'piwnica', e: 'Piwnica / komórka', t: 'w', o: { brak: 'Brak', piwnica: 'Piwnica', komorka: 'Komórka lokatorska' }, dla: ['mieszkanie', 'pokoj'] },
    { k: 'parking', e: 'Miejsce parkingowe', t: 'w', o: { brak: 'Brak przypisanego', podziemny: 'W garażu podziemnym', naziemny: 'Naziemne przypisane', garaz: 'Garaż', ulica: 'Parking ogólnodostępny' }, dla: WSZ },
    { k: 'parkingCena', e: 'Dopłata za parking (0 = w cenie)', t: 'n', j: 'zł', gdy: (o) => ['podziemny', 'naziemny', 'garaz'].includes(o.parking) },
    { k: 'wlasnosc', e: 'Forma własności', t: 'w', o: { pelna: 'Pełna własność', spoldzielcze: 'Spółdzielcze własnościowe prawo', uzytkowanie: 'Użytkowanie wieczyste' }, zr: true, tylko: 'sprzedaz' },
    { k: 'umeblowanie', e: 'Umeblowanie', t: 'w', o: { tak: 'Umeblowane', czesciowo: 'Częściowo', nie: 'Nieumeblowane' }, tylko: 'najem', dla: BUD },
  ] },
  { id: 'koszty', tytul: 'Koszty i najem', pola: [
    { k: 'czynsz', e: 'Czynsz administracyjny', t: 'n', j: 'zł / mies.', zr: true, dla: ['mieszkanie', 'lokal', 'pokoj', 'garaz'] },
    { k: 'czynszObejmuje', e: 'Czynsz obejmuje', t: 't', pl: 'np. zaliczki na wodę, ogrzewanie, fundusz remontowy', dla: ['mieszkanie', 'lokal', 'pokoj', 'garaz'] },
    { k: 'media', e: 'Media średnio (prąd, gaz, internet)', t: 'n', j: 'zł / mies.', zr: true, dla: BUD },
    { k: 'kaucja', e: 'Kaucja', t: 'n', j: 'zł', tylko: 'najem' },
    { k: 'dostepneOd', e: 'Dostępne od', t: 'd' },
    { k: 'minOkres', e: 'Minimalny okres najmu', t: 'n', j: 'mies.', tylko: 'najem' },
    { k: 'zwierzeta', e: 'Zwierzęta', t: 'w', o: { tak: 'Akceptowane', nie: 'Nie', uzgodnienie: 'Do uzgodnienia' }, tylko: 'najem', dla: BUD },
    { k: 'umowaNajmu', e: 'Rodzaj umowy', t: 'w', o: { okazjonalny: 'Najem okazjonalny', zwykly: 'Zwykła umowa najmu', instytucjonalny: 'Najem instytucjonalny' }, tylko: 'najem' },
  ] },
  { id: 'energia', tytul: 'Świadectwo energetyczne', pola: [
    { k: 'swiad', e: 'Czy świadectwo jest sporządzone?', t: 'w', o: { tak: 'Tak', nie: 'Nie, w przygotowaniu' } },
    { k: 'eu', e: 'EU — energia użytkowa', t: 'n', j: 'kWh/(m²·rok)', gdy: (o) => o.swiad === 'tak' },
    { k: 'ek', e: 'EK — energia końcowa', t: 'n', j: 'kWh/(m²·rok)', gdy: (o) => o.swiad === 'tak' },
    { k: 'ep', e: 'EP — nieodnawialna energia pierwotna', t: 'n', j: 'kWh/(m²·rok)', gdy: (o) => o.swiad === 'tak' },
    { k: 'oze', e: 'Udział odnawialnych źródeł energii', t: 'n', j: '%', gdy: (o) => o.swiad === 'tak' },
    { k: 'co2', e: 'Jednostkowa emisja CO₂', t: 'n', j: 't CO₂/(m²·rok)', gdy: (o) => o.swiad === 'tak' },
    { k: 'swiadNr', e: 'Numer świadectwa (tylko dla nas)', t: 't', gdy: (o) => o.swiad === 'tak' },
    { k: 'swiadDo', e: 'Ważne do', t: 'd', gdy: (o) => o.swiad === 'tak' },
  ] },
  { id: 'wlasciciel', tytul: 'Właściciel i umowa (nie trafia do ogłoszenia)', prywatne: true, pola: [
    { k: 'wlImie', e: 'Imię i nazwisko', t: 't' },
    { k: 'wlTel', e: 'Telefon', t: 't', typ: 'tel' },
    { k: 'wlEmail', e: 'E-mail', t: 't', typ: 'email' },
    { k: 'umowaNr', e: 'Umowa pośrednictwa — numer', t: 't' },
    { k: 'umowaData', e: 'Data umowy', t: 'd' },
    { k: 'umowaDo', e: 'Umowa ważna do', t: 'd' },
    { k: 'wylacznosc', e: 'Na wyłączność', t: 'b' },
    { k: 'prowizjaWl', e: 'Wynagrodzenie od właściciela', t: 't', pl: 'np. 2,5% + VAT' },
    { k: 'notatki', e: 'Notatki', t: 't', dlugi: true },
  ] },
];

export function poleWidoczne(p, o) {
  if (p.dla && o.rodzaj && !p.dla.includes(o.rodzaj)) return false;
  if (p.tylko && o.transakcja && p.tylko !== o.transakcja) return false;
  if (p.gdy && !p.gdy(o)) return false;
  return true;
}

// ---------- formatowanie ----------
const nbsp = ' ';
export function liczba(v, miejsca = 2) {
  if (v === null || v === undefined || v === '' || isNaN(Number(v))) return '';
  const n = Number(v);
  const s = n.toLocaleString('pl-PL', { minimumFractionDigits: 0, maximumFractionDigits: miejsca, useGrouping: true });
  return s.replace(/\s/g, nbsp);
}
export const zl = (v) => `${liczba(Math.round(Number(v)), 0)}${nbsp}zł`;
export const m2 = (v) => `${liczba(v)}${nbsp}m²`;
export function parsujLiczbe(s) {
  if (typeof s === 'number') return s;
  const t = String(s || '').replace(/\s| /g, '').replace(',', '.').replace(/[^0-9.-]/g, '');
  if (t === '' || t === '-' || t === '.') return null;
  const n = Number(t);
  return isFinite(n) ? n : null;
}
export function pokojeSlowo(n) {
  n = Number(n);
  if (n === 1) return 'pokój';
  const r10 = n % 10, r100 = n % 100;
  return r10 >= 2 && r10 <= 4 && (r100 < 12 || r100 > 14) ? 'pokoje' : 'pokoi';
}
export function pietroTekst(o) {
  if (o.pietro === undefined || o.pietro === null || o.pietro === '') return '';
  const p = Number(o.pietro);
  const baza = p === 0 ? 'parter' : p < 0 ? 'suterena' : `${p}.${nbsp}piętro`;
  return o.pieter ? `${baza} z${nbsp}${o.pieter}` : baza;
}
export function data(d) {
  if (!d) return '';
  const [r, m, dz] = String(d).split('-');
  return r && m && dz ? `${dz}.${m}.${r}` : String(d);
}
const MIESIACE = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
// „2026-12-01” → „1 grudnia 2026”
export function dataSlownie(d) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d || ''));
  if (!m || +m[2] < 1 || +m[2] > 12) return data(d);
  return `${Number(m[3])}${nbsp}${MIESIACE[+m[2] - 1]} ${m[1]}`;
}
// wysokość prowizji od kupującego / najemcy: z czynszu (liczona na bieżąco) albo wpisana ręcznie
export function prowizjaKlienta(o) {
  if (o.prowizjaKl !== 'tak') return '';
  if (o.transakcja === 'najem' && o.prowizjaKlCzynsz) return o.cena ? `${zl(o.cena)} (równowartość miesięcznego czynszu najmu, bez opłat administracyjnych)` : '';
  return String(o.prowizjaKlTekst || '').trim();
}
const wg = (o, k) => (o.zr && o.zr[k] === 'wl' ? ' (wg właściciela)' : '');
// „Brak informacji” nigdy nie trafia do ogłoszenia
const wybor = (k, v) => { if (v === 'nieznane') return ''; for (const s of SEKCJE) for (const p of s.pola) if (p.k === k && p.o) return p.o[v] || ''; return ''; };
export const znane = (v) => v !== undefined && v !== null && v !== '' && v !== 'nieznane';
const zdanie = (s) => { s = String(s || '').trim(); if (!s) return ''; s = s[0].toUpperCase() + s.slice(1); return /[.!?…]$/.test(s) ? s : `${s}.`; };
const punkt = (s) => { s = String(s || '').trim().replace(/[.;]+$/, ''); return s ? s[0].toUpperCase() + s.slice(1) : ''; };

function rodzajFraza(o, przypadek = 'mian') {
  const r = o.rodzaj;
  if (r === 'mieszkanie') return o.pokoje ? `mieszkanie ${o.pokoje}-pokojowe` : 'mieszkanie';
  if (r === 'dom') return 'dom';
  if (r === 'lokal') return 'lokal użytkowy';
  if (r === 'dzialka') return 'działka';
  if (r === 'pokoj') return przypadek === 'mian' ? 'pokój' : 'pokój';
  if (r === 'garaz') return 'garaż / miejsce postojowe';
  return 'nieruchomość';
}
const miejsce = (o) => {
  const czesci = [];
  if (o.pokazUlice && o.ulica) czesci.push(`ul.${nbsp}${o.ulica.replace(/^ul\.?\s*/i, '')}`);
  if (o.dzielnica) czesci.push(o.dzielnica);
  if (o.miasto) czesci.push(o.miasto);
  return czesci.join(', ');
};

// ---------- porządkowanie wpisów z pól: literówki, interpunkcja, puste słowa ----------
// Słownik słów, które często pojawiają się w ogłoszeniach. Wyraz spoza słownika, który różni się
// od słowa ze słownika tylko ogonkami albo jedną–dwiema literami, jest poprawiany (bez zgadywania:
// tylko gdy kandydat jest jeden). Nazwy własne w środku zdania (wielka litera) zostają bez zmian.
export const SLOWNIK = ['zalew', 'stacja', 'metro', 'uniwersytet', 'kościół', 'piekarnia', 'plaża', 'jezioro', 'ścieżka', 'droga', 'pętla', 'kino', 'teatr', 'biblioteka', 'targ', 'poczta', 'bank',
  'bezpośrednim', 'bezpośredniej', 'bezpośrednio', 'bezpośredni', 'bezpośrednie', 'sąsiedztwie', 'sąsiedztwo', 'sąsiedztwa',
  'okolicy', 'okolica', 'okolice', 'pobliżu', 'niedaleko', 'blisko', 'odległości', 'spacerem', 'pieszo', 'rowerem', 'samochodem', 'komunikacją',
  'przedszkole', 'przedszkola', 'przedszkolem', 'żłobek', 'żłobka', 'szkoła', 'szkoły', 'szkole', 'podstawowa', 'podstawowej', 'uczelnia', 'uczelni',
  'sklepy', 'sklep', 'sklepów', 'sklepami', 'liczne', 'licznymi', 'supermarket', 'market', 'galeria', 'galerii', 'handlowa', 'handlowe', 'apteka', 'apteki',
  'przychodnia', 'przychodni', 'szpital', 'restauracje', 'restauracja', 'kawiarnie', 'kawiarnia', 'siłownia', 'siłowni', 'basen', 'boisko', 'boiska',
  'przystanek', 'przystanki', 'przystanku', 'tramwajowy', 'tramwajowe', 'tramwaj', 'tramwaju', 'autobusowy', 'autobusowe', 'autobus', 'autobusu', 'kolej',
  'dworzec', 'dworca', 'lotnisko', 'lotniska', 'obwodnica', 'obwodnicy', 'autostrada', 'autostrady', 'centrum', 'centrów', 'rynek', 'rynku',
  'park', 'parku', 'parki', 'zieleń', 'zieleni', 'zielona', 'zielone', 'zielony', 'las', 'lasu', 'rzeka', 'rzeki', 'bulwary', 'bulwarów', 'skwer',
  'plac', 'placu', 'zabaw', 'dzieci', 'dziecka', 'dla', 'rodziny', 'rodzin', 'studentów', 'studenta', 'pary', 'singla', 'osoby', 'pracującej',
  'mieszkanie', 'mieszkania', 'mieszkaniu', 'budynek', 'budynku', 'budynki', 'osiedle', 'osiedla', 'osiedlu', 'strzeżone', 'strzeżonym', 'zamknięte',
  'zamkniętym', 'monitorowane', 'monitoring', 'ochrona', 'recepcja', 'winda', 'windy', 'windą', 'klatka', 'klatce', 'schodowa', 'schodowej',
  'piętro', 'piętrze', 'parter', 'parterze', 'poddasze', 'poddaszu', 'kondygnacja', 'kondygnacji', 'kamienica', 'kamienicy', 'apartamentowiec',
  'apartamentowcu', 'blok', 'bloku', 'balkon', 'balkonu', 'balkonem', 'loggia', 'loggii', 'taras', 'tarasu', 'tarasem', 'ogródek', 'ogródka', 'ogród',
  'ogrodu', 'ogrodem', 'działka', 'działki', 'działce', 'garaż', 'garażu', 'garażem', 'podziemny', 'podziemnym', 'parking', 'parkingu', 'miejsce',
  'miejsca', 'postojowe', 'postojowego', 'komórka', 'komórki', 'lokatorska', 'piwnica', 'piwnicy', 'rowerownia', 'wózkownia',
  'kuchnia', 'kuchni', 'kuchenny', 'kuchennym', 'aneks', 'aneksem', 'salon', 'salonu', 'salonie', 'sypialnia', 'sypialni', 'sypialnie', 'pokój',
  'pokoju', 'pokoje', 'pokoi', 'gabinet', 'gabinetu', 'łazienka', 'łazienki', 'łazience', 'przedpokój', 'przedpokoju', 'garderoba', 'garderobie',
  'spiżarnia', 'pralnia', 'wnętrze', 'wnętrza', 'wnętrzu', 'jasne', 'jasny', 'jasna', 'przestronne', 'przestronny', 'przestronna', 'słoneczne',
  'słoneczny', 'słoneczna', 'ciche', 'cichy', 'cicha', 'cicho', 'spokojna', 'spokojnej', 'spokojne', 'spokojny', 'ustawne', 'ustawny', 'funkcjonalny',
  'funkcjonalne', 'wysokie', 'wysokim', 'sufity', 'sufitami', 'okna', 'okno', 'oknami', 'oknem', 'widok', 'widokiem', 'podwórze', 'podwórza',
  'podwórko', 'ulica', 'ulicy', 'ulicę', 'ruchliwa', 'ruchliwej', 'hałas', 'remont', 'remontu', 'remoncie', 'wyremontowane', 'odświeżenia',
  'wykończenia', 'wykończone', 'wykończony', 'standard', 'standardzie', 'materiały', 'materiałów', 'materiałach', 'jakość', 'jakości', 'meble', 'mebli',
  'umeblowane', 'wyposażone', 'wyposażenie', 'wyposażenia', 'zabudowa', 'zabudowy', 'zabudowie', 'szafy', 'szafa', 'wnękowe', 'wnękowa', 'klimatyzacja',
  'klimatyzacji', 'ogrzewanie', 'ogrzewania', 'podłogowe', 'podłogowym', 'ogrzewaniem', 'miejskie', 'gazowe', 'kominek', 'kominkiem', 'rolety',
  'zewnętrzne', 'drzwi', 'antywłamaniowe', 'domofon', 'wideodomofon', 'światłowód', 'internet', 'telewizor', 'lodówka', 'zmywarka', 'piekarnik',
  'płyta', 'indukcyjna', 'mikrofalówka', 'pralka', 'suszarka', 'prysznic', 'prysznicem', 'wanna', 'wanną', 'liczniki', 'liczników', 'licznika',
  'wymienione', 'wymieniona', 'wymieniony', 'nowe', 'nowa', 'nowy', 'nowym', 'nowej', 'stary', 'stare', 'stara', 'oddzielne', 'osobne',
  'osobna', 'osobny', 'nieprzechodnie', 'przechodni', 'przechodnie', 'właściciel', 'właściciela', 'zwierzęta', 'zwierząt', 'możliwość', 'możliwości',
  'dostępne', 'dostępny', 'dostępna', 'minut', 'minuty', 'minutę', 'kilka', 'kilku', 'kilkanaście', 'również', 'także', 'bardzo', 'dobrze', 'dobra',
  'dobry', 'dobre', 'skomunikowane', 'skomunikowany', 'dojazd', 'dojazdu', 'dojście', 'wyjście', 'wyjściem', 'wejście', 'wejściem', 'zachód',
  'wschód', 'południe', 'północ', 'zachodnią', 'wschodnią', 'południową', 'północną', 'zachodniej', 'wschodniej', 'południowej', 'północnej',
  'stronę', 'strony', 'stronie', 'mniej', 'więcej', 'spółdzielnia', 'spółdzielni', 'wspólnota', 'wspólnoty', 'czynsz', 'czynszu', 'opłaty', 'opłat',
  'zaległości', 'fundusz', 'remontowy', 'zaliczki', 'wodę', 'woda', 'ścieki', 'śmieci', 'wywóz', 'utrzymanie', 'części', 'wspólnych'];

const POLSKIE = 'ąćęłńóśźż', LACINSKIE = 'acelnoszz';
const bezOgonkow = (s) => String(s).toLowerCase().replace(/[ąćęłńóśźż]/g, (c) => LACINSKIE[POLSKIE.indexOf(c)]);
const SLOWNIK_SET = new Set(SLOWNIK);
const SLOWNIK_BEZ = SLOWNIK.map((w) => [bezOgonkow(w), w]);
function odleglosc(a, b) {
  const d = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = d[0]; d[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = d[j];
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return d[b.length];
}
function poprawSlowo(w) {
  const male = w.toLowerCase();
  if (SLOWNIK_SET.has(male)) return w;
  const bez = bezOgonkow(male);
  // jedna litera różnicy tylko w dłuższych słowach i nigdy w końcówce (sklepu ≠ sklepy)
  const prog = male.length >= 6 ? 1 : 0;
  let najlepsze = [], min = 99;
  for (const [b, s] of SLOWNIK_BEZ) {
    if (Math.abs(b.length - bez.length) > prog) continue;
    const d = b === bez ? 0 : prog && b.slice(-2) === bez.slice(-2) ? odleglosc(bez, b) : 99;
    if (d > prog) continue;
    if (d < min) { min = d; najlepsze = [s]; } else if (d === min && !najlepsze.includes(s)) najlepsze.push(s);
  }
  if (najlepsze.length !== 1) return w;
  const s = najlepsze[0];
  return w[0] === w[0].toUpperCase() && w[0] !== w[0].toLowerCase() ? s[0].toUpperCase() + s.slice(1) : s;
}
const LITERY = /[A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż]+/g;
// literówki, wielkie litery, wykrzykniki, spacje i przecinki — tekst jak spod ręki porządnego redaktora
export function oczysc(s) {
  let t = String(s || '').replace(/\s+/g, ' ').trim();
  t = t.replace(/!+/g, '.').replace(/\s+([,.;:])/g, '$1').replace(/([,;:])(?=\S)/g, '$1 ').replace(/[,;:\s]+$/, '').replace(/\.{2,}$/, '.');
  t = t.replace(LITERY, (w, i) => {
    if (w.length >= 5 && w === w.toUpperCase()) w = w.toLowerCase();
    const poczatek = i === 0 || /[.?]\s*$/.test(t.slice(0, i));
    if (!poczatek && w[0] !== w[0].toLowerCase()) return w;
    return poprawSlowo(w);
  });
  return t;
}
const pierwszaWielka = (s) => (s ? s[0].toUpperCase() + s.slice(1) : '');
const pierwszaMala = (s) => (s && s.length > 1 && s[1] === s[1].toLowerCase() ? s[0].toLowerCase() + s.slice(1) : s || '');
// nazwa miejsca: małą literą tylko zwykłe słowo (przystanek, szkoła), nazwy własne (Biedronka, Lidl) zostają
const malaPospolita = (s) => { const m = pierwszaMala(s); return SLOWNIK_SET.has((m.split(/[\s,]/)[0] || '').toLowerCase()) ? m : s; };
const kropka = (s) => { s = String(s || '').trim().replace(/[,;:]+$/, ''); if (!s) return ''; return /[.?…]$/.test(s) ? s : `${s}.`; };
const zdanieZ = (s) => kropka(pierwszaWielka(s));
const zdania = (L) => L.filter(Boolean).join(' ');
const wyliczenie = (L) => (L.length > 1 ? `${L.slice(0, -1).join(', ')} i ${L[L.length - 1]}` : L.join(''));
const pusteFrazy = () => PUSTE_SLOWA.slice(0, -2).map((x) => x.r);
// atut wpisany jako lista po przecinku: bez pustych słów i bez tego, co ogłoszenie już mówi faktami
function atutCzysty(tekst, juz) {
  const czesci = oczysc(tekst).replace(/[.]$/, '').split(/\s*[,;]\s*/).map((x) => x.trim()).filter(Boolean);
  const zostaja = czesci.filter((c) => !pusteFrazy().some((r) => r.test(c)) && !juz.some((r) => r.test(c)));
  return zostaja.length ? zdanieZ(zostaja.join(', ')) : '';
}

// ---------- odmiana i miejsca ----------
const MIASTA = { 'Kraków': 'w Krakowie', 'Lublin': 'w Lublinie', 'Warszawa': 'w Warszawie', 'Wieliczka': 'w Wieliczce', 'Skawina': 'w Skawinie',
  'Niepołomice': 'w Niepołomicach', 'Zabierzów': 'w Zabierzowie', 'Zielonki': 'w Zielonkach', 'Michałowice': 'w Michałowicach', 'Mogilany': 'w Mogilanach',
  'Myślenice': 'w Myślenicach', 'Bochnia': 'w Bochni', 'Tarnów': 'w Tarnowie', 'Nowy Sącz': 'w Nowym Sączu', 'Zakopane': 'w Zakopanem',
  'Oświęcim': 'w Oświęcimiu', 'Chrzanów': 'w Chrzanowie', 'Olkusz': 'w Olkuszu', 'Liszki': 'w Liszkach', 'Krzeszowice': 'w Krzeszowicach',
  'Świątniki Górne': 'w Świątnikach Górnych', 'Kocmyrzów': 'w Kocmyrzowie', 'Świdnik': 'w Świdniku', 'Puławy': 'w Puławach', 'Chełm': 'w Chełmie',
  'Zamość': 'w Zamościu', 'Łęczna': 'w Łęcznej', 'Katowice': 'w Katowicach', 'Wrocław': 'we Wrocławiu', 'Gdańsk': 'w Gdańsku', 'Poznań': 'w Poznaniu',
  'Łódź': 'w Łodzi' };
// „Pokazuj nazwę ulicy”: sama ulica, bez numeru domu
const ulicaTekst = (o) => (o.pokazUlice && o.ulica && String(o.ulica).trim() ? `ul.${nbsp}${String(o.ulica).trim().replace(/^ul\.?\s*/i, '')}` : '');
function gdzieZdanie(o) {
  const m = o.miasto ? String(o.miasto).trim() : '';
  const d = o.dzielnica ? String(o.dzielnica).trim() : '';
  const cz = [];
  if (m) cz.push(MIASTA[m] || `w miejscowości ${m}`);
  if (d) cz.push(/^os(\.|iedl)/i.test(d) ? d : `w dzielnicy ${d}`);
  const u = ulicaTekst(o);
  return cz.length && u ? `${cz.join(', ')} (${u})` : cz.join(', ');
}
const odmiana = (n, a, b, c) => { n = Math.abs(Number(n)); if (n === 1) return a; const r10 = n % 10, r100 = n % 100; return r10 >= 2 && r10 <= 4 && (r100 < 12 || r100 > 14) ? b : c; };
const POKOJOWE = { 1: 'jednopokojowe', 2: 'dwupokojowe', 3: 'trzypokojowe', 4: 'czteropokojowe', 5: 'pięciopokojowe', 6: 'sześciopokojowe' };
const LICZEBNIK = { 2: 'oba', 3: 'wszystkie trzy', 4: 'wszystkie cztery' };
// rzeczownik w zdaniu: [w ogłoszeniu, podmiot, rodzaj gramatyczny, „w …”]
function rzecz(o) {
  const r = o.rodzaj;
  if (r === 'mieszkanie') {
    const n = Number(o.pokoje);
    const lead = n === 1 ? 'kawalerka' : POKOJOWE[n] ? `${POKOJOWE[n]} mieszkanie` : o.pokoje ? `mieszkanie ${o.pokoje}-pokojowe` : 'mieszkanie';
    return [lead, 'Mieszkanie', 'n', 'W mieszkaniu'];
  }
  return { dom: ['dom', 'Dom', 'm', 'W domu'], lokal: ['lokal użytkowy', 'Lokal', 'm', 'W lokalu'], dzialka: ['działka', 'Działka', 'f', ''],
    pokoj: ['pokój', 'Pokój', 'm', ''], garaz: ['garaż lub miejsce postojowe', 'Garaż', 'm', ''] }[r] || ['nieruchomość', 'Nieruchomość', 'f', ''];
}
const ROD = (g, n, m, f) => (g === 'm' ? m : g === 'f' ? f : n);
const BUD_MIEJSC = { blok: 'w bloku', kamienica: 'w kamienicy', apartamentowiec: 'w apartamentowcu', biurowiec: 'w budynku usługowym' };
const DOM_TYP = { wolnostojacy: 'wolnostojący', szeregowiec: 'w zabudowie szeregowej', blizniak: 'w zabudowie bliźniaczej' };
function naPietrze(o) {
  const p = Number(o.pietro);
  return p === 0 ? 'na parterze' : p < 0 ? 'w suterenie' : `na ${o.pietro}.${nbsp}piętrze`;
}
const PARK_MIEJSCE = { podziemny: 'miejsce w garażu podziemnym', naziemny: 'przypisane miejsce naziemne', garaz: 'garaż' };
function parkingFraza(o, najem) {
  const baza = PARK_MIEJSCE[o.parking];
  if (!baza) return '';
  const cena = podane(o.parkingCena) ? Number(o.parkingCena) : null;
  const w = o.parkingWarunek;
  if (w === 'w_cenie') return `${baza} w${nbsp}cenie`;
  if (w === 'doplata') return cena ? `${baza} za dopłatą ${zl(cena)}${najem ? '/mies.' : ''}` : `${baza} za dopłatą`;
  if (w === 'osobno') return cena ? `${baza} do kupienia osobno za ${zl(cena)}` : `${baza} do kupienia osobno`;
  if (w === 'wynajem') return cena ? `${baza} do wynajęcia za ${zl(cena)}/mies.` : `${baza} do wynajęcia`;
  if (cena === null) return baza;
  return cena === 0 ? `${baza} w${nbsp}cenie` : `${baza} za dopłatą ${zl(cena)}${najem ? '/mies.' : ''}`;
}
const KIERUNKI = [['wschód', 'rano'], ['południe', 'w ciągu dnia'], ['zachód', 'po południu']];
const POKOJ_TYP = /^(salon|sypialnia|pokój|gabinet)/i;

// ---------- koszty i warunki: każda kwota, kto płaci i ile razem — bez niespodzianek ----------
const RACHUNKI = [['prad', 'prąd'], ['gaz', 'gaz'], ['internet', 'internet']];
const podane = (v) => v !== undefined && v !== null && v !== '';
export function koszty(o) {
  const najem = o.transakcja === 'najem';
  const k = [];
  const czynsz = podane(o.czynsz);
  if (o.cena) {
    if (najem) {
      let t = `Najem: ${zl(o.cena)}/mies.${o.cenaNeg ? ' (do negocjacji)' : ''}`;
      if (czynsz) t += o.czynszKto === 'w_cenie' ? `, czynsz administracyjny wliczony${wg(o, 'czynsz')}` : ` + czynsz administracyjny ${zl(o.czynsz)}/mies.${wg(o, 'czynsz')}`;
      k.push(t);
    } else {
      k.push(`Cena: ${zl(o.cena)}${o.pow ? ` (${zl(Number(o.cena) / Number(o.pow))}/m²)` : ''}${o.cenaNeg ? ', do negocjacji' : ''}`);
    }
  }
  if (czynsz && (!najem || !o.cena)) {
    const obej = !najem && o.czynszObejmuje ? `, obejmuje: ${oczysc(o.czynszObejmuje).replace(/\.$/, '')}` : '';
    k.push(`Czynsz administracyjny: ${zl(o.czynsz)}/mies.${wg(o, 'czynsz')}${obej}`);
  }
  let razem = najem && o.cena ? Number(o.cena) : null;
  if (razem !== null && czynsz && o.czynszKto !== 'w_cenie') razem += Number(o.czynsz);
  const wTym = [], ponad = [];
  if (najem) {
    for (const [klucz, nazwa] of RACHUNKI) {
      const v = o[klucz], kw = o[`${klucz}Kwota`];
      if (v === 'licznik') ponad.push(`${nazwa} według licznika`);
      else if (v === 'najemca') ponad.push(`${nazwa} we własnym zakresie`);
      else if (v === 'w_cenie') wTym.push(nazwa);
      else if (v === 'ryczalt' || v === 'oplata') {
        const co = v === 'ryczalt' ? 'ryczałt' : 'dopłata';
        if (kw) { wTym.push(`${co} za ${nazwa} ${zl(kw)}`); if (razem !== null) razem += Number(kw); } else ponad.push(`${nazwa} (${co})`);
      }
    }
  }
  if (o.media && !(najem && (o.prad || o.gaz))) {
    if (najem && razem !== null) ponad.push(`media, średnio ok. ${zl(o.media)}`);
    else k.push(`Media: średnio ok. ${zl(o.media)}/mies.${wg(o, 'media')}`);
  }
  if (razem !== null) k.push(`Razem co miesiąc: ${zl(razem)}${wTym.length ? ` (w tym ${wyliczenie(wTym)})` : ''}${ponad.length ? ` + ${wyliczenie(ponad)}` : ''}`);
  if (najem && o.kaucja) k.push(`Kaucja: ${zl(o.kaucja)} (zwrotna)`);
  if (o.prowizjaKl === 'brak') k.push(`Prowizja: ${najem ? 'najemca' : 'kupujący'} nie płaci`);
  else if (prowizjaKlienta(o)) k.push(`Prowizja biura: ${o.transakcja === 'najem' && o.prowizjaKlCzynsz ? `${zl(o.cena)} (równowartość miesięcznego czynszu najmu)` : prowizjaKlienta(o)}`);
  const prow = o.prowizjaKl === 'brak' ? 0 : o.prowizjaKl === 'tak' && o.prowizjaKlCzynsz && o.cena ? Number(o.cena) : null;
  if (razem !== null && prow !== null) {
    const co = ['pierwszy miesiąc', o.kaucja ? 'kaucja' : '', prow ? 'prowizja' : ''].filter(Boolean);
    k.push(`Na start: ${zl(razem + Number(o.kaucja || 0) + prow)} (${wyliczenie(co)})`);
  }
  return k;
}
export function warunki(o) {
  if (o.transakcja !== 'najem') return [];
  const w = [];
  const u = { okazjonalny: 'najem okazjonalny', zwykly: 'umowa najmu', instytucjonalny: 'najem instytucjonalny' }[o.umowaNajmu];
  if (u) w.push(`${u}${o.minOkres ? ` na minimum ${o.minOkres}${nbsp}mies.` : ''}`);
  else if (o.minOkres) w.push(`minimum ${o.minOkres}${nbsp}mies.`);
  const z = { tak: 'zwierzęta mile widziane', nie: 'bez zwierząt', uzgodnienie: 'zwierzęta do uzgodnienia' }[o.zwierzeta];
  if (z) w.push(z);
  return w;
}
// blok faktów na końcu ogłoszenia: krótko, „etykieta: wartość”
export function fakty(o) {
  const najem = o.transakcja === 'najem';
  const f = koszty(o);
  const park = parkingFraza(o, najem);
  if (park) f.push(`Parking: ${park}`);
  else if (o.parking === 'ulica') f.push('Parking: ogólnodostępny, bez przypisanego miejsca');
  const wa = warunki(o);
  if (wa.length) f.push(`Warunki: ${wa.join(' · ')}`);
  if (o.dostepneOd) f.push(`Dostępne od: ${dataSlownie(o.dostepneOd)}`);
  const lok = [];
  if (o.pow) lok.push(`${m2(o.pow)}${wg(o, 'pow')}`);
  if (o.pokoje) lok.push(`${o.pokoje} ${pokojeSlowo(o.pokoje)}`);
  const pt = pietroTekst(o);
  if (pt) lok.push(`piętro ${Number(o.pietro) === 0 ? 'parter' : Number(o.pietro) < 0 ? 'suterena' : o.pietro}${o.pieter ? ` z${nbsp}${o.pieter}` : ''}${o.winda === 'tak' ? ', winda' : o.winda === 'nie' ? ', bez windy' : ''}`);
  if (o.balkon && o.balkon !== 'brak') lok.push(`${wybor('balkon', o.balkon).toLowerCase()}${o.balkonPow ? ` ${m2(o.balkonPow)}` : ''}`);
  if (o.piwnica && o.piwnica !== 'brak') lok.push(wybor('piwnica', o.piwnica).toLowerCase());
  if (lok.length) f.push(`Powierzchnia: ${lok.join(' · ')}`);
  if (o.dzialkaPow) f.push(`Działka: ${m2(o.dzialkaPow)}${wg(o, 'dzialkaPow')}`);
  const bud = [wybor('material', o.material), wybor('technologia', o.technologia)].filter(Boolean).join(', ').toLowerCase();
  const b2 = [bud, o.rok ? `${o.rok}${nbsp}r.${wg(o, 'rok')}` : ''].filter(Boolean).join(', ');
  const bl = [b2, znane(o.ogrzewanie) ? `ogrzewanie ${wybor('ogrzewanie', o.ogrzewanie).toLowerCase()}${wg(o, 'ogrzewanie')}` : ''].filter(Boolean);
  if (bl.length) f.push(`Budynek: ${bl.join(' · ')}`);
  if (!najem && o.wlasnosc) f.push(`Forma własności: ${wybor('wlasnosc', o.wlasnosc).toLowerCase()}${wg(o, 'wlasnosc')}`);
  if (o.swiad === 'tak') {
    const e = [];
    if (o.eu !== undefined) e.push(`EU ${liczba(o.eu)} kWh/(m²·rok)`);
    if (o.ek !== undefined) e.push(`EK ${liczba(o.ek)} kWh/(m²·rok)`);
    if (o.ep !== undefined) e.push(`EP ${liczba(o.ep)} kWh/(m²·rok)`);
    if (o.oze !== undefined) e.push(`udział OZE ${liczba(o.oze)}%`);
    if (o.co2 !== undefined) e.push(`emisja CO₂ ${liczba(o.co2, 4)} t CO₂/(m²·rok)`);
    if (e.length) f.push(`Świadectwo energetyczne: ${e.join('; ')}`);
  } else if (o.swiad === 'nie') f.push('Świadectwo energetyczne: w przygotowaniu');
  return f;
}

// ---------- tytuł i wstęp ----------
export function tytul(o) {
  if (o.tytul && o.tytul.trim()) return o.tytul.trim();
  const cz = [];
  const r = o.rodzaj;
  if (r === 'mieszkanie' && o.pokoje) cz.push(`${o.pokoje} ${pokojeSlowo(o.pokoje)}`);
  else cz.push(RODZAJE[r] || 'Nieruchomość');
  if (o.pow) cz.push(m2(o.pow));
  if (ulicaTekst(o)) cz.push(ulicaTekst(o));
  if (o.dzielnica) cz.push(o.dzielnica);
  else if (o.miasto) cz.push(o.miasto);
  let t = cz.join(', ');
  const dodatki = [];
  if (o.balkon && o.balkon !== 'brak') dodatki.push(`${wybor('balkon', o.balkon).toLowerCase()}${o.balkonPow ? ` ${m2(o.balkonPow)}` : ''}`);
  if (['podziemny', 'garaz'].includes(o.parking)) dodatki.push(o.parking === 'podziemny' ? 'garaż podziemny' : 'garaż');
  if (o.nieprzechodnie && Number(o.pokoje) > 1) dodatki.push('pokoje nieprzechodnie');
  if (o.wyp && o.wyp.klima) dodatki.push('klimatyzacja');
  if (dodatki.length) t += ` — ${dodatki.slice(0, 2).join(', ')}`;
  return t;
}
const STAN_ZDANIE = { odswiezenie: 'do odświeżenia', remont: 'do remontu', wykonczenie: 'w stanie deweloperskim' };
export function wstepAuto(o) {
  const najem = o.transakcja === 'najem';
  const [lead, podmiot, g] = rzecz(o);
  const gdzie = gdzieZdanie(o);
  const z = [`${najem ? 'Do wynajęcia' : 'Na sprzedaż'} ${lead}${o.pow ? ` o powierzchni ${m2(o.pow)}` : ''}${gdzie ? ` ${gdzie}` : ''}.`];
  const rok = o.rok ? ` z${nbsp}${o.rok}${nbsp}roku` : '';
  const winda = o.winda === 'tak' ? ', z windą' : o.winda === 'nie' ? ', bez windy' : '';
  if (podane(o.pietro) && o.rodzaj !== 'dom') {
    const bud = BUD_MIEJSC[o.material] || (rok ? 'w budynku' : '');
    z.push(`${podmiot} jest ${naPietrze(o)}${bud ? ` ${bud}${rok}` : ''}${winda}.`);
  } else if (o.rodzaj === 'dom' && (DOM_TYP[o.material] || rok)) {
    z.push(`Dom${DOM_TYP[o.material] ? ` ${DOM_TYP[o.material]}` : ''}${rok}.`);
  } else if (rok) {
    z.push(`${pierwszaWielka(wybor('material', o.material) || 'Budynek')}${rok}.`);
  }
  const st = [];
  if (najem && o.umeblowanie && wybor('umeblowanie', o.umeblowanie)) {
    st.push({ tak: ROD(g, 'umeblowane', 'umeblowany', 'umeblowana'), czesciowo: ROD(g, 'częściowo umeblowane', 'częściowo umeblowany', 'częściowo umeblowana'),
      nie: ROD(g, 'nieumeblowane', 'nieumeblowany', 'nieumeblowana') }[o.umeblowanie]);
  }
  if (o.stan === 'gotowy') st.push(o.rodzaj === 'lokal' ? 'gotowy do użytkowania' : ROD(g, 'gotowe do zamieszkania', 'gotowy do zamieszkania', 'gotowa do zamieszkania'));
  else if (STAN_ZDANIE[o.stan]) st.push(STAN_ZDANIE[o.stan]);
  if (o.dostepneOd) st.push(`${ROD(g, 'dostępne', 'dostępny', 'dostępna')} od ${dataSlownie(o.dostepneOd)}`);
  if (st.length) z.push(`${z.length > 1 && z[1].startsWith(podmiot) ? 'Jest' : `${podmiot} jest`} ${wyliczenie(st)}.`);
  return z.join(' ');
}
export const tytulAuto = (o) => tytul({ ...o, tytul: '' });

// ---------- opis pełny (Otodom, OLX, strona): proza o nieruchomości, na końcu fakty ----------
export function akapity(o) {
  const najem = o.transakcja === 'najem';
  const [lead, podmiot, g, wSrodku] = rzecz(o);
  const A = [];

  // 1. wstęp: co, gdzie, w jakim budynku, od kiedy
  if (o.lead && o.lead.trim()) A.push(zdanieZ(oczysc(o.lead)));
  else A.push(wstepAuto(o));

  // 2. układ i wnętrze
  const p2 = [];
  const n = Number(o.pokoje);
  if (o.nieprzechodnie && n > 1) p2.push(zdanieZ(`${LICZEBNIK[n] || 'wszystkie'} pokoje są osobne, nieprzechodnie`));
  const pom = (o.pom || []).filter((p) => p && (p.nazwa || p.typ));
  if (pom.length) {
    const nazwy = pom.map((p) => { const m = p.mRzut ?? p.m; return `${pierwszaMala(oczysc(p.nazwa || p.typ))}${m ? ` (${m2(m)})` : ''}`; });
    p2.push(`${wSrodku || 'Układ:'}${wSrodku ? (nazwy.length > 1 ? ' są:' : ' jest:') : ''} ${wyliczenie(nazwy)}.`);
    for (const p of pom) {
      if (!p.opis) continue;
      const op = pierwszaMala(oczysc(p.opis).replace(/\.$/, ''));
      p2.push(zdanieZ(`${oczysc(p.nazwa || p.typ)}${/^(z|ze|w|we|na|od|do|po|przy|bez)\s/.test(op) ? ' ' : ': '}${op}`));
    }
  }
  const juz = [];
  if (o.balkon && o.balkon !== 'brak') juz.push(/balkon|taras|loggi|ogród/i);
  if (o.wyp && o.wyp.klima) juz.push(/klimatyzac/i);
  if (o.winda === 'tak') juz.push(/\bwind/i);
  if (o.nieprzechodnie) juz.push(/nieprzechodn/i);
  for (const a of o.atuty || []) { const t = a && atutCzysty(a.t, juz); if (t) p2.push(t); }
  if (zdania(p2)) A.push(zdania(p2));

  // 3. balkon, światło, ciepło, parking
  const p3 = [];
  if (o.balkon && o.balkon !== 'brak') {
    const b = wybor('balkon', o.balkon);
    p3.push(o.balkonPow ? `${b} ma ${m2(o.balkonPow)}.` : `Do ${{ mieszkanie: 'mieszkania', dom: 'domu', lokal: 'lokalu', pokoj: 'pokoju' }[o.rodzaj] || 'nieruchomości'} należy ${b.toLowerCase()}.`);
  }
  if (o.ekspozycja) {
    const e = oczysc(o.ekspozycja).replace(/\.$/, '');
    const pory = KIERUNKI.filter(([k]) => e.toLowerCase().includes(k)).map(([, p]) => p);
    const mat = znane(o.okna) && o.okna !== 'plastikowe' ? ` (${wybor('okna', o.okna).toLowerCase()})` : '';
    p3.push(`Okna${mat} wychodzą na ${pierwszaMala(e)}${pory.length ? `, więc słońce jest tu ${wyliczenie(pory)}` : ''}.`);
  } else if (znane(o.okna) && o.okna !== 'plastikowe') p3.push(`Okna są ${wybor('okna', o.okna).toLowerCase()}.`);
  const klima = !!(o.wyp && o.wyp.klima);
  if (znane(o.ogrzewanie)) p3.push(`Ogrzewanie ${wybor('ogrzewanie', o.ogrzewanie).toLowerCase()}${klima ? ', a na upały klimatyzacja' : ''}.`);
  else if (klima) p3.push(`${podmiot} ma klimatyzację.`);
  if (PARK_MIEJSCE[o.parking]) p3.push(`Do dyspozycji jest ${PARK_MIEJSCE[o.parking]}.`);
  if (zdania(p3)) A.push(zdania(p3));

  // 4. wyposażenie
  const wy = wyposazenie(o);
  if (wy.length || o.wypUwagi) {
    const PRZED = { 'Kuchnia': 'W kuchni:', 'Łazienka i pranie': 'W łazience:', 'Meble': 'Meble:', 'Technika i bezpieczeństwo': 'Do tego:', 'Inne': 'Zostaje też:' };
    const p4 = [];
    for (const gr of wy) {
      const el = gr.el.filter((x) => !(klima && x === 'Klimatyzacja')).map((x, i) => (gr.g === 'Inne' ? pierwszaMala(oczysc(x)) : x.toLowerCase()));
      if (el.length) p4.push(`${PRZED[gr.g] || `${gr.g}:`} ${wyliczenie(el)}.`);
    }
    if (o.wypUwagi) p4.push(zdanieZ(oczysc(o.wypUwagi)));
    if (zdania(p4)) A.push(`${najem ? '' : 'W cenie zostaje wyposażenie. '}${zdania(p4)}`);
  }

  // 5. okolica i to, co warto wiedzieć — zdaniami
  const p5 = [];
  const ok = (o.okolica || []).filter((x) => x && x.nazwa);
  const jak = { pieszo: 'pieszo', rower: 'rowerem', auto: 'autem', mpk: 'komunikacją' };
  const zCzasem = ok.filter((x) => x.min).map((x) => `${malaPospolita(oczysc(x.nazwa).replace(/\.$/, ''))} (${x.min}${nbsp}${odmiana(x.min, 'minuta', 'minuty', 'minut')} ${jak[x.jak] || 'pieszo'})`);
  if (zCzasem.length) p5.push(`Blisko: ${wyliczenie(zCzasem)}.`);
  for (const x of ok.filter((y) => !y.min)) p5.push(zdanieZ(oczysc(x.nazwa)));
  const mi = (o.minusy || []).map((m) => m && oczysc(m.t).replace(/\.$/, ''))
    .filter((x) => x && !(o.winda === 'nie' && /^(brak|bez) windy\b/i.test(x)));
  if (mi.length) p5.push(`Warto wiedzieć: ${mi.map((x, i) => (i ? pierwszaWielka(x) : pierwszaMala(x))).join('. ')}.`);
  if (zdania(p5)) A.push(zdania(p5));

  // 6. co sprawdziliśmy
  const w = o.weryf || {};
  const spr = WERYFIKACJA.filter((x) => (!x.dla || x.dla === o.transakcja) && w[x.k]?.ok).map((x) => SPRAWDZILISMY[x.k]);
  if (spr.length) A.push(`Przed publikacją sprawdziliśmy ${wyliczenie(spr)}.`);
  return A;
}
const SPRAWDZILISMY = { kw: 'księgę wieczystą (właściciel, hipoteki, roszczenia)', kwN: 'zgodność właściciela z księgą wieczystą',
  oplaty: 'brak zaległości w opłatach', meldunek: 'brak osób zameldowanych', mpzp: 'plan miejscowy lub warunki zabudowy',
  pomiar: 'powierzchnię pomiarem na miejscu', stan: 'stan techniczny na miejscu', swiad: 'świadectwo charakterystyki energetycznej' };

export function opis(o, ctx = {}) {
  const A = akapity(o);
  const f = fakty(o);
  if (f.length) A.push(`Najważniejsze informacje\n${f.join('\n')}`);
  if ((o.zdj || []).some((z) => z.wiz)) A.push('Zdjęcia oznaczone „Wizualizacja” pokazują pomieszczenia z meblami dodanymi cyfrowo. Obok każdej wizualizacji jest oryginalne zdjęcie.');
  if ((o.zdj || []).some((z) => z.pom === 'rzut')) A.push('Rzut lokalu jest w galerii zdjęć.');
  A.push('Zapraszamy na prezentację.');
  const ag = ctx.agent || {};
  const st = [`${ag.firma || 'AM Nieruchomości'}${ag.haslo ? ` — ${ag.haslo}` : ''}`];
  if (ag.nazwa || ag.telefon) st.push(`Kontakt: ${[ag.nazwa, ag.telefon].filter(Boolean).join(', tel. ')}`);
  A.push(st.join('\n'));
  return A.join('\n\n');
}

// ---------- krótka wersja (Facebook, Instagram) ----------
export function krotki(o, ctx = {}) {
  const najem = o.transakcja === 'najem';
  const l = [];
  l.push(`${najem ? 'DO WYNAJĘCIA' : 'NA SPRZEDAŻ'} | ${tytul(o)}`);
  l.push('');
  const f = [];
  if (o.cena) f.push(`${zl(o.cena)}${najem ? '/mies.' : ''}${o.cenaNeg ? ' (do negocjacji)' : ''}`);
  if (najem && o.czynsz) f.push(`+ czynsz adm. ${zl(o.czynsz)}`);
  if (najem && o.kaucja) f.push(`kaucja ${zl(o.kaucja)}`);
  if (f.length) l.push(f.join(', '));
  const g = [];
  if (o.pow) g.push(m2(o.pow));
  if (o.pokoje) g.push(`${o.pokoje} ${pokojeSlowo(o.pokoje)}`);
  const pt = pietroTekst(o); if (pt) g.push(pt);
  if (o.rok) g.push(`rok ${o.rok}`);
  if (g.length) l.push(g.join(' · '));
  const at = (o.atuty || []).map((a) => punkt(a.t)).filter(Boolean).slice(0, 3);
  if (at.length) { l.push(''); at.forEach((a) => l.push(`– ${a}`)); }
  if (o.dostepneOd) l.push(`Dostępne od ${data(o.dostepneOd)}`);
  if (o.prowizjaKl === 'brak') l.push(`${najem ? 'Najemca' : 'Kupujący'} nie płaci prowizji.`);
  else if (prowizjaKlienta(o)) l.push(`Prowizja od ${najem ? 'najemcy' : 'kupującego'}: ${prowizjaKlienta(o)}.`);
  const ag = ctx.agent || {};
  l.push('');
  l.push(`${ag.firma || 'AM Nieruchomości'}${ag.nazwa ? ` · ${ag.nazwa}` : ''}${ag.telefon ? ` · ${ag.telefon}` : ''}`);
  return l.join('\n');
}

// ---------- pola do formularza Otodom/OLX (kopiowanie po kolei) ----------
export function polaPortalu(o) {
  const najem = o.transakcja === 'najem';
  const x = [];
  const dodaj = (e, v) => { if (v !== undefined && v !== null && v !== '') x.push({ e, v: String(v) }); };
  dodaj('Tytuł', tytul(o));
  dodaj(najem ? 'Cena najmu (zł/mies.)' : 'Cena (zł)', o.cena);
  dodaj('Powierzchnia (m²)', o.pow !== undefined ? String(o.pow).replace('.', ',') : '');
  dodaj('Liczba pokoi', o.pokoje);
  dodaj('Piętro', o.pietro === 0 ? 'parter' : o.pietro);
  dodaj('Liczba pięter', o.pieter);
  dodaj('Rok budowy', o.rok);
  dodaj('Rodzaj zabudowy', wybor('material', o.material));
  dodaj('Materiał budynku', wybor('technologia', o.technologia));
  dodaj('Stan wykończenia', wybor('stan', o.stan));
  dodaj('Ogrzewanie', wybor('ogrzewanie', o.ogrzewanie));
  dodaj('Okna', wybor('okna', o.okna));
  dodaj('Winda', o.winda === 'tak' ? 'tak' : o.winda === 'nie' ? 'nie' : '');
  dodaj('Balkon / taras / ogródek', o.balkon && o.balkon !== 'brak' ? wybor('balkon', o.balkon) : '');
  dodaj('Miejsce parkingowe', o.parking && o.parking !== 'brak' ? wybor('parking', o.parking) : '');
  dodaj('Czynsz (zł/mies.)', o.czynsz);
  if (najem) { dodaj('Kaucja (zł)', o.kaucja); dodaj('Umeblowanie', wybor('umeblowanie', o.umeblowanie)); }
  if (!najem) dodaj('Forma własności', wybor('wlasnosc', o.wlasnosc));
  dodaj(najem ? 'Wyposażenie (do zaznaczenia)' : 'W cenie zostaje (do zaznaczenia)', wyposazenie(o).flatMap((g) => g.el).join(', '));
  dodaj('Dostępne od', data(o.dostepneOd));
  dodaj('Powierzchnia działki (m²)', o.dzialkaPow);
  if (o.swiad === 'tak') {
    dodaj('EU (kWh/(m²·rok))', o.eu); dodaj('EK (kWh/(m²·rok))', o.ek); dodaj('EP (kWh/(m²·rok))', o.ep);
    dodaj('Udział OZE (%)', o.oze); dodaj('Emisja CO₂ (t CO₂/(m²·rok))', o.co2);
  }
  dodaj('Lokalizacja', miejsce(o));
  return x;
}

// ---------- kontrola słów ----------
export const PUSTE_SLOWA = [
  { r: /perełk/i, p: 'Pusty slogan. Napisz, co konkretnie wyróżnia nieruchomość.' },
  { r: /okazj/i, p: 'Ocena „okazja” to sprawa kupującego. Podaj cenę za m² na tle podobnych transakcji.' },
  { r: /unikat|unikaln/i, p: 'Nic nie mówi. Napisz, czego nie ma w innych ofertach.' },
  { r: /wyjątkow|niepowtarzaln/i, p: 'Opinia zamiast faktu. Zastąp konkretem.' },
  { r: /must\s*see|\bhit\b/i, p: 'Język z tablic ogłoszeń. Zastąp faktem.' },
  { r: /rewelacyjn|fenomenaln|bajeczn|zjawiskow|cudown|fantastyczn|niesamowit|wymarzon|obłędn|genialn|ogromn/i, p: 'Przymiotnik bez treści. Opisz, co widać lub co da się zmierzyć.' },
  { r: /najlepsz|najpiękniejsz|najtańsz|najlepiej|najwyższ/i, p: 'Stopień najwyższy wymaga dowodu. Usuń albo podaj porównanie.' },
  { r: /idealn|perfekcyjn/i, p: 'Każdy ma inny ideał. Napisz, dla kogo i dlaczego.' },
  { r: /luksus|prestiż|ekskluzywn|elitarn/i, p: 'Pokaż to konkretem: materiały, marki, wyposażenie.' },
  { r: /nie przegap|ostatnia szansa|tylko teraz|spiesz|pośpiesz|pospiesz|nie czekaj|szybko się sprzeda/i, p: 'Presja na kupującego. Nie stosujemy.' },
  { r: /piękn|cudn|urocz|klimatyczn|przytuln/i, p: 'Ocena subiektywna. Opisz, co dokładnie widać.' },
  { r: /!/, p: 'Wykrzyknik w ogłoszeniu brzmi jak krzyk. Usuń.' },
  { r: /\b[A-ZĄĆĘŁŃÓŚŹŻ]{5,}\b/, p: 'Słowo pisane wielkimi literami. Pisz normalnie.' },
];
// teksty wpisane ręcznie, które trafiają do ogłoszenia
export function tekstyOgloszenia(o) {
  const t = [];
  if (o.tytul) t.push({ gdzie: 'Tytuł', tekst: o.tytul });
  if (o.lead) t.push({ gdzie: 'Wstęp', tekst: o.lead });
  (o.atuty || []).forEach((a, i) => a.t && t.push({ gdzie: `Atut ${i + 1}`, tekst: a.t }));
  (o.minusy || []).forEach((a, i) => a.t && t.push({ gdzie: `Co warto wiedzieć ${i + 1}`, tekst: a.t }));
  (o.pom || []).forEach((p) => p.opis && t.push({ gdzie: `Pomieszczenie: ${p.nazwa || p.typ}`, tekst: p.opis }));
  (o.okolica || []).forEach((p) => p.nazwa && t.push({ gdzie: 'Okolica', tekst: p.nazwa }));
  (o.wypInne || []).forEach((x) => x.t && t.push({ gdzie: 'Wyposażenie', tekst: x.t }));
  if (o.wypUwagi) t.push({ gdzie: 'Wyposażenie — uwagi', tekst: o.wypUwagi });
  if (o.czynszObejmuje) t.push({ gdzie: 'Czynsz obejmuje', tekst: o.czynszObejmuje });
  if (o.ekspozycja) t.push({ gdzie: 'Strony świata', tekst: o.ekspozycja });
  return t;
}
export function kontrolaSlow(o) {
  const uwagi = [];
  for (const { gdzie, tekst } of tekstyOgloszenia(o)) {
    for (const { r, p } of PUSTE_SLOWA) {
      const m = String(tekst).match(r);
      if (m) {
        // pokaż całe słowo, nie sam rdzeń
        const tx = String(tekst), lit = /[\p{L}\p{N}]/u;
        let a = m.index, z = m.index + m[0].length;
        if (lit.test(m[0])) { while (a > 0 && lit.test(tx[a - 1])) a--; while (z < tx.length && lit.test(tx[z])) z++; }
        uwagi.push({ gdzie, fraza: tx.slice(a, z), porada: p });
      }
    }
  }
  return uwagi;
}

// ---------- checklista ----------
const puste = (v) => v === undefined || v === null || v === '';
// metraż pomieszczenia z dwóch wymiarów (m), zaokrąglony do 0,01 m²
export function metrazZWymiarow(a, b) { const x = Number(a), y = Number(b); return x > 0 && y > 0 ? Math.round(x * y * 100) / 100 : null; }
export function minZdjec(o) { return ['mieszkanie', 'dom', 'lokal'].includes(o.rodzaj) ? 10 : o.rodzaj === 'pokoj' ? 5 : 3; }
export function checklista(o) {
  const L = [];
  const add = (id, tekst, ok, twarde, zakladka, info = '') => L.push({ id, tekst, ok: !!ok, twarde, zakladka, info });
  const r = o.rodzaj, najem = o.transakcja === 'najem';
  const zdj = o.zdj || [];
  const zwykle = zdj.filter((z) => !z.wiz);
  add('podstawy', 'Transakcja i rodzaj nieruchomości wybrane', o.transakcja && r, true, 'karta');
  add('cena', 'Cena podana', !puste(o.cena) && Number(o.cena) > 0, true, 'karta');
  add('prowizja', 'Określone, czy kupujący / najemca płaci prowizję, i w jakiej wysokości', !!o.prowizjaKl && (o.prowizjaKl === 'brak' || !!prowizjaKlienta(o)), true, 'karta');
  add('pow', 'Powierzchnia podana i ma źródło', !puste(o.pow) && o.zr?.pow, true, 'karta', puste(o.pow) ? '' : 'Zaznacz, skąd jest metraż: dokument, pomiar albo wg właściciela.');
  add('lokalizacja', 'Miejscowość podana', !!o.miasto, true, 'karta');
  if (['mieszkanie', 'dom', 'lokal'].includes(r)) add('pokoje', 'Liczba pokoi podana', !puste(o.pokoje), true, 'karta');
  if (['mieszkanie', 'lokal', 'pokoj'].includes(r)) add('pietro', 'Piętro i liczba pięter podane', !puste(o.pietro) && !puste(o.pieter), true, 'karta');
  if (['mieszkanie', 'pokoj'].includes(r)) add('czynsz', 'Czynsz administracyjny podany kwotą', !puste(o.czynsz), true, 'karta');
  if (najem) {
    add('kaucja', 'Kaucja podana', !puste(o.kaucja), true, 'karta');
    add('dostepne', 'Data dostępności podana', !!o.dostepneOd, true, 'karta');
  }
  if (!najem && r !== 'garaz') add('wlasnosc', 'Forma własności podana i ma źródło', o.wlasnosc && o.zr?.wlasnosc, true, 'karta');
  // świadectwo nie zatrzymuje ogłoszenia; gdy jest wpisane jako „Tak”, wskaźniki muszą być pełne (art. 13 ustawy)
  if (o.swiad === 'tak') add('swiadPola', 'Wszystkie 5 wskaźników ze świadectwa wpisane (obowiązek ustawowy)', ['eu', 'ek', 'ep', 'oze', 'co2'].every((k) => !puste(o[k])), true, 'karta');
  if (BUD.includes(r)) {
    const pom = (o.pom || []).filter((p) => p.nazwa || p.typ);
    add('pomieszczenia', 'Lista pomieszczeń z metrażami', pom.length > 0 && pom.every((p) => !puste(p.m)), true, 'karta');
    const bez = pom.filter((p) => !zwykle.some((z) => z.pom === p.id));
    add('zdjPom', 'Każde pomieszczenie ma przynajmniej jedno zdjęcie', pom.length > 0 && bez.length === 0, true, 'zdjecia',
      bez.length ? `Brak zdjęć: ${bez.map((p) => p.nazwa || p.typ).join(', ')}` : '');
  }
  add('zdjIlosc', `Co najmniej ${minZdjec(o)} prawdziwych zdjęć`, zwykle.length >= minZdjec(o), true, 'zdjecia', `Jest ${zwykle.length}.`);
  const gl = zdj.find((z) => z.glowne);
  add('glowne', 'Zdjęcie główne wybrane (prawdziwe zdjęcie — nie wizualizacja i nie rzut)', gl && !gl.wiz && gl.pom !== 'rzut', true, 'zdjecia');
  const wiz = zdj.filter((z) => z.wiz);
  if (wiz.length) add('wiz', 'Każda wizualizacja ma przypięte oryginalne zdjęcie', wiz.every((z) => z.oryg && zdj.some((y) => y.id === z.oryg && !y.wiz)), true, 'zdjecia');
  if (['mieszkanie', 'dom', 'lokal'].includes(r)) add('rzut', 'Rzut z wymiarami dołączony', zdj.some((z) => z.pom === 'rzut'), true, 'zdjecia');
  if (!najem) add('kw', 'Księga wieczysta sprawdzona', o.weryf?.kw?.ok, true, 'weryfikacja');
  const slowa = kontrolaSlow(o);
  add('slowa', 'Bez pustych słów, wykrzykników i presji', slowa.length === 0, true, 'ogloszenie', slowa.length ? `Do poprawy: ${slowa.length}` : '');
  // zalecane
  if (BUD.includes(r)) add('swiad', 'Świadectwo energetyczne: wskaźniki, jeśli właściciel je udostępni', !!o.swiad, false, 'karta');
  if (BUD.includes(r) && r !== 'pokoj') add('rok', 'Rok budowy podany (albo zaznaczone „nie wiem”)', !puste(o.rok) || !!o.rokNieznany, false, 'karta');
  if (BUD.includes(r)) add('ogrzewanie', 'Ogrzewanie podane', !!o.ogrzewanie, false, 'karta');
  add('minusy', '„Co warto wiedzieć” — co najmniej jedna uczciwa uwaga', (o.minusy || []).some((m) => m.t), false, 'karta');
  add('okolica', 'Okolica — co najmniej 3 punkty z czasem dojścia', (o.okolica || []).filter((x) => x.nazwa && x.min).length >= 3, false, 'karta');
  add('atuty', 'Atuty — co najmniej 2 konkretne fakty', (o.atuty || []).filter((a) => a.t).length >= 2, false, 'karta');
  if (najem && BUD.includes(r)) add('wyp', 'Wyposażenie zaznaczone', wyposazenie(o).length > 0 || !!o.wypBrak, false, 'karta');
  if (najem) add('kwN', 'Właściciel potwierdzony w księdze wieczystej', o.weryf?.kwN?.ok, false, 'weryfikacja');
  add('zdjOpisy', 'Zdjęcia przypisane do pomieszczeń / miejsc', zdj.length > 0 && zdj.every((z) => z.pom), false, 'zdjecia');
  return L;
}
// jedna miara gotowości: tylko punkty wymagane do publikacji (zalecane nie obniżają procentu)
export function gotowosc(o) {
  const L = checklista(o);
  const tw = L.filter((x) => x.twarde);
  return { procent: Math.round((tw.filter((x) => x.ok).length / Math.max(1, tw.length)) * 100), braki: tw.filter((x) => !x.ok), zalecane: L.filter((x) => !x.twarde && !x.ok), wszystkieTwarde: tw.every((x) => x.ok) };
}
// punkt kontrolny → ekran, pole do podświetlenia i krótka nazwa braku (spis karty, „Co dalej”)
export const CEL_PUNKTU = {
  podstawy: ['podstawy', 'rodzaj', 'rodzaj nieruchomości'], cena: ['podstawy', 'cena', 'cena'], prowizja: ['podstawy', 'prowizjaKl', 'prowizja klienta'],
  lokalizacja: ['lokalizacja', 'miasto', 'miejscowość'], pow: ['lokal', 'pow', 'powierzchnia i jej źródło'], pokoje: ['lokal', 'pokoje', 'liczba pokoi'],
  pietro: ['lokal', 'pietro', 'piętro'], wlasnosc: ['lokal', 'wlasnosc', 'forma własności i jej źródło'], rok: ['lokal', 'rok', 'rok budowy'], ogrzewanie: ['lokal', 'ogrzewanie', 'ogrzewanie'],
  czynsz: ['koszty', 'czynsz', 'czynsz'], kaucja: ['koszty', 'kaucja', 'kaucja'], dostepne: ['koszty', 'dostepneOd', 'dostępność od'],
  swiad: ['energia', 'swiad', 'świadectwo energetyczne'], swiadPola: ['energia', 'eu', 'wskaźniki ze świadectwa'], pomieszczenia: ['pom', null, 'metraże pomieszczeń'],
  zdjPom: ['zdjecia', null, 'zdjęcia każdego pomieszczenia'], zdjIlosc: ['zdjecia', null, 'liczba zdjęć'], glowne: ['zdjecia', null, 'zdjęcie główne'], wiz: ['zdjecia', null, 'oryginały wizualizacji'],
  rzut: ['zdjecia', null, 'rzut'], zdjOpisy: ['zdjecia', null, 'przypisanie zdjęć'], kw: ['weryfikacja', null, 'księga wieczysta'], kwN: ['weryfikacja', null, 'właściciel w księdze'],
  slowa: ['ogloszenie', null, 'słowa do poprawy'], minusy: ['minusy', null, 'uczciwa uwaga'], okolica: ['okolica', null, '3 miejsca w okolicy'], atuty: ['atuty', null, '2 atuty'], wyp: ['wyp', null, 'wyposażenie'],
};
// pola, które blokują publikację (złota kropka przy etykiecie) — wynikają z checklisty; właściciel i umowa: dane do umowy pośrednictwa
export function polaWymagane(o) {
  const z = new Set(['wlImie', 'wlTel', 'umowaNr', 'umowaData']);
  for (const x of checklista(o)) {
    if (!x.twarde) continue;
    if (x.id === 'podstawy') { z.add('transakcja'); z.add('rodzaj'); continue; }
    if (x.id === 'lokalizacja') { z.add('miasto'); continue; }
    if (x.id === 'pietro') { z.add('pietro'); z.add('pieter'); continue; }
    if (x.id === 'swiadPola') { for (const k of ['eu', 'ek', 'ep', 'oze', 'co2']) z.add(k); continue; }
    const c = CEL_PUNKTU[x.id];
    if (c && c[1]) z.add(c[1]);
  }
  return z;
}
export const STATUSY_WYMAGAJACE = ['gotowa', 'opublikowana'];

export function nowaOferta(id, autor) {
  return { id, transakcja: 'sprzedaz', rodzaj: 'mieszkanie', status: 'przygotowanie', miasto: 'Lublin', pokazUlice: true,
    pom: [], atuty: [], minusy: [], okolica: [], zdj: [], weryf: {}, zr: {}, utworzyl: autor || '' };
}
export const noweId = (n = 10) => {
  const a = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const b = new Uint8Array(n); (globalThis.crypto || {}).getRandomValues?.(b);
  return Array.from(b, (x) => a[x % a.length]).join('');
};

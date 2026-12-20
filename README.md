# Dzikobój

Gra przygodowa w przeglądarce. Odkrywaj wyspy, buduj bazę, walcz z piratami i poluj na Krakena w pojedynkę lub w grupie do 8 osób.

## Uruchomienie lokalne

Wymagany jest Node.js. Do obsługi WebSocket służy biblioteka `ws` z wersją przypiętą w `package-lock.json`.

```sh
npm ci --ignore-scripts
node build.js
node server.js
```

Otwórz http://127.0.0.1:8787/ w przeglądarce. Do gry solo możesz też otworzyć wygenerowany plik `Dzikoboj.html`.

## Wspólna gra

Wybierz **Wspólna gra → Stwórz pokój**. Naciśnij **Esc → Kopiuj link do pokoju** i udostępnij link znajomym. Każdy z linkiem może wejść. Do gry przez internet używaj adresu publicznego serwera.

Gra zapisuje światy solo lokalnie w przeglądarce. Przeniesiesz świat na inny adres przez **Eksportuj** i **Importuj zapis**. Pokoje multiplayer istnieją w pamięci serwera do wyjścia ostatniej osoby lub ponownego uruchomienia serwera.

## Sieć

Serwer wysyła pełny stan przy dołączeniu, a później zmiany. Współrzędne dalekich przeciwników są odświeżane rzadziej. Gdy przeglądarka nie może otworzyć WebSocket, gra korzysta ze strumienia SSE lub zapytań HTTP w tunelu. W menu Esc można włączyć licznik FPS, ping i informację o połączeniu.

Lokalne testy synchronizacji uruchom poleceniem `node --test test/network-delta.test.js`. Porównanie transferu dla jednego i trzech graczy uruchom poleceniem `node test/network-bench.js`.

## Hosting

Plik `render.yaml` definiuje jedną usługę WWW na darmowym planie Render. Serwer odczytuje port ze zmiennej `PORT`. Po połączeniu repozytorium z Render zmiany w gałęzi `main` uruchamiają publikację kolejnej wersji. Aktualizacja może zakończyć trwającą sesję.

# Grădina lui Adam

Acest proiect reprezintă un magazin online simplu pentru vânzarea de legume, conserve și produse artizanale bio. Site‑ul este construit cu Node.js și Express, folosind șabloane EJS pentru afișare. Codul este pregătit pentru a fi rulat local sau publicat online.

## Funcționalități

* **Catalog produse** – listă de produse cu descriere și preț, cu buton „Adaugă în coș”.
* **Coș de cumpărături** – posibilitatea de a adăuga și elimina produse, precum și calculul totalului.
* **Înregistrare și autentificare** – utilizatorii își pot crea cont și pot intra în cont. Un cont implicit de administrator este creat automat (utilizator `admin`, parola `admin123`).
* **Panou de administrare** – vizibil numai pentru utilizatorul administrator; permite adăugarea și ștergerea produselor și vizualizarea comenzilor plasate.
* **Proces de checkout** – utilizatorii conectați pot plasa comenzi. Sunt simulate 3 metode de plată: card (Stripe), PayPal și cash la livrare (fără integrare reală). Comenzile sunt salvate în fișierul `orders.json`.
* **Pagină de contact** – cu formular care trimite mesaje direct către adresa de email furnizată (`sofiaadam471@gmail.com`).

## Cum rulezi proiectul local

1. **Instalează Node.js** – asigură‑te că ai Node.js și npm instalate pe sistemul tău.
2. **Instalează dependențele** – deschide un terminal în directorul proiectului și rulează:

   ```bash
   npm install
   ```

3. **Pornește serverul** – rulează:

   ```bash
   npm start
   ```

   Serverul va porni pe adresa `http://localhost:3000`.

4. **Conectează‑te ca administrator** – folosește datele implicite:
   * Utilizator: `admin`
   * Parolă: `admin123`

   Din panoul de admin poți adăuga/șterge produse și vizualiza comenzile plasate.

### Note:

* Dacă fișierele din directorul `data` nu există, serverul le va crea automat la prima rulare.
* Pentru o utilizare în producție, este recomandat să înlocuiești parola contului de administrator și secretul sesiunii din `server.js`.
* Integrarea plăților cu Stripe sau PayPal este simulată. Pentru plăți reale, trebuie să adaugi cheile de API și să implementezi logica de plată conform documentației furnizorilor.

## Publicare pe Vercel (opțional)

Poți publica această aplicație gratuit pe [Vercel](https://vercel.com/). Urmează pașii:

1. Creează‑ți un cont pe Vercel folosind adresa ta de email.
2. Importă proiectul dintr‑un repository Git (de exemplu, GitHub). Dacă nu ai unul, creează un repository privat și încarcă aceste fișiere.
3. La import, Vercel va detecta automat configurația Node.js. Setează `Build Command` la `npm install` și `Start Command` la `npm start`.
4. Alege un nume pentru proiect. Domeniul implicit va fi de forma `gradina-lui-adam.vercel.app`. Ulterior poți adăuga un domeniu personalizat.

## Cum să cumperi un domeniu personal

1. Alege un registrar de domenii (de exemplu, Namecheap, Ionos, GoDaddy etc.).
2. Caută disponibilitatea pentru numele dorit, de exemplu **gradinaluiadam.ro** sau **gradinaluiadam.com**.
3. Urmează pașii de cumpărare pe site‑ul registrarului. De obicei, vei avea nevoie să creezi un cont și să plătești cu cardul.
4. După ce achiziționezi domeniul, configurează înregistrările DNS pentru a pointa către adresa furnizată de Vercel (sau alt hosting). Vercel oferă instrucțiuni detaliate pentru conectarea domeniilor personalizate.

În cazul în care dorești ajutor suplimentar pentru achiziția domeniului sau publicarea site‑ului, te rog să îmi spui și te voi ghida pas cu pas.
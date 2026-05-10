# CloudWeather

**Nume Prenume:** [Lungu Robert-Cristian]
**Grupa:** [1146]

- **Link video prezentare proiect:** [https://youtu.be/a2-Y8GSNr_E]
- **Link publicare:** https://cloud-weather-app-coral.vercel.app

---

## 1. Introducere

CloudWeather este o aplicatie web care permite utilizatorilor autentificati sa consulte vremea curenta si prognoza pe 5 zile pentru orice oras din lume si sa-si salveze locatiile favorite. Aplicatia utilizeaza doua servicii cloud prin API-uri REST: **Firebase** (autentificare si baza de date) si **OpenWeather API** (date meteorologice). Tehnologiile folosite sunt React + Vite pentru frontend, Zustand pentru state management, iar publicarea este facuta pe Vercel.

## 2. Descriere problema

Utilizatorii au nevoie de acces rapid la informatii meteorologice pentru orasele care ii intereseaza (oras natal, destinatii de calatorie, locatii ale familiei). Aplicatiile native necesita instalare separata pe fiecare platforma si nu sincronizeaza datele intre dispozitive. CloudWeather rezolva aceasta problema oferind o aplicatie web accesibila din orice browser, cu autentificare sigura, salvare persistenta in cloud a locatiilor favorite si posibilitatea adaugarii de note personale pentru fiecare locatie.

## 3. Descriere API

Aplicatia foloseste doua servicii cloud prin REST API.

### 3.1. OpenWeather API

API public pentru date meteorologice. Documentatie: https://openweathermap.org/api
Endpoint-uri utilizate:

- `GET /data/2.5/weather` — vremea curenta
- `GET /data/2.5/forecast` — prognoza pe 5 zile
- `GET /geo/1.0/direct` — convertire nume oras in coordonate

### 3.2. Firebase

Platforma Google Cloud pentru autentificare si baza de date NoSQL. Documentatie: https://firebase.google.com/docs
Servicii utilizate:

- **Firebase Authentication** — autentificare email/parola si Google OAuth 2.0
- **Cloud Firestore** — baza de date NoSQL pentru utilizatori si locatii favorite

## 4. Flux de date

Utilizatorul acceseaza aplicatia publicata pe Vercel, se autentifica prin Firebase Auth, cauta un oras, iar aplicatia trimite cereri catre OpenWeather pentru a primi datele meteo. La salvarea unei locatii favorite, datele sunt stocate in Cloud Firestore si sincronizate in timp real cu UI-ul prin listener-ul `onSnapshot`.

### Exemple de request / response

**Request OpenWeather (vremea curenta):**

```http
GET https://api.openweathermap.org/data/2.5/weather?lat=44.4268&lon=26.1025&units=metric&appid={API_KEY}
```

**Response (extras):**

```json
{
  "weather": [{ "main": "Clear", "description": "clear sky", "icon": "01d" }],
  "main": { "temp": 22.5, "humidity": 45 },
  "wind": { "speed": 3.5 },
  "name": "Bucharest"
}
```

**Request Firestore (salvare favorite):**

```javascript
await addDoc(collection(db, "favorites"), {
  userId: "abc123",
  cityName: "Bucharest",
  currentTemp: 22,
  note: "",
  createdAt: new Date(),
});
```

**Response:** documentul salvat cu un ID unic generat de Firestore.

### Metode HTTP

| Metoda | Utilizare                                                                                       |
| ------ | ----------------------------------------------------------------------------------------------- |
| GET    | Citire date OpenWeather (vreme, forecast, geocoding); citire favorite din Firestore (`getDocs`) |
| POST   | Inregistrare/login Firebase Auth; adaugare favorite (`addDoc`)                                  |
| PATCH  | Actualizare nota favorite (`updateDoc`)                                                         |
| DELETE | Stergere favorite (`deleteDoc`)                                                                 |

### Autentificare si autorizare servicii utilizate

- **OpenWeather API:** autentificare prin API Key transmisa ca query parameter `appid`. Cheia este stocata intr-o variabila de mediu (`VITE_OPENWEATHER_API_KEY`) si nu este expusa in cod.
- **Firebase Authentication:** autentificare prin email/parola sau Google OAuth 2.0. La login, Firebase genereaza un JWT token care este atasat automat cererilor catre Firestore.
- **Cloud Firestore:** autorizarea se face prin Firebase Security Rules — un utilizator poate citi/modifica doar documentele care au campul `userId` egal cu `auth.uid` (UID-ul sau din token).
- **Domenii autorizate:** domeniul Vercel a fost adaugat in Firebase Console → Authentication → Authorized domains pentru a permite autentificarea din productie.

## 5. Capturi ecran aplicatie

### Pagina de autentificare

![Auth](./screenshots/01-auth.png)

### Dashboard cu vreme si prognoza pe 5 zile

![Dashboard](./screenshots/02-dashboard.png)

### Pagina Favorites

![Favorites](./screenshots/03-favorites.png)

### Profil utilizator

![Profile](./screenshots/04-profile.png)

## 6. Referinte

- React — https://react.dev/
- Vite — https://vitejs.dev/
- Firebase Documentation — https://firebase.google.com/docs
- Firebase Authentication — https://firebase.google.com/docs/auth/web/start
- Cloud Firestore — https://firebase.google.com/docs/firestore
- OpenWeather API — https://openweathermap.org/api
- Vercel — https://vercel.com/docs
- Zustand — https://github.com/pmndrs/zustand

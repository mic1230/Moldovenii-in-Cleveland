# Moldovenii in Cleveland — Hub de soft power comunitar

Landing-page ce prezinta strategia de soft power pentru comunitatea moldovenilor din zona Cleveland. Interfata combina anunturile din marketplace, protocoalele forumului si insight-uri inspirate din kituri folosite de administratii publice moderne.

## Puncte forte

- **Coesiune prin marketplace** — Carduri filtrabile care arata rapid valoarea, angajamentul si route de contact directe.
- **Forum deliberativ** — Thread-uri pornite cu ipoteze clare si un cod de respect ca discutiile sa ramana pe idei, nu pe persoane.
- **Transparenta datelor** — Placute cu indicatori, initiative si roadmap public ca membrii sa stie ce tactici sunt testate.
- **CTA de onboarding** — Formular scurt care colecteaza modalitatea preferata de contributie (tranzactii, moderare, date, povesti).

## Pornire rapida

```bash
npm install
npm run dev
```

Serverul de dev ruleaza implicit pe `http://localhost:5173`. Ruleaza `npm run build` inainte sa distribui continutul din `dist/`.

## API local + stocare

1. `cd server && npm install` (deja rulat în repo, dar necesar după un `git clone`).
2. `npm run dev` pornește API-ul Express pe `http://localhost:4000` cu SQLite (Better-SQLite3) ca stocare pe disc.
3. Frontend-ul citește din `VITE_API_URL` (fallback `http://localhost:4000/api`). Setează-l în `.env` dacă folosești alt port.
4. Upload-urile se salvează în `server/uploads/`; endpointul `POST /api/uploads` acceptă câmpul `file` și întoarce metadatele salvate în tabelul `uploads`.

## Idei urmatoare

1. Leaga cardurile din marketplace de un API usor (Supabase/Airtable) pentru a permite editorilor sa actualizeze listari fara redeploy.
2. Adauga autentificare (Clerk, Lucia, Supabase) pentru a controla accesul la forum si fluxul de invitatii.
3. Instrumenteaza evenimente analitice ca sa stii ce sectiuni convertesc cel mai bine in cereri de onboarding.

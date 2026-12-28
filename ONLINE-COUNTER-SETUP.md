# Online-Zähler und Admin-Panel einrichten

Die Website sendet alle 15 Sekunden eine Sitzungs-ID an den Cloudflare Worker. Der Worker erneuert damit ein 90-Sekunden-Lease in Firebase und liefert die aktuelle Zahl zurück. Beim Schließen der Seite wird das Lease zusätzlich sofort gelöscht. Falls ein Browser abstürzt oder offline geht, verschwindet er nach spätestens 90 Sekunden automatisch.

## Cloudflare Worker

1. Öffne den vorhandenen Worker `legit-dice` im Cloudflare-Dashboard.
2. Ersetze seinen Code durch `cloudflare-worker.js` und veröffentliche ihn.
3. Behalte die bestehenden Variablen und Secrets `FIREBASE_SERVICE_ACCOUNT` und `FIREBASE_DB_URL` bei. Der Worker akzeptiert Website-Aufrufe nur mit dem exakten Origin `https://legitdice.com`; eine `ALLOWED_ORIGINS`-Variable wird nicht verwendet.
4. Lege unter **Settings → Variables and Secrets** ein Secret namens `ADMIN_PASSWORD` an. Verwende ein eigenes, langes Passwort mit mindestens 20 Zeichen. Schreib es nicht in Website-Dateien oder Firebase-Regeln.

Veröffentliche anschließend die Website aus diesem Paket, einschließlich `admin.html`, `admin-panel.js` und `worker-client.js`.

Der Worker stellt danach `POST /presence` für Heartbeats, `POST /presence/leave?id=...` zum Abmelden und die Admin-Routen bereit. Das Admin-Token läuft nach 30 Minuten ab. Die vorhandenen Routen `/roll`, `/history` und `/geo` bleiben enthalten.

## Firebase-Regeln

Die Worker-Verbindung verwendet das Service-Account-Secret und umgeht die öffentlichen Realtime-Database-Regeln. Daher braucht die Website selbst keinen direkten Firebase-Zugriff. Firebase-Regeln können keinen Website-Origin wie `https://legitdice.com` prüfen.

Die Regeln aus `firebase-rules-online.json` sperren direkten öffentlichen Zugriff auf `activeCounter` und `bannedCodes`. Die Pfade `animationTrigger`, `dragons`, `dragonsAnimationTrigger`, `garamas` und `soundTrigger` erlauben weiterhin direkten öffentlichen Lese- und Schreibzugriff. Das gilt unabhängig davon, von welcher Website der Zugriff kommt. Diese ZIP enthält keine direkten Aufrufe dieser fünf Pfade. Wenn sie auf `legitdice.com` weiter funktionieren, aber von anderen Websites nicht erreichbar sein sollen, müssen ihre Aufrufe über zusätzliche Worker-Routen laufen; Firebase-Regeln allein können diese Einschränkung nicht umsetzen.

Wenn du bereits andere Regeln angepasst hast, übernimm nur diesen Block in deine vorhandenen Regeln:

```json
"activeCounter": {
  ".indexOn": ["expiresAt"],
  ".read": false,
  ".write": false
},
"bannedCodes": {
  ".read": false,
  ".write": false
}
```

## Admin-Panel verwenden

1. Veröffentliche `admin.html`, `admin-panel.js`, `worker-client.js` und den aktualisierten Worker.
2. Öffne `https://legitdice.com/admin.html` und melde dich mit dem `ADMIN_PASSWORD` an.
3. Gib den 10-stelligen Verify Code ein und wähle **Code sperren**. Die Sperre wird im Worker bei jedem neuen Wurf geprüft und erscheint auf der Spielseite als Bann-Bildschirm.
4. Zum Aufheben der Sperre nutze **Entsperren** in der Liste.

Ein Verify Code wird aus der IP-Adresse erstellt. In einem geteilten Netzwerk können deshalb mehrere Personen denselben Code haben. Ändert sich die IP-Adresse, kann ein anderer Verify Code entstehen; gesperrt ist der eingetragene Code.

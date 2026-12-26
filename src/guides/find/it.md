# Ripetitori Tasc Find

Questa guida in italiano usa come esempio un’installazione in Italia. Per altre destinazioni consulta la [guida internazionale](https://find.tasc.run/guide/) e la scheda del Paese in [Europa](https://find.tasc.run/europe/), nelle [Americhe](https://find.tasc.run/americas/) o in [Asia e Oceania](https://find.tasc.run/asia-pacific/).

**Stato della prova** · Puoi già [provare un singolo ripetitore](https://find.tasc.run/#relay) senza Tasc OS oppure abilitare R1 e R2 nel [simulatore](https://sim.tasc.run/core/?app=finder) e provare il firmware Tasc Node in QEMU sulla porta seriale emulata. La prova non trasmette via radio. Nessuna scheda fisica è ancora qualificata per Tasc Find.

## Cosa comprare in Italia

Per il simulatore e QEMU non occorre comprare nulla. Per sviluppare il collegamento radio sceglierei **due [Heltec Wireless Stick Lite V3 / HTIT-WSL](https://heltec.org/project/wireless-stick-lite-v2/) da 863–870 MHz**. Una sola scheda basta per iniziare dalla console e dal driver. Con la seconda puoi provare un collegamento diretto e, all’arrivo del T-Deck Pro, disporre di tre radio per verificare l’inoltro. Se cerchi un ripetitore pronto da installare sul tetto, aspetta il collaudo.

Chiedi conferma della **V3** anche se il collegamento storico del produttore contiene “v2”. La WiFi LoRa 32 V3/V4 è un’altra famiglia.

| Voce | Cosa verificare prima dell’ordine |
| --- | --- |
| Microcontrollore | ESP32-S3FN8 con 8 MB di flash. Il banco di prova usa la famiglia ESP32-S3. |
| Radio | Semtech SX1262 nella versione per 868 MHz. Verifica la banda del T-Deck Pro che userai. Evita le varianti 433, 915 e 2,4 GHz per questo banco. |
| Antenna | Antenna accordata a 868 MHz, con attacco IPEX/U.FL adatto alla porta LoRa. Controlla se è già inclusa. Collega l’antenna corretta prima di alimentare una scheda con firmware radio di fabbrica. |
| Alimentazione e debug | Cavo USB-C dati, porta o alimentatore USB stabile. Il convertitore CP2102 permette di provare la seriale. Verifica accesso a BOOT e RESET e disponibilità del firmware originale. |
| Accessori facoltativi | Per il solo inoltro non servono GPS, display, scheda SIM, microSD o Internet. Il gateway che consegna le segnalazioni fuori dalla mesh ha un ruolo diverso. |

Per una scheda con display e PSRAM, valuta la [LILYGO T3-S3, SX1262 868 MHz, codice H595](https://lilygo.cc/products/t3s3-v1-0). La [documentazione V1.3](https://wiki.lilygo.cc/products/t3-series/t3-s3-v1.3/) indica 4 MB di flash e 2 MB di PSRAM. Chiedi la revisione della scheda e il tipo di collegamento seriale prima di scegliere un firmware. I pin delle due famiglie non sono intercambiabili.

## Quale nodo ti serve

| Obiettivo | Componenti da valutare | Cosa resta da fare |
| --- | --- | --- |
| Prova radio diretta | Due Stick Lite V3 con due antenne e due cavi dati | Driver SX1262 e profilo radio comune |
| Inoltro con il T-Deck | T-Deck Pro come sorgente, prima Stick come R1, seconda come ricevitore collegato al computer | Confrontare R1 acceso e spento escludendo la ricezione diretta. Per due ripetitori in serie serve una quarta radio |
| Find Node solare | [Heltec Mesh Node T114 Rev. 2.0](https://heltec.org/project/mesh-node-t114/) da 863–870 MHz, con SX1262 e BLE. Per l’inoltro bastano le versioni senza GPS e display | Portare il firmware su nRF52840 e misurare il consumo in ricezione continua |
| Find Gateway | Stick Lite V3 con LoRa e Wi-Fi, alimentata via USB | Implementare il ponte verso un servizio personale. Oggi la coda è simulata |
| Find Tag | Eventuale tag con identificativi temporanei, segnalatore acustico e controllo fisico | Progettare associazione, revoca e difese contro il tracciamento indesiderato prima di scegliere l’hardware |

Il ripetitore inoltra i pacchetti cifrati. Un testimone è un ruolo distinto e richiede consenso separato per dichiarare la **propria** posizione. Con un tag privo di GPS questa informazione indica al massimo un avvistamento. La potenza del segnale da sola non dà una distanza affidabile. Un telefono privo di radio LoRa ha bisogno di un ricevitore o di un gateway.

## Pannello, batteria e contenitore

Per un nodo fisso valuterei il [Solar Case for Dev-board di Heltec](https://heltec.org/project/solar-kit-for-dev-board-waterproof-enclosure-for-outdoor-meshtastic-meshcore/) con antenna **868 MHz**. Il produttore dichiara involucro IP67, pannello da 5 W, BMS, uscita da 3,7 V su connettore a due poli da 1,25 mm e spazio per 1–4 celle 18650 flat-top, vendute separatamente. La staffa standard comprende la **T114**. Per la **Stick Lite** verifica prima l’ingombro e il fissaggio interno.

Verifica con il fornitore polarità, connettori, celle ammesse e protezioni termiche dell’insieme. Heltec indica 0–45 °C per la ricarica. Prima dell’uso invernale verifica che la ricarica venga effettivamente inibita fuori intervallo. Rimanderei l’acquisto di contenitore e celle a queste verifiche.

Per dimensionare l’alimentazione, misura per almeno 24 ore l’energia assorbita all’ingresso del nodo con ascolto continuo, inoltri e traffico di prova. Registra separatamente il gateway Wi-Fi. Dividi i Wh utilizzabili della batteria per i Wh giornalieri misurati per stimare i giorni senza sole. Confronta il consumo con i Wh realmente recuperati in una giornata invernale nel sito scelto, includendo le perdite. I valori in deep sleep e le stime per pacchetto del simulatore non misurano questo carico.

## Attivazione rapida nel simulatore

1. Apri **Settings → Find my device → Pair**. In **Tasc Link · Nearby** scegli **Phone 1 → Request**. Approva con **Allow** sul dispositivo.
2. Premi **Enable LoRa** sul T-Deck simulato. Nel pannello **Tasc Find · LoRa**, lascia **Device GPS** e **Local mesh**.
3. Premi **Send test signal**. Il primo tentativo mostra **R1 disabled**. Premi **R1 · Off** e ripeti. Ora compare **R2 disabled**.
4. Premi **R2 · Off** e ripeti. Verifica **Device fix received** e il percorso A → R1 → R2 → E.
5. Seleziona **Witness only** e **Gateway offline**. Invia, premi **+5 min** e poi **Reconnect**. La posizione mostrata è quella dichiarata dal testimone B. Ripeti con **+15 min** per verificare la scadenza.
6. Premi il pulsante di un ripetitore attivo per disabilitarlo. **Disable LoRa** sul dispositivo chiude la sessione e svuota la coda.

## Attivazione di Tasc Node su banco seriale

Dal repository Workspace, con Core aggiornato e Docker disponibile, esegui i seguenti comandi.

```sh
pnpm firmware:test
pnpm firmware:find
pnpm firmware:relay
```

Il primo genera gli archivi dei due Core. Il secondo verifica la rete di otto nodi virtuali. Il terzo compila il firmware del ripetitore e prova l’inoltro di pacchetti cifrati con Rust e TinyGo. Per aprire una console interattiva segui la [procedura UART](https://github.com/tasc-run/core/tree/main/firmware/relay#uart-exercise).

| Comando seriale | Esito previsto |
| --- | --- |
| `status` | `status off` dopo ogni avvio |
| `enable R1` | `status R1` sulla prima istanza |
| `enable R2` | `status R2` su una seconda istanza indipendente |
| `receive <età_in_secondi> <passaggi> <pacchetto_hex>` | `forward` con un passaggio in più, oppure `drop` con il motivo |
| `disable` | `status off` |

La seriale usa 115200 baud, 8N1 e un comando per riga. I due ruoli usano la stessa politica. Inoltra manualmente l’uscita di R1 all’ingresso di R2 come descritto nella procedura. La terza ritrasmissione viene rifiutata. Un ripetitore ricorda 32 identificativi per 15 minuti. L’operatore controlla la seriale e dichiara età e passaggi. I comandi valgono esclusivamente per il firmware da banco Tasc Node.

## Cosa manca per l’uso via radio

**Non caricare le immagini QEMU sulla scheda acquistata.** Al momento manca il firmware radio Tasc Node per quella specifica revisione. Installare Meshtastic o MeshCore o scegliere il ruolo di ripetitore in uno di questi sistemi non attiva Tasc Find.

Per la prima prova fisica occorre identificare la revisione, salvare la configurazione originale, verificare la procedura di ripristino e la console USB, controllare il chip e i pin della radio e collaudare un profilo compatibile con entrambi gli estremi. Per la prova di copertura occorre confrontare il percorso con ripetitore acceso e spento, controllando che il destinatario non riceva già direttamente.

La fascia commerciale “868 MHz” non determina da sola frequenza operativa, potenza irradiata e tempo d’occupazione consentiti. Prima delle prove RF verifica le [condizioni europee per i dispositivi a corto raggio](https://eur-lex.europa.eu/eli/dec_impl/2025/105/oj/ita) e consulta il [Piano nazionale di ripartizione delle frequenze](https://www.gazzettaufficiale.it/atto/vediMenuHTML?atto.codiceRedazionale=22A05158&atto.dataPubblicazioneGazzetta=2022-09-13&tipoSerie=serie_generale&tipoVigenza=originario), compresi gli aggiornamenti e il regime applicabile a un ripetitore automatico. Non usare il sistema per richieste di soccorso.

[Protocollo sperimentale](https://github.com/tasc-run/find/blob/main/docs/find-network.md) · [Limiti del ritrovamento e di Find Me](https://github.com/tasc-run/specs/blob/main/docs/location.md)

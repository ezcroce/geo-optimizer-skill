# Copione di "NON RISPONDERE AL BUIO" (mini-serie horror 3D stile Roblox, 5 episodi da ~90 s, 30 fps)
# Battuta: (chi, testo, pausa prima [peso relativo, riscalata da nrb_build] | '@t' inizio assoluto, fx)
# chi = clip vocale: alex · mia · leo (voci nuove) · mamma (voice-24) · dottore (voice-20) · creatura (alex+mia+leo sovrapposte)
# fx:  ''        voce normale
#      'imit'    l'Imitatore che usa la voce di qualcuno (quasi identica: un filo più grave, doppia, con un sussurro sotto)
#      'tel'     al telefono (banda stretta)            'telimit' telefono + Imitatore
#      'lontano' riverbero di stanza/bosco, lontana     'sus'     sussurro
#      'vhs'     vecchia registrazione (nastro, fruscio) 'pa'      altoparlanti del laboratorio
#      'urlo'    gridato
# Le voci "imit" vengono dalla stessa clip del personaggio imitato (la stessa battuta registrata con la sua voce).
S = {
'nrb1': [   # LA VOCE NELLA CASA
 ('alex', "Mia... mi stai chiamando tu?", '@1.6', ''),
 ('mia', "Io? Ho il telefono in mano. È spento.", 0.3, ''),
 ('mia', "Alex... vieni alla casa in fondo alla strada. Ti prego.", 1.6, 'telimit'),
 ('leo', "Ok. Scherzo bellissimo. Adesso andiamo a casa.", 0.8, ''),
 ('alex', "Era la sua voce, Leo. Identica.", 0.5, ''),
 ('leo', "La porta è già aperta. Fantastico. Proprio quello che volevo.", 4.0, ''),
 ('mia', "Guardate. Sono tutte persone scomparse.", 2.6, ''),
 ('mia', "E sono sparite tutte alla stessa ora. Alle tre e diciassette.", 0.7, ''),
 ('alex', "Questa... siamo noi.", 1.6, ''),
 ('mia', "L'hanno scattata stasera. Da quella finestra.", 0.5, ''),
 ('leo', "Ehi. Perché la mia faccia è cancellata?", 0.9, ''),
 ('alex', "Ragazzi! Salite! Ho trovato una cosa!", 2.6, 'lontano'),
 ('leo', "Alex... quello eri tu?", 1.2, 'sus'),
 ('alex', "Io sono qui. Con voi.", 0.8, 'sus'),
 ('alex', "Finalmente siete arrivati.", 7.0, 'imit'),
],
'nrb2': [   # NON È ALEX
 ('mia', "Corri! Non voltarti!", '@0.25', 'urlo'),
 ('leo', "C'era un altro Alex! C'era un altro Alex!", 1.6, ''),
 ('alex', "Aveva la mia faccia. La mia voce.", 0.6, ''),
 ('mia', "No. Non era tutto uguale. L'orologio. Ce l'aveva sul polso destro.", 3.0, ''),
 ('mia', "Come in uno specchio.", 0.4, ''),
 ('leo', "Bene. Un Alex allo specchio. Mi sento molto meglio.", 0.9, ''),
 ('mia', "Valnera, millenovecentoottantasette. Quattordici scomparsi. Dicevano che qualcuno li chiamava con le voci dei loro figli.", 2.0, ''),
 ('alex', "C'è un audio. L'ultimo messaggio di uno di loro.", 0.6, ''),
 ('dottore', "Sono nel bosco di Valnera. Se senti la mia voce... non rispondere al buio.", 1.0, 'vhs'),
 ('leo', "È mia madre.", 2.4, ''),
 ('mamma', "Leo, sono qui fuori. Aprimi, tesoro. Fa freddo.", 0.8, 'telimit'),
 ('leo', "Mamma? Ma tu stanotte sei di turno.", 1.4, ''),
 ('mamma', "Apri la finestra, Leo.", 0.7, 'telimit'),
 ('mia', "Leo... non muove la bocca.", 1.2, 'sus'),
 ('leo', "Leo... non guardare fuori.", 3.4, 'imit'),
],
'nrb3': [   # IL BOSCO DEGLI SCOMPARSI
 ('leo', "Ditemi che non lo state vedendo anche voi.", '@1.8', 'sus'),
 ('mia', "Sono i telefoni degli scomparsi.", 0.5, 'sus'),
 ('leo', "E nell'armadio non c'era nessuno. Lo giuro.", 0.8, ''),
 ('alex', "Lo zaino del ragazzo della foto. E l'impermeabile giallo della bambina.", 2.6, ''),
 ('mamma', "Leo? Dove sei, tesoro?", 2.0, 'lontano'),
 ('alex', "Di qua! Venite di qua!", 0.6, 'lontano'),
 ('mia', "Non rispondete. Qualunque cosa sentiate.", 0.9, 'sus'),
 ('mia', "Alex! Di qua! Presto!", 3.0, 'lontano'),
 ('alex', "Mia...?", 0.7, ''),
 ('mia', "Io sono qui, Alex.", 0.5, 'sus'),
 ('leo', "Ragazzi... dietro di noi.", 2.6, 'sus'),
 ('alex', "Mia. Vieni via da lui. Sono io quello vero.", 2.0, 'imit'),
 ('alex', "No! Mia, sono io!", 0.4, ''),
 ('mia', "Fatemi vedere i polsi!", 1.0, 'urlo'),
 ('mia', "NON È ALEX!", 3.2, 'urlo'),
],
'nrb4': [   # LA STANZA 03:17
 ('mia', "Sinistro. Sei tu.", '@1.2', ''),
 ('alex', "Dov'è Leo? Leo!", 0.6, ''),
 ('mia', "Il suo berretto. E una botola.", 2.0, ''),
 ('alex', "È sceso lì sotto. Andiamo.", 0.6, ''),
 ('mia', "Un laboratorio. Sotto il bosco.", 3.4, 'sus'),
 ('mia', "Le copie sono speculari. Ecco perché l'orologio.", 2.6, ''),
 ('alex', "Non l'hanno trovato. L'hanno creato. Qui.", 1.0, ''),
 ('dottore', "Giorno quarantuno. Il soggetto ha imparato a parlare.", 1.8, 'vhs'),
 ('dottore', "Stamattina mi ha chiamato... con la voce di mia figlia.", 0.5, 'vhs'),
 ('mia', "È la voce dell'audio. Quello del bosco.", 0.9, ''),
 ('leo', "C'è qualcuno? Vi prego... fatemi uscire.", 2.4, 'vhs'),
 ('alex', "Dodici ottobre? Ma è un mese fa.", 0.9, ''),
 ('mia', "Un mese fa Leo era con noi. Tutti i giorni.", 0.4, ''),
 ('leo', "Ragazzi... sono ancora qui sotto.", 3.0, 'pa'),
 ('leo', "Ma non fidatevi di Alex.", 0.9, 'pa'),
],
'nrb5': [   # NON SIAMO MAI STATI SOLI
 ('alex', "Mia, guardami! Polso sinistro! Sono io!", '@0.3', 'urlo'),
 ('mia', "Allora perché Leo ha detto così?", 0.5, ''),
 ('alex', "Tre, uno, sette. Come l'ora.", 2.4, ''),
 ('leo', "Siete venuti... siete venuti davvero.", 2.6, ''),
 ('mia', "Leo! Come sei finito qui? Eri con noi nel bosco!", 0.8, ''),
 ('leo', "Nel bosco? Mia, io sono chiuso qui dal dodici ottobre.", 0.5, ''),
 ('mia', "No... la scuola, il mio compleanno, la casa... tu c'eri.", 1.0, ''),
 ('leo', "Non ero io. Lui impara. Ha imparato me. E adesso sta imparando Alex.", 0.6, ''),
 ('alex', "Allora chi c'era con noi?", 1.0, ''),
 ('leo', "Non siamo mai stati soli.", 0.7, 'sus'),
 ('creatura', "Restate. Ho imparato tutte le vostre voci.", 3.4, 'imit'),
 ('alex', "Nella camera di contenimento! Fidatevi di me!", 5.0, 'urlo'),
 ('mia', "Alex! Ce l'hai fatta!", 7.0, ''),
 ('leo', "È... finita?", 4.6, 'sus'),
],
}
# la creatura parla con le tre voci insieme: le sue battute vanno registrate anche da alex, mia e leo
CREATURA_VOCI = ['alex', 'mia', 'leo']

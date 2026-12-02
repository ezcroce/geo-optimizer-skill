# Parte 2 (A e B): taglia le clip voce in battute, le posiziona nel video e crea
#   audio/<ep>/vo_full.wav  e  data/timeline_<ep>.json  (parole con tempi, colori, pop, bocche a 24 fps, battute)
# Il testo dei sottotitoli è quello del copione; i tempi vengono dalla trascrizione (tools/asr_p2.json) allineata al copione.
# Uso: python build_p2.py p2a|p2b [--plan]   (--plan stampa solo durate e posizioni)
import json, re, sys, os, wave, difflib, numpy as np
from vo_analyze import load, env

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
SR = 44100; FPS = 24

# battute: (clip, chi, testo, gap prima [s] oppure inizio assoluto "@t", override tempi nella clip (t0,t1) opzionale)
EP = {
 'p2a': dict(dur=None, tail=7.6, lines=[
    ('leo', 'leo', "Avete scelto la luce. La mia ombra è rimasta con me, per sempre. Ma oggi, a scuola, qualcuno ha scoperto il nostro segreto.", '@0.15'),
    ('narr', 'narr', "Da quella notte, l'ombra non si staccava più dai suoi piedi. E aveva sempre un'idea.", 0.9),
    ('ombra', 'ombra', "Psst, Leo… e se il razzo avesse le ali di una farfalla?", 0.7),
    ('narr', 'narr', "In classe gli sussurrava idee incredibili, e i disegni di Leo diventavano sempre più belli.", 0.4),
    ('narr', 'narr', "Ma alla ricreazione, Sofia notò una cosa strana.", 1.0),
    ('narr', 'narr', "Tutte le ombre seguivano il sole. Quella di Leo, no. Non cambiava mai direzione.", 0.9),
    ('narr', 'narr', "In un attimo, tutta la classe stava guardando.", 0.8),
    ('ombra', 'ombra', "È colpa mia, Leo. Se vuoi, sparisco.", 0.5),
    ('leo', 'leo', "No! Tu resti con me.", 0.35),
    ('nonna', 'nonna', "La luce l'ha legata a te. Ma la luce si può anche spostare. Ricorda, però: la lanterna si accende solo un'altra volta.", 1.0),
    ('narr', 'narr', "E domani, alle dieci, c'era la foto di classe. In cortile. Sotto il sole.", 0.9),
    ('narr', 'narr', "Mancava un minuto alla foto. Tutti in fila. E l'ombra di Leo era ancora al contrario.", 1.0, (32.86, None)),
    ('leo', 'leo', "Ho due soluzioni: dire la verità a tutti, oppure usare la lanterna, che si accende solo un'altra volta. Cosa faccio? Scrivi A o B nei commenti.", 1.9),
 ], YEL={'luce', 'ombra', 'sempre', 'segreto', 'idea', 'farfalla', 'incredibili', 'strana', 'sole', 'direzione', 'attimo', 'classe', 'colpa',
         'spostare', 'volta', 'dieci', 'foto', 'minuto', 'contrario', 'verità', 'commenti', 'scoperto', 'sofia', 'lanterna'},
    BLU=set(), POP={'luce', 'segreto', 'idea', 'farfalla', 'strana', 'direzione', 'attimo', 'colpa', 'spostare', 'volta', 'dieci', 'minuto', 'contrario',
                    'verità', 'commenti', 'a', 'b', 'no!', 'no'}),
 'p2b': dict(dur=None, tail=7.6, lines=[
    ('leo', 'leo', "Avete scelto un nome: Nerino. La mia ombra adesso è libera. Ma oggi è nuvoloso, e il mio compagno Tommaso non è più lui.", '@0.15'),
    ('narr', 'narr', "Nei giorni di sole pieno, Nerino tornava a trovarlo, e giocavano insieme fino al tramonto.", 0.9),
    ('narr', 'narr', "Ma nei giorni nuvolosi, Leo non aveva nessuna ombra.", 0.8),
    ('narr', 'narr', "Di notte, Nerino viveva nel mondo delle ombre: un mondo parallelo, pieno di ombre che sognavano una vita tutta loro.", 1.0),
    ('narr', 'narr', "Poi, una mattina nuvolosa, Tommaso arrivò in classe. Sorrideva troppo, e non sbatteva mai le palpebre.", 1.0),
    ('narr', 'narr', "Leo conosceva quello sguardo. Un'altra ombra aveva preso il posto di Tommaso.", 0.9),
    ('narr', 'narr', "E il vero Tommaso era rimasto dall'altra parte.", 0.8),
    ('nonna', 'nonna', "Solo un'ombra amica può riportarlo indietro. Ma con le nuvole, Nerino non può arrivare fin qui.", 1.0),
    ('ombra', 'ombra', "Leo… posso aiutarlo. Ma devi venire tu da me, nel mondo delle ombre.", 1.6),
    ('narr', 'narr', "A mezzanotte, lo scambio sarebbe diventato per sempre. E il cielo era ancora pieno di nuvole.", 1.0),
    ('leo', 'leo', "Ho due soluzioni: entrare nel mondo delle ombre con Nerino, oppure preparare una trappola di luce con la lanterna. Cosa faccio? Scrivi A o B nei commenti.", 1.9),
 ], YEL={'nuvoloso', 'lui', 'sole', 'tramonto', 'nessuna', 'mondo', 'parallelo', 'vita', 'troppo', 'palpebre', 'sguardo', 'posto', 'parte', 'amica',
         'nuvole', 'aiutarlo', 'mezzanotte', 'sempre', 'luce', 'commenti', 'tommaso', 'notte', 'ombre', 'lanterna', 'trappola'},
    BLU={'nome', 'nerino', 'libera'}, POP={'nome', 'nerino', 'lui', 'nessuna', 'parallelo', 'troppo', 'palpebre', 'sguardo', 'posto', 'parte', 'amica',
                                         'aiutarlo', 'mezzanotte', 'sempre', 'trappola', 'commenti', 'a', 'b'}),
 'giorno': dict(dur=90.0, tail=0, lines=[
    ('narr', 'narr', "Stanotte il mio gatto ha parlato. E mi ha detto che domani non arriverà.", '@0.2'),
    ('leo', 'leo', "Tu parli?!", '@5.3'),
    ('fuffi', 'fuffi', "Sì. E ascoltami bene: l'Orologio della Piazza si sta fermando.", 0.45),
    ('narr', 'narr', "Se non suona le nove, il tempo resta bloccato per sempre. E mezzanotte non arriverà mai.", 0.5),
    ('fuffi', 'fuffi', "Presto, Leo! Mettiti le scarpe!", 0.7),
    ('narr', 'narr', "Corriamo in piazza, prima che sia troppo tardi.", 2.2),
    ('narr', 'narr', "La piazza era silenziosa. Tutti si muovevano lentissimi.", '@25.0'),
    ('leo', 'leo', "Signora? Mi sente?", 1.4),
    ('narr', 'narr', "Come se il tempo si fosse addormentato.", 1.4),
    ('fuffi', 'fuffi', "Guarda la luce, al centro.", '@37.6'),
    ('narr', 'narr', "L'orologio è spento. Si sta fermando davvero.", 0.9),
    ('narr', 'narr', "Dentro c'era un buco vuoto. Mancava un ingranaggio d'oro.", '@48.6'),
    ('fuffi', 'fuffi', "Ci sono due modi per ripararlo. Ma puoi usarne solo uno.", 0.8),
    ('narr', 'narr', "Sul bordo della fontana apparvero una chiave d'oro e una campanella magica.", '@60.4'),
    ('narr', 'narr', "Con la chiave potrei far ripartire tutto da solo. Con la campanella potrei chiamare aiuto, ma non so chi risponderà.", 0.7),
    ('fuffi', 'fuffi', "Mancano quattro minuti alle nove, Leo. Scegli.", 0.6),
    ('narr', 'narr', "Chiave o campanella? Cosa faccio? Scrivi A o B nei commenti.", 1.9),
 ], YEL={'domani', 'tempo', 'sempre', 'per', 'mezzanotte', 'tardi', 'lentissimi', 'addormentato', 'spento', 'davvero', 'ingranaggio', "d'oro",
         'uno', 'solo', 'chiave', 'scegli', 'nove', 'commenti', 'orologio', 'piazza', 'parlato', 'aiuto'},
    BLU={'campanella', 'magica'}, POP={'domani', 'parlato', 'sempre', 'mezzanotte', 'tardi', 'tempo', 'addormentato', 'davvero', "d'oro", 'uno',
                                      'chiave', 'campanella', 'scegli', 'commenti', 'a', 'b', 'parli'}),
 'g2a': dict(dur=None, tail=7.6, lines=[
    ('leo', 'leo', "Avete scelto la chiave d'oro. L'orologio è ripartito… ma adesso il tempo va all'indietro.", '@0.15'),
    ('narr', 'narr', "Leo infilò la chiave nel buco vuoto. La chiave brillò, e si trasformò in un ingranaggio d'oro.", 1.0),
    ('narr', 'narr', "Dong! Dong! L'orologio suonò le nove, e tutta la piazza si risvegliò.", 2.0),
    ('fuffi', 'fuffi', "Ce l'hai fatta, Leo! Il tempo è salvo!", 0.5),
    ('leo', 'leo', "Evviva!", 0.2),
    ('narr', 'narr', "Il gelato cadde dritto nel cono, e il piccione volò via felice.", 1.0),
    ('narr', 'narr', "Ma poi Fuffi si accorse di una cosa strana. La lancetta dei minuti girava all'indietro.", 2.2),
    ('narr', 'narr', "Il gelato tornò su, il piccione volò al contrario, e la signora camminava all'indietro. La serata si stava riavvolgendo.", 1.4),
    ('fuffi', 'fuffi', "Se le lancette tornano alle otto, oggi ricomincia da capo. E domani non arriverà mai.", 1.2),
    ('narr', 'narr', "Ma la chiave ormai era diventata un ingranaggio, e non voleva più uscire.", 1.4),
    ('leo', 'leo', "Ho due soluzioni: girare la chiave al contrario, ma non so cosa succederà. Oppure salire in cima alla torre e spingere le lancette con le mie mani. Cosa faccio? Scrivi A o B nei commenti.", 1.9),
 ], YEL={"d'oro", 'indietro', 'brillò', 'ingranaggio', 'dong!', 'nove', 'risvegliò', 'salvo!', 'evviva!', 'cono', 'strana', 'contrario', 'riavvolgendo',
         'otto', 'capo', 'domani', 'mai', 'uscire', 'chiave', 'torre', 'lancette', 'commenti', 'mani'},
    BLU=set(), POP={"d'oro", 'indietro', 'ingranaggio', 'dong!', 'nove', 'risvegliò', 'salvo!', 'evviva!', 'strana', 'riavvolgendo', 'capo', 'mai',
                    'uscire', 'contrario', 'torre', 'commenti', 'a', 'b'}),
 'g2b': dict(dur=None, tail=7.6, lines=[
    ('leo', 'leo', "Avete scelto la campanella magica. L'ho suonata… e qualcuno ha risposto, da dentro l'orologio.", '@0.15'),
    ('narr', 'narr', "Al terzo rintocco, lo sportellino si aprì. Ne uscì un ometto minuscolo, con la barba bianca e una lente sull'occhio.", 2.0),
    ('custode', 'custode', "Buonasera! Sono il Custode del Tempo. Chi ha suonato la mia campanella?", 1.6),
    ('fuffi', 'fuffi', "È stato lui, Leo. Io sono solo il gatto.", 0.5),
    ('narr', 'narr', "Il Custode aveva in tasca un ingranaggio d'oro nuovo, proprio quello che mancava.", 1.4),
    ('custode', 'custode', "Te lo do volentieri. Ma ogni ingranaggio costa un minuto. Un minuto del tuo tempo.", 0.6),
    ('narr', 'narr', "Leo pensò ai suoi minuti più belli: il gol alla partita, l'abbraccio della nonna, la prima volta che Fuffi aveva parlato.", 2.0),
    ('custode', 'custode', "Il minuto che mi darai, tu non lo ricorderai più. Scegli con il cuore.", 1.6),
    ('narr', 'narr', "Le lancette tremavano. Mancava solo un minuto alle nove.", 1.8),
    ('leo', 'leo', "Posso dargli il minuto del gol più bello, oppure il minuto in cui Fuffi ha parlato per la prima volta. Cosa faccio? Scrivi A o B nei commenti.", 1.9),
 ], YEL={'risposto', 'orologio', 'minuscolo', 'tempo', "d'oro", 'mancava', 'minuto', 'gol', 'nonna', 'parlato', 'più', 'cuore', 'nove', 'commenti', 'barba', 'lente'},
    BLU={'campanella', 'magica', 'custode'}, POP={'risposto', 'minuscolo', 'tempo', "d'oro", 'minuto', 'gol', 'nonna', 'parlato', 'cuore', 'nove', 'commenti', 'a', 'b', 'campanella', 'custode'}),
 'sigilli': dict(dur=180.0, tail=0, lines=[
    ('narr', 'narr', "A Vortea, la magia non si pronuncia. Si disegna.", '@2.2'),
    ('leo', 'leo', "Oggi entro nella Gilda del Gufo. Fidati.", '@13.4'),
    ('giudice', 'giudice', "Questo non è un Sigillo. È un pasticcio!", '@25.2'),
    ('leo', 'leo', "Ma… la luce era bellissima, no?", '@29.0'),
    ('selene', 'selene', "Scappa prima di farti male.", '@32.6'),
    ('selene', 'selene', "Io vincerò il Torneo. Tu non arriverai nemmeno al primo turno.", '@38.4'),
    ('leo', 'leo', "Scommettiamo?", '@44.2'),
    ('dorian', 'dorian', "Che rumorosi…", '@49.6'),
    ('malvia', 'malvia', "Vortea ha dimenticato cosa significa disegnare davvero.", '@63.4'),
    ('orfeo', 'orfeo', "Tutti dietro di me! È la Regina Noctis!", '@68.4'),
    ('selene', 'selene', "Non… riesco più a muovermi…", '@80.6'),
    ('leo2', 'leo', "Non permetterò che ti facciano del male!", '@86.0'),
    ('leo2', 'leo', "Questo è il mio Sigillo… Vuoto!", '@94.2'),
    ('orfeo', 'orfeo', "Il Sigillo proibito… esiste ancora!", '@103.0'),
    ('malvia', 'malvia', "Interessante. Un ragazzo che copia la mia magia… Ti troverò di nuovo.", '@114.6'),
    ('leo', 'leo', "E io ti batterò.", '@123.2'),
    ('orfeo', 'orfeo', "Quel Sigillo ha un prezzo, ragazzo. Ma nella mia Gilda nessuno lotta da solo.", '@129.6'),
    ('selene', 'selene', "Grazie… per prima.", '@139.4'),
    ('malvia', 'malvia', "Il Sigillo Vuoto è sveglio. Presto sarà mio.", '@148.2'),
    ('servitore', 'servitore', "Maestà, attacchiamo la Gilda?", '@153.8'),
    ('malvia', 'malvia', "Aspettiamo. Lasciamo che diventi forte.", '@157.0'),
    ('narr', 'narr', "Un tratto vuoto. Una tempesta in arrivo. E un sogno da disegnare.", '@170.4'),
 ], YEL={'disegna.', 'disegna', 'gufo', 'fidati', 'pasticcio', 'luce', 'torneo', 'turno', 'scommettiamo', 'fulmine', 'prezzo', 'solo', 'grazie', 'forte', 'sogno', 'disegnare', 'batterò', 'male', 'nessuno'},
    BLU={'sigillo', 'vuoto', 'proibito', 'tratto', 'tempesta'}, VIO={'regina', 'noctis', 'vortea', 'davvero', 'mio', 'magia', 'sveglio', 'nuovo'},
    POP={'disegna', 'gufo', 'pasticcio', 'scommettiamo', 'vuoto', 'proibito', 'noctis', 'batterò', 'sogno', 'forte', 'mio'}),
 # Sigilli di Tempesta in 1:30 con scelta A/B: ('=', indice battuta di 'sigilli', '@nuovo inizio') riusa la battuta già tagliata dell'episodio lungo
 # (stessa clip, stessi tempi: le inquadrature rimontate restano in sincrono). Le battute nuove sono in audio/sigillib/vo/.
 'sigillib': dict(dur=90.0, tail=0, base='sigilli', lines=[
    ('=', 0, '@0.4'), ('=', 1, '@4.5'), ('=', 2, '@12.0'), ('=', 5, '@15.2'), ('=', 6, '@19.8'), ('=', 7, '@22.8'),
    ('=', 8, '@28.9'), ('=', 9, '@33.5'), ('=', 10, '@41.6'), ('=', 11, '@46.2'), ('=', 12, '@51.8'), ('=', 14, '@63.1'),
    ('orfeo_p', 'orfeo', "Il Sigillo nero sta inghiottendo l'arena! Leo, ti resta inchiostro per un solo tratto!", '@69.9'),
    ('leo_ab', 'leo', "A: copio la magia della Regina… ma il suo buio può restarmi dentro. B: un fulmine insieme a Selene… più debole, ma non sono solo. Cosa faccio? Scrivi A o B nei commenti!", '@76.9'),
 ], YEL={'disegna.', 'disegna', 'gufo', 'fidati', 'pasticcio', 'torneo', 'turno', 'scommettiamo', 'male', 'solo', 'fulmine', 'selene', 'commenti', 'insieme'},
    BLU={'sigillo', 'vuoto', 'tratto', 'inchiostro'}, VIO={'regina', 'noctis', 'vortea', 'davvero', 'magia', 'nuovo', 'nero', 'buio', 'arena'},
    POP={'disegna', 'gufo', 'pasticcio', 'scommettiamo', 'vuoto', 'noctis', 'tratto', 'buio', 'insieme', 'commenti'}),
 # Sigilli di Tempesta · Parte 2: un episodio per ogni scelta della parte 1 (stesse voci; le clip di Selene, Orfeo, Malvia e Dorian
 # contengono le battute di entrambi gli episodi: ognuno usa solo le sue)
 'sig2a': dict(dur=92.5, tail=0, lines=[
    ('leo', 'leo', "Avete scelto A. Ho copiato la magia della Regina… e qualcosa è rimasto dentro di me.", '@0.4'),
    ('selene', 'selene', "Leo… i tuoi occhi sono viola.", '@22.0'),
    ('leo', 'leo', "Sto bene! Davvero… credo.", '@25.0'),
    ('orfeo', 'orfeo', "Il Sigillo Vuoto ha trattenuto un frammento della Regina. Ogni volta che lo userai, il buio crescerà.", '@29.0'),
    ('malvia', 'malvia', "Adesso una parte di me vive in te, ragazzo. Mi basterà chiamarti.", '@38.5'),
    ('leo', 'leo', "Posso controllarlo. Devo controllarlo.", '@48.5'),
    ('dorian', 'dorian', "Oppure… lo usiamo contro di lei. Se lei può chiamarti, tu puoi trovarla.", '@52.5'),
    ('malvia', 'malvia', "Vieni da me… Sigillo Vuoto.", '@61.5'),
    ('orfeo', 'orfeo', "Leo! Resisti! Posso sigillare il frammento, ma il tuo Sigillo Vuoto si spegnerà!", '@66.0'),
    ('leo', 'leo', "A: seguo la voce fino alla torre della Regina… scopro il suo piano, ma rischio di perdermi. B: lascio che Orfeo sigilli il buio… resto me stesso, ma perdo il Sigillo Vuoto. Cosa faccio? Scrivi A o B nei commenti!", '@76.9'),
 ], YEL={'resisti', 'controllarlo', 'controllarlo.', 'trovarla', 'piano', 'stesso', 'commenti', 'bene', 'davvero', 'crescerà'},
    BLU={'sigillo', 'vuoto', 'vuoto.', 'frammento', 'sigilli'}, VIO={'regina', 'magia', 'viola', 'buio', 'chiamarti', 'voce', 'torre', 'perdermi', 'dentro'},
    POP={'viola', 'frammento', 'buio', 'chiamarti', 'controllarlo', 'trovarla', 'resisti', 'vuoto', 'perdermi', 'commenti'}),
 'sig2b': dict(dur=92.5, tail=0, lines=[
    ('leo', 'leo', "Avete scelto B. Un solo fulmine… ma disegnato in due.", '@0.4'),
    ('selene', 'selene', "Al mio tre. Uno, due… tre!", '@8.0'),
    ('leo', 'leo', "Non basta! Si sta richiudendo!", '@16.5'),
    ('dorian', 'dorian', "Tre tratti sono meglio di due.", '@20.0'),
    ('selene', 'selene', "Non pensare che questo ci renda amici.", '@29.5'),
    ('leo', 'leo', "Troppo tardi!", '@32.6'),
    ('orfeo', 'orfeo', "Un Sigillo disegnato in tre… non lo vedevo da trent'anni. Domani vi iscrivo al Torneo. Come squadra.", '@35.0'),
    ('malvia', 'malvia', "Hanno chiuso il mio portale insieme. Bene. Allora li dividerò.", '@45.0'),
    ('giudice', 'giudice', "Primo turno del Torneo del Tratto! Leo… contro Selene Ark!", '@54.0'),
    ('selene', 'selene', "Il sorteggio è truccato. Ma se combatti, combatti sul serio.", '@60.5'),
    ('dorian', 'dorian', "Il simbolo sul tabellone… è viola. È stata la Regina.", '@67.0'),
    ('leo', 'leo', "A: combatto contro Selene sul serio… ma la Regina ottiene quello che vuole. B: smaschero il sorteggio davanti a tutti… ma senza prove posso essere squalificato. Cosa faccio? Scrivi A o B nei commenti!", '@76.9'),
 ], YEL={'fulmine', 'due.', 'due', 'tre!', 'tre', 'amici.', 'amici', 'tardi!', 'tardi', 'squadra.', 'squadra', 'torneo', 'tratto!', 'serio.', 'serio', 'selene', 'commenti'},
    BLU={'sigillo', 'tratti', 'insieme.', 'insieme'}, VIO={'regina', 'portale', 'dividerò.', 'dividerò', 'viola.', 'viola', 'truccato.', 'truccato', 'sorteggio'},
    POP={'fulmine', 'tre', 'basta', 'tratti', 'amici', 'tardi', 'squadra', 'dividerò', 'selene', 'truccato', 'viola', 'commenti'}),
 'cromia': dict(dur=90.0, tail=0, lines=[
    ('leo', 'leo', "In questo mondo è rimasto un solo colore. E tra pochi minuti sparirà. Io sono l'unico che può salvarlo.", '@0.25'),
    ('narr', 'narr', "Tutto è cominciato quando Leo ha aperto l'armadio sbagliato.", '@7.4'),
    ('narr', 'narr', "Era Cromìa, il mondo dove ogni colore è vivo. E Fiocco era il suo primo amico.", '@13.2'),
    ('orsolo', 'orsolo', "Leo, indica l'aria.", '@20.6'),
    ('orsolo', 'orsolo', "Hai il Dito di Luce. Tutto ciò che disegni diventa vero. Ma solo per poco.", '@23.6'),
    ('narr', 'narr', "La Nebbia Grigia aveva già spento quasi tutto. Restava solo il giallo della Torre del Sole.", '@29.7'),
    ('orsolo', 'orsolo', "Ci sono due modi per salvare il giallo. Ma ognuno ha un prezzo.", '@36.6'),
    ('orsolo', 'orsolo', "Donare il giallo della tua felpa alla Torre. Oppure dividere la sua luce con la Nebbia.", 0.6),
    ('narr', 'narr', "Ogni disegno costava a Leo un po' di energia. E il tempo scorreva.", '@50.4'),
    ('narr', 'narr', "In cima alla Torre, il Sole tremava. E davanti a Leo… la Nebbia si alzò. Enorme, ma silenziosa.", '@57.6'),
    ('nebbio', 'nebbio', "Io non voglio spegnere il mondo. Voglio solo un colore mio. Nessuno me ne ha mai dato uno.", '@66.6'),
    ('narr', 'narr', "Leo abbassò il braccio. Ora aveva capito.", 0.6),
    ('narr', 'narr', "Tre per cento. Un solo tentativo.", '@76.6'),
    ('leo', 'leo', "Il problema è uno: il giallo sta per spegnersi. Ho due soluzioni. Cosa faccio? Scrivi A o B nei commenti.", '@81.0'),
 ], YEL={'colore', 'minuti', 'sparirà', 'salvarlo', "l'unico", 'armadio', 'sbagliato.', 'sbagliato', 'cromìa', 'vivo', 'amico', 'dito', 'luce', 'vero', 'poco', 'giallo',
         'sole', 'modi', 'prezzo', 'felpa', 'energia', 'scorreva', 'tremava', 'silenziosa', 'mio', 'capito', 'tentativo', 'soluzioni', 'commenti', 'spegnersi', 'torre', 'disegni', 'cento.', 'cento', "l'aria"},
    BLU={'nebbia', 'grigia', 'fiocco', 'spento'}, POP={'colore', 'sparirà', "l'unico", 'sbagliato', 'cromìa', 'amico', 'luce', 'vero', 'poco', 'giallo', 'modi', 'prezzo',
         'energia', 'scorreva', 'silenziosa', 'mio', 'capito', 'tentativo', 'soluzioni', 'commenti', 'a', 'b', 'nebbia', 'cento'}),
 'chiave': dict(dur=90.0, tail=4.7, lines=[
    ('narr', 'narr', "Oggi tutti ricevono una chiave speciale. E la mia non brilla.", '@0.15'),
    ('narr', 'narr', "Nel villaggio di Aurora, oggi è il Giorno delle Chiavi. Tutti scoprono il loro potere. Una vola, una canta, una cambia i colori, e una accende il fuoco gentile.", 0.8),
    ('narr', 'narr', "Poi toccò a Leo. Ma la sua chiave restò muta.", 0.7),
    ('mia', 'mia', "Forse è rotta.", 0.6, (0.02, None)),
    ('leo', 'leo', "Forse sì.", 0.5),
    ('fuffi', 'fuffi', "Non è rotta. Sta solo aspettando.", 0.6),
    ('sindaco', 'sindaco', "La Chiave del Sole è sparita! Alle sette il sole non potrà sorgere!", 0.6),
    ('narr', 'narr', "La chiave che fa sorgere il sole si è persa. E il tempo corre.", 0.5),
    ('fuffi', 'fuffi', "Senti? Sta chiamando qualcosa.", 0.9),
    ('narr', 'narr', "La mia chiave non apre le porte che esistono. Ne crea di nuove.", 4.0),
    ('narr', 'narr', "Qui finiscono tutte le cose perse. Calzini, ombrelli, giocattoli… tutto quello che Aurora ha perduto. Ma io ho pochi minuti.", 1.4),
    ('narr', 'narr', "In fondo alla stanza c'erano due porte. Dietro una, un caldo bagliore. Dietro l'altra, una vocina che piangeva.", 1.2),
    ('fuffi', 'fuffi', "La chiave può aprirne una sola. L'altra si chiuderà per sempre.", 0.5),
    ('narr', 'narr', "Dietro una porta c'è la Chiave del Sole. Dietro l'altra c'è qualcuno che ha bisogno di me. Quale scelgo?", 1.3),
    ('narr', 'narr', "Scrivi A o B nei commenti.", 2.6),
 ], YEL={'chiave', 'speciale', 'brilla', 'chiavi', 'potere', 'aurora', 'muta', 'aspettando', 'sole', 'sparita', 'sette', 'persa', 'perse', 'corre', 'chiamando',
         'nuove', 'minuti', 'porte', 'bagliore', 'sola', 'sempre', 'scelgo?', 'scelgo', 'commenti', 'rotta'},
    BLU={'vocina', 'qualcuno'}, POP={'speciale', 'brilla', 'muta', 'aspettando', 'sole', 'sparita', 'persa', 'perse', 'corre', 'chiamando', 'nuove', 'minuti',
                                   'bagliore', 'vocina', 'sola', 'sempre', 'qualcuno', 'scelgo', 'commenti', 'a', 'b'}),
 'messaggio': dict(dur=120.0, tail=0, lines=[
    ('narr', 'narr', "Mi è arrivato un messaggio da me stesso. E dice che ho dieci secondi.", '@0.2'),
    ('msg', 'msg', "Tra dieci secondi cadrà la tazza dal tavolo. Spostala.", '@5.3'),
    ('leo', 'leo', "Ma dai, è impossibile!", '@9.7'),
    ('narr', 'narr', "Non l'ho spostata. E si è rotta.", '@15.9'),
    ('msg', 'msg', "Tra quattro minuti andrà via la luce. Prendi la torcia nel cassetto blu.", '@18.4'),
    ('narr', 'narr', "Se non l'avessi presa, ora sarei al buio.", '@27.4'),
    ('leo', 'leo', "Chi sei?", '@32.3'),
    ('msg', 'msg', "Sono tu. Tra un'ora. Non ho molto tempo.", '@34.0'),
    ('msg', 'msg', "Tra tre minuti Fuffi scapperà dalla finestra. Chiudila.", '@38.0'),
    ('narr', 'narr', "Il mio gatto voleva scappare. E io l'ho fermato.", '@42.4'),
    ('leo', 'leo', "Io del futuro sa tutto!", '@46.0'),
    ('msg', 'msg', "Alle 21:40 suonerà il campanello. Non aprire. Qualunque cosa senti.", '@48.6'),
    ('narr', 'narr', "Il quarto messaggio era diverso. Più serio.", '@55.0'),
    ('altro', 'altro', "Leo? Sono io. Apri, ti prego!", '@62.4'),
    ('narr', 'narr', "C'era un altro me. Fuori dalla mia porta.", '@68.4'),
    ('altro', 'altro', "Il tablet ti sta mentendo! Ti ha detto cose giuste per farti fidare. L'ultimo messaggio è quello falso!", '@72.4'),
    ('msg', 'msg', "Non fidarti di lui. Ha il mio aspetto, ma non sono io.", '@79.4'),
    ('narr', 'narr', "Uno dei due mente. E io non so quale.", '@83.2'),
    ('altro', 'altro', "Mancano cinque minuti. Dopo sarà troppo tardi.", '@91.4'),
    ('narr', 'narr', "Il tempo sta per scadere.", '@95.6'),
    ('narr', 'narr', "Se apro, e fosse lui… Se non apro, e fosse vero…", '@103.4'),
    ('narr', 'narr', "Io ho scelto. Ma adesso tocca a voi. Chi dice la verità?", '@110.4'),
    ('narr', 'narr', "Scrivilo nei commenti. A o B?", '@115.6'),
 ], YEL={'messaggio', 'dieci', 'secondi', 'tazza', 'rotta', 'luce', 'torcia', 'buio', 'fuffi', 'finestra', 'scappare', 'fermato', 'futuro', 'tutto',
         'campanello', 'aprire', 'aprire.', 'quarto', 'serio', 'altro', 'porta', 'mente', 'quale', 'falso', 'tempo', 'scadere', 'verità', 'commenti', 'scegli',
         'impossibile', '2140', 'cinque', 'tardi', 'identico', 'stesso'},
    BLU={'tablet', 'tu', "un'ora", 'aspetto', 'fidarti', 'mentendo'},
    POP={'messaggio', 'dieci', 'secondi', 'rotta', 'buio', 'fermato', 'tutto', 'aprire', 'serio', 'porta', 'mente', 'falso', 'scadere', 'verità', 'commenti', 'a', 'b',
         'impossibile', '2140', 'tardi', 'stesso', 'tu', 'mentendo'}),
 'like': dict(dur=None, tail=4.6, lines=[
    ('narr', 'narr', "In un mondo dove tutti nascono con un potere magico… esisteva un ragazzo che non avrebbe dovuto nemmeno essere vivo.", '@0.4'),
    ('mago', 'mago', "Impossibile… questo ragazzo non possiede alcuna magia!", 0.8),
    ('narr', 'narr', "Quella notte, Leo fuggì da solo nella foresta. Ma qualcosa lo stava seguendo.", 1.1),
    ('leo', 'leo', "Chi… chi c'è?!", 0.6),
    ('narr', 'narr', "Una creatura d'ombra. E Leo non aveva nessun potere.", 0.8),
    ('sistema', 'sistema', "Sistema attivato. Potere speciale: Energia dell'Eternità.", 1.2),
    ('sistema', 'sistema', "Il tuo potere cresce attraverso l'energia generata dagli altri.", 1.1),
    ('leo', 'leo', "Cosa? Che cosa significa?", 0.4),
    ('sistema', 'sistema', "Missione speciale. Ottieni 100 like per sbloccare la prima abilità.", 0.9),
    ('narr', 'narr', "Leo è in pericolo! Se non diventa più forte, questa potrebbe essere la sua ultima notte. Aiutiamolo!", 0.4),
    ('sistema', 'sistema', "100 like raggiunti. Nuova abilità sbloccata: Palla di fuoco.", 1.8),
    ('leo', 'leo', "Palla di fuoco!", 0.3),
    ('narr', 'narr', "Leo pensò di essere salvo. Ma dalla foresta uscirono altri tre mostri, ancora più grandi.", 1.9),
    ('sistema', 'sistema', "Nuova missione. Raggiungi 500 like per sbloccare il livello 2.", 0.8),
    ('narr', 'narr', "Aspettate! Non basta ancora! Leo ha bisogno di altri like, commenti e nuovi follower!", 0.4),
    ('sistema', 'sistema', "500 like raggiunti. Livello 2 sbloccato: Fulmine celeste.", 1.8),
    ('leo', 'leo', "Fulmine celeste!", 0.3),
    ('narr', 'narr', "Poi, all'improvviso, il cielo diventò nero.", 1.9),
    ('sistema', 'sistema', "Attenzione. Presenza rilevata. Livello del nemico: 999.", 1.0),
    ('leo', 'leo', "Livello… 999?!", 0.4),
    ('figura', 'figura', "Finalmente ti ho trovato… portatore dell'Energia dell'Eternità.", 1.0),
    ('sistema', 'sistema', "Missione impossibile. 1000 like, 100 commenti e 50 nuovi follower.", 1.1),
    ('narr', 'narr', "Riusciremo a salvare Leo? Lascia un like, scrivi nei commenti quale potere dovrebbe sbloccare, e seguici per continuare la sua avventura!", 0.5),
    ('leo', 'leo', "Non ho paura di te.", 0.7),
 ], YEL={'magico', 'vivo', 'magia!', 'magia', 'impossibile', 'ombra', "d'ombra", 'potere', 'nessun', 'pericolo!', 'pericolo', 'ultima', 'notte', 'aiutiamolo', '100', '500', '999', '1000', '50', 'like',
         'commenti', 'follower', 'fuoco', 'celeste', 'livello', '2', 'tre', 'mostri', 'nero', 'salvare', 'seguici', 'paura', 'salvo', 'grandi', 'avventura'},
    BLU={'sistema', 'energia', "dell'eternità", 'eternità', 'missione', 'abilità', 'attivato', 'speciale', 'sbloccata', 'sbloccato', 'raggiunti', 'attenzione', 'presenza', 'rilevata', 'impossibile.'},
    POP={'vivo', 'magia', 'ombra', "d'ombra", 'nessun', "dell'eternità", 'eternità', 'pericolo', 'aiutiamolo', '100', '500', '999', '1000', '50', 'like', 'fuoco', 'celeste', 'mostri', 'nero',
         'sistema', 'attivato', 'missione', 'sbloccata', 'sbloccato', 'attenzione', 'commenti', 'follower', 'seguici', 'paura', 'grandi'}),
 'likea': dict(dur=None, tail=3.9, lines=[
    ('narr', 'narr', "In un mondo dove tutti nascono con un potere magico… esisteva un ragazzo che non avrebbe dovuto nemmeno essere vivo.", '@0.3'),
    ('leo', 'leo', "Ti prego… brilla…", 0.55),
    ('mago', 'mago', "Impossibile… questo ragazzo non possiede alcuna magia!", 0.75),
    ('narr', 'narr', "Quella notte, Leo fuggì da solo nella foresta. Ma qualcosa lo stava seguendo.", 0.85),
    ('leo', 'leo', "Chi… chi c'è?!", 0.5),
    ('narr', 'narr', "Una creatura d'ombra. E Leo non aveva nessun potere.", 0.55),
    ('sistema', 'sistema', "Sistema attivato. Potere speciale: Energia dell'Eternità.", 0.85),
    ('sistema', 'sistema', "Il tuo potere cresce attraverso l'energia generata dagli altri.", 0.75),
    ('leo', 'leo', "Cosa? Che cosa significa?", 0.35),
    ('sistema', 'sistema', "Missione speciale. Ottieni 100 like per sbloccare la prima abilità.", 0.55),
    ('narr', 'narr', "Leo è in pericolo! Se non diventa più forte, questa potrebbe essere la sua ultima notte. Aiutiamolo!", 0.35),
    ('sistema', 'sistema', "100 like raggiunti. Nuova abilità sbloccata: Palla di fuoco.", 1.35),
    ('leo', 'leo', "Palla… di… FUOCO!", 0.35),
    ('narr', 'narr', "Leo pensò di essere salvo. Ma dalla foresta uscirono altri tre mostri, ancora più grandi.", 1.35),
    ('sistema', 'sistema', "Nuova missione. Raggiungi 500 like per sbloccare il livello 2.", 0.45),
    ('narr', 'narr', "Aspettate! Non basta ancora! Leo ha bisogno di altri like, commenti e nuovi follower!", 0.35),
    ('sistema', 'sistema', "500 like raggiunti. Livello 2 sbloccato. Nuova abilità: Fulmine celeste.", 1.35),
    ('leo', 'leo', "Fulmine… CELESTE!", 0.35),
    ('narr', 'narr', "Poi, all'improvviso, il cielo diventò nero.", 1.35),
    ('sistema', 'sistema', "Attenzione. Presenza rilevata. Livello del nemico: 999.", 0.75),
    ('leo', 'leo', "Livello… 999?!", 0.35),
    ('figura', 'figura', "Finalmente… ti ho trovato… portatore dell'Energia dell'Eternità.", 0.75),
    ('sistema', 'sistema', "Missione impossibile. Raggiungi 1000 like, 100 commenti e 50 nuovi follower per sbloccare il tuo prossimo potere.", 0.75),
    ('narr', 'narr', "Riusciremo a salvare Leo? Lascia un like, scrivi nei commenti quale potere dovrebbe sbloccare, e seguici per continuare la sua avventura!", 0.4),
    ('leo', 'leo', "Non ho paura di te.", 0.45),
 ], YEL={'magico', 'vivo', 'magia!', 'magia', 'ombra', "d'ombra", 'potere', 'nessun', 'pericolo!', 'pericolo', 'ultima', 'notte', 'aiutiamolo', '100', '500', '999', '1000', '50', 'like',
         'commenti', 'follower', 'fuoco', 'celeste', 'livello', '2', 'tre', 'mostri', 'nero', 'salvare', 'seguici', 'paura', 'salvo', 'grandi', 'avventura', 'brilla', 'adesso'},
    BLU={'sistema', 'energia', "dell'eternità", 'eternità', 'missione', 'abilità', 'attivato', 'speciale', 'sbloccata', 'sbloccato', 'raggiunti', 'attenzione', 'presenza', 'rilevata', 'impossibile.'},
    POP={'vivo', 'magia', 'ombra', "d'ombra", 'nessun', "dell'eternità", 'eternità', 'pericolo', 'aiutiamolo', '100', '500', '999', '1000', '50', 'like', 'fuoco', 'celeste', 'mostri', 'nero',
         'sistema', 'attivato', 'missione', 'sbloccata', 'sbloccato', 'attenzione', 'commenti', 'follower', 'seguici', 'paura', 'grandi', 'brilla', 'adesso'}),
}
# il silenzio di 1 s prima della scelta finale: l'ultima battuta di Leo parte 1.9 s dopo la precedente (la musica si ferma nel mezzo)

norm = lambda w: re.sub(r"[^a-zàèéìòù0-9']", '', w.lower().replace('’', "'")).strip("'")

# Il gatto dell'orologio (5 episodi): copione in fz_script.py · tutte le battute non del narratore stanno nella clip "dlg"
from fz_script import S as FZ
FZW = dict(
 fz1=(set("foto anni gatto nonno album 1975 occhi verdi cuore tacca orologio torre matita fermo mezzanotte ripartito finestra piazza porticina ingranaggi muro anni? data novembre".split()), {'1975', 'ripartirà', 'ripartito', '1875', 'hai', 'sola', 'cuore'}),
 fz2=(set("torre città indietro telefono rete occhiali nonno bambino fontana custode tempo cuore d'oro mezzanotte collare sparirà".split()), {'sbadigliò', "d'oro", 'casa', 'collare', 'sparirà'}),
 fz3=(set("nonno tempo ore giardino miagolio amico fusa custode orologio torre sempre trasparente mezzanotte vuoto cuore cancellando".split()), {'amico', 'sempre', 'trasparente', 'sparirai', 'vuoto'}),
 fz4=(set("mezzanotte cuore tempo tetto ombra tetti brillava vicoli lampione fuffi orecchie nonno piedi torre gradini minuto addio luce buio".split()), {'tetto', 'tu', 'piedi', 'minuto', 'luce', 'buio'}),
 fz5=(set("letto diverso ciotola tablet torre orologio nonno anni album foto io gattino verdi cuore piazza mezzanotte rintocco 2075 1975".split()), {'diverso', 'sparite', 'cambiata', 'io', '2075', 'cuore'}),
)
for _ep, _L in FZ.items():
    _y, _p = FZW[_ep]
    EP[_ep] = dict(dur=90.0, tail=0, lines=[('narr' if w == 'narr' else 'dlg', w, t, g) for w, t, g in _L],
                   YEL={norm(x) for x in _y | _p} | {'fuffi'}, BLU=set(), POP={norm(x) for x in _p},
                   spkfx={'nonno': dict(rate=0.9, lp=3800), 'bruno': dict(rate=1.15), 'custode': dict(rate=0.93, echo=(0.045, 0.3))})

# Il gatto che tutti hanno dimenticato (5 episodi): copione in gd_script.py · una clip per personaggio (voci diverse)
from gd_script import S as GD
GAPK = {'pp1': 1.0, 'pp2': 1.7, 'pp3': 1.5, 'pp4': 1.5, 'pp5': 1.7, 'cu1': 0.7, 'cu2': 0.7, 'cu3': 0.7, 'cu4': 0.7, 'cu5': 0.7}   # pause più lunghe dove il copione è corto (storia ~76-80 s come gd)
GDW = dict(
 gd1=(set("gatto esiste me fuffi foto frigo buco cuscino caldo campanellino quaderno vuoti zampetta dorata altalena trasparente secondo impronte dorate svanire biblioteca cinque tramonti lanterna azzurra luce voltò scappai biglietto lanterne sempre miagolio commenti stanotte alba".split()),
      {'esiste', 'buco', 'caldo', 'vuoti', 'dorata', 'trasparente', 'svanire', 'tramonti', 'scappai', 'sempre', 'miagolio', 'commenti'}),
 gd2=(set("fuffi biblioteca seguiva pazzo respirassero bianche cancellato quaderno grigio campanellino squadra oggi scritta lanterna apre detto oro custode corri miagolio illuminarono piangendo prima quattro scala buio città sparì facciamo commenti".split()),
      {'respirassero', 'bianche', 'oro', 'corri', 'miagolio', 'quattro', 'città', 'commenti'}),
 gd3=(set("scala lanterna tommaso esplodo guardia capovolta nomi pip nuvola ponte bugia ragni pizza ronron mercato fuffi promessa cattive ombra spenta sei io calligrafia fidati custode triste fido commenti".split()),
      {'capovolta', 'nuvola', 'ragni', 'pizza', 'ronron', 'promessa', 'ombra', 'fidati', 'commenti'}),
 gd4=(set("mia sparita quaderno mano insieme torre mille tè caldo rubo gridato mai tre notti disegno sparisca tutto finestra io ricordo peso verità compagnia sera accese desiderio tramonto cinquanta dico commenti".split()),
      {'gridato', 'sparisca', 'io', 'ricordo', 'compagnia', 'desiderio', 'cinquanta', 'commenti'}),
 pp1=(set("pip nuvola lassù cielo capovolto mamma lontana vento voce vetro pioggia messaggio gocce ricordo tramonti goccia scala aurora aria campanellino leo lanterna gialla ricordate ponte guancia bastava cerchiamo".split()),
      {'nessuno', 'lontana', 'sempre', 'aria', 'sciolse', 'ancora', 'commenti'}),
 pp2=(set("leo mia scuola tommaso soffitto pip attraverso freddo starnutire idea piovere testa ridere conosco ponte naso goccia ricordo finestre foglie occhi vento smemorato pancia trasparente collina gocce seguiamo".split()),
      {'etciù', 'pianissimo', 'classe', 'argento', 'spalancarono', 'gentili', 'quattro', 'commenti'}),
 pp3=(set("vento pezzetto collina aquiloni dimenticate guanti palloncini lettere aquilone disegno nuvoletta piccola mattina goccia perla nonna rosa giardino geranio bagnato pip ricordo foglie solo vero mamma puntino tutti".split()),
      {'sorride', 'seconda', 'pioggia', 'terza', 'scrivere', 'puntino', 'commenti'}),
 pp4=(set("vento segreto tutto piccola famiglia fratelli temporali tuoni lampi acquazzoni gocce niente dimenticare triste mamma cercando pioggia lacrime goccia pezzetto quarta occhi nome voce pip casa abbraccio lassù domani coraggio cielo arrivo".split()),
      {'piccolissime', 'accontentò', 'lacrime', 'abbraccio', 'lei', 'enorme', 'commenti'}),
 pp5=(set("ricordato tramonto collina aurora aquiloni pronti tre cielo arancione vento faccio giù tutti smemorato su mamma pip goccia nuvola scusa piccolo felicità gocce arcobaleno nonna geranio sera piove saluto storia".split()),
      {'forte', 'lei', 'mancato', 'quinta', 'piccolissime', 'arcobaleno', 'commenti'}),
 cu1=(set("custode fuffi sparendo notte lanterna gialla tremare vetro scritta luce spegne ricorda piazza spalla fontana trasparente tramonti nome perso aurora lampione ferro lettera incisa ricordo accendevo campanellino suono conosco impronte azzurre cerco".split()),
      {'sparendo', 'spegne', 'trasparente', 'perso', 'incisa', 'conosco', 'azzurre', 'commenti'}),
 cu2=(set("custode sparire archivio biblioteca tommaso polvere lampione scatole cartella aurora foto bianco nero lampionaio bambino lanterna gatto campanellino fuffi nipote nome sbiadito dimenticato ricordo luci freddo paura debole casa subito".split()),
      {'mille', 'nero', 'uguale', 'sbiadito', 'secondo', 'paura', 'tre', 'commenti'}),
 cu3=(set("campanellino casa notte soffitta scatola latta rosa ciotolina mimì gatto foto disegno pastelli bambino lanterna neve firma dieci amico migliore lampioni nonno nome ricordo finestra luce azzurra custode lacrima cappello spenta faccio".split()),
      {'scricchiola', 'rosa', 'mimì', 'anni', 'strano', 'terzo', 'lacrima', 'commenti'}),
 cu4=(set("nonna bambino nome disegno custode torre lanterne neve lampioni nonno mimì lanterna luce azzurra dimenticati porta piccola campanellino rosa casa ricordo bene nevicare cinque incontrare".split()),
      {'adesso', 'dove', 'lei', 'dimenticarono', 'quarto', 'voluto', 'prima', 'commenti'}),
 cu5=(set("custode tramonto neve fontana piazza freddo aspetta lanterna spenta cappello occhi fuffi campanellino tin mimì ettore oro lampioni aurora lampionaio nonno ricordo grazie rosa ricordi tè domenica sorrise impronte dorate storia".split()),
      {'piano', 'conosco', 'ettore', 'oro', 'soli', 'quinto', 'tu', 'dorate', 'commenti'}),
 gd5=(set("verità io tramonto aurora gente voce fai qui tetti cinquantacinque arrabbiato dispiace fuffi torna quinta luce cielo miagolio ronron ombra nome ricordo finito lui ridevo cappello gentili parole scegli gialla spalla andò storia commenti".split()),
      {'voce', 'cinquantacinque', 'torna', 'cielo', 'finito', 'lui', 'gentili', 'scegli', 'spalla', 'commenti'}),
)
for _ep, _L in GD.items():
    if _ep not in GDW: continue
    _y, _p = GDW[_ep]
    _cm = __import__('pc_script').CLIP.get(_ep[:2], {})
    EP[_ep] = dict(dur=90.0, tail=0, lines=[(_cm.get(w, w), w, t, g * (GAPK.get(_ep, 1.0) if _k < len(_L) - 2 else 1.0) if isinstance(g, (int, float)) else g) for _k, (w, t, g) in enumerate(_L)], YEL={norm(x) for x in _y | _p}, BLU=set(), POP={norm(x) for x in _p})

def spk_fx(seg, f):
    """effetto per personaggio sulle battute della clip comune: ricampiona (voce più acuta/grave e più veloce/lenta), filtro, eco"""
    r = f.get('rate', 1.0)
    if r != 1.0: n = int(len(seg) / r); seg = np.interp(np.arange(n) * r, np.arange(len(seg)), seg).astype(np.float32)
    if f.get('lp'):
        X = np.fft.rfft(seg); fr = np.fft.rfftfreq(len(seg), 1 / SR); seg = np.fft.irfft(X / np.sqrt(1 + (fr / f['lp']) ** 4), len(seg)).astype(np.float32)
    if f.get('echo'):
        d, g = f['echo']; k = int(d * SR); out = seg.copy(); out[k:] += seg[:-k] * g; out[2 * k:] += seg[:-2 * k] * g * 0.5; seg = out
    return seg

def asr_tokens(ws):
    out = []
    for w, a, b in ws:
        if w.startswith("'") and out: out[-1] = [out[-1][0] + w, out[-1][1], b]      # "l 'ombra" -> "l'ombra"
        else: out.append([w, a, b])
    fix = {'sophia': 'sofia', 'tomaso': 'tommaso', 'tombaso': 'tommaso', '8': 'otto', '7': 'sette', 'tocco': 'toccò', 'serota': 'rotta', 'sé': 'se', 'gola': 'gol', 'apri': 'aprì', 'torno': 'tornò', 'intasca': 'tasca', 'etermità': 'eternità', "dell'etermità": "dell'eternità", 'mille': '1000', 'fugì': 'fuggì', 'cromia': 'cromìa', 'indicalaria': "l'aria", 'vorte': 'vortea', 'maèsta': 'maestà', 'rifinito': 'finito', 'tomasso': 'tommaso', 'peep': 'pip', 'pipe': 'pip', 'piip': 'pip', 'sofitto': 'soffitto', 'andamo': 'andammo', '1': 'uno', '2': 'due', '3': 'tre', '5': 'cinque'}
    res = []
    i = 0
    while i < len(out):
        w = norm(out[i][0])
        if w == 'non' and i + 2 < len(out) and norm(out[i + 1][0]) == 'la' and norm(out[i + 2][0]) == 'rosa': res += [['nonna', out[i][1], out[i][2]], ['rosa', out[i + 2][1], out[i + 2][2]]]; i += 3; continue
        if w == 'tom' and i + 1 < len(out) and norm(out[i + 1][0]) == 'maso': res.append(['tommaso', out[i][1], out[i + 1][2]]); i += 2; continue
        res.append([fix.get(w, w), out[i][1], out[i][2]]); i += 1
    return res

def align(script_words, asr):
    """tempi per ogni parola del copione: corrispondenze esatte dalla trascrizione, il resto interpolato"""
    S = [norm(w) for w in script_words]; A = [a[0] for a in asr]
    T = [None] * len(S)
    for blk in difflib.SequenceMatcher(None, S, A, autojunk=False).get_matching_blocks():
        for k in range(blk.size): T[blk.a + k] = (asr[blk.b + k][1], asr[blk.b + k][2])
    # gruppi non allineati: ripartisci l'intervallo disponibile in proporzione alla lunghezza
    i = 0
    while i < len(S):
        if T[i] is not None: i += 1; continue
        j = i
        while j < len(S) and T[j] is None: j += 1
        a = T[i - 1][1] if i > 0 else (T[j][0] - 0.4 * (j - i) if j < len(S) else 0)
        b = T[j][0] if j < len(S) else a + 0.35 * (j - i)
        L = [max(1, len(S[k])) for k in range(i, j)]; tot = sum(L); t = a
        for k, l in zip(range(i, j), L): d = (b - a) * l / tot; T[k] = (t, t + d); t += d
        i = j
    return T

def main():
    ep = sys.argv[1]; plan = '--plan' in sys.argv; cfg = EP[ep]
    asr = json.load(open(os.path.join(HERE, 'asr_p2.json')))
    def words_of(ep, lines):
        # allinea ogni clip con l'intero copione di quella clip (battute nell'ordine)
        clips, wbl = {}, {}
        for li, L in enumerate(lines):
            if L[0] != '=': clips.setdefault(L[0], []).append(li)
        for clip, lis in clips.items():
            sw, owner = [], []
            for li in lis:
                ws = lines[li][2].split(); sw += ws; owner += [li] * len(ws)
            T = align(sw, asr_tokens(asr[f'{ep}/{clip}.wav']))
            for w, li, tt in zip(sw, owner, T): wbl.setdefault(li, []).append([w, tt[0], tt[1]])
        return wbl
    words_by_line = words_of(ep, cfg['lines']); src_ep = {}
    if cfg.get('base'):                          # battute riprese dall'episodio base, con il loro allineamento originale
        bl = EP[cfg['base']]['lines']; bw = words_of(cfg['base'], bl); new = []
        for li, L in enumerate(cfg['lines']):
            if L[0] == '=':
                B = bl[L[1]]; new.append((B[0], B[1], B[2], L[2]) + tuple(B[4:])); words_by_line[li] = [list(w) for w in bw[L[1]]]; src_ep[li] = cfg['base']
            else: new.append(L)
        cfg = dict(cfg, lines=new)
    # posizionamento
    segs, t = [], 0.0
    for li, L in enumerate(cfg['lines']):
        clip, who, text, gap = L[:4]; ov = L[4] if len(L) > 4 else None
        if gap == 'skip': continue              # battuta registrata ma tagliata al montaggio (serve solo all'allineamento)
        ws = words_by_line[li]
        if ov and ov[0] is not None:            # la clip contiene parole spurie prima: correggi l'inizio della prima parola
            k = ws[0][2] - ws[0][1]; ws[0][1] = ov[0]; ws[0][2] = max(ws[0][2], ov[0] + min(k, 0.5))
        c0 = max(0.0, ws[0][1] - 0.1); c1 = ws[-1][2] + 0.18
        at = float(gap[1:]) if isinstance(gap, str) else t + gap
        rate = cfg.get('spkfx', {}).get(who, {}).get('rate', 1.0)
        segs.append(dict(li=li, clip=clip, who=who, c0=c0, c1=c1, at=at, words=ws, rate=rate))
        t = at + (c1 - c0) / rate
    dur = cfg['dur'] or round(t + cfg['tail'], 1)
    for s in segs:
        d = (s['c1'] - s['c0']) / s['rate']
        print(f"{s['li']:2d} {s['who']:5s} {s['at']:6.2f} – {s['at'] + d:6.2f}  ({d:4.2f}s)  {cfg['lines'][s['li']][2][:70]}")
        for w in s['words']:
            if norm(w[0]) in cfg['POP']: print(f"      {w[0]:>14s} {s['at'] + (w[1] - s['c0']) / s['rate']:6.2f}")
    print('DUR', dur)
    if plan: return
    N = int(SR * dur); full = np.zeros(N, np.float32); spk = {k: np.zeros(N, np.float32) for k in ('leo', 'narr', 'nonna', 'ombra', 'fuffi', 'custode', 'mia', 'sindaco', 'mago', 'figura', 'sistema', 'orsolo', 'nebbio', 'giudice', 'selene', 'dorian', 'malvia', 'orfeo', 'servitore', 'msg', 'altro', 'nonno', 'bruno', 'tommaso', 'pip', 'mamma', 'ettore')}
    words, lines = [], []
    for s in segs:
        x, sr = load(os.path.join(ROOT, 'audio', src_ep.get(s['li'], ep), 'vo', s['clip'] + '.wav')); assert sr == SR
        seg = x[int(s['c0'] * SR):int(s['c1'] * SR)].copy(); fade = int(0.02 * SR)
        seg[:fade] *= np.linspace(0, 1, fade); seg[-fade:] *= np.linspace(1, 0, fade)
        fxs = cfg.get('spkfx', {}).get(s['who'])
        if fxs: seg = spk_fx(seg, fxs)
        rt = s['rate']
        i0 = int(s['at'] * SR); n = min(len(seg), N - i0); full[i0:i0 + n] += seg[:n]; spk[s['who']][i0:i0 + n] += seg[:n]
        off = s['at'] - s['c0']; ws = s['words']
        lines.append({'t0': round(s['at'], 3), 't1': round(s['at'] + (s['c1'] - s['c0']) / rt, 3), 'who': s['who'], 'text': cfg['lines'][s['li']][2]})
        for k, (w, a, b) in enumerate(ws):
            key = norm(w)
            col = 'blu' if key in cfg['BLU'] else ('yel' if key in cfg['YEL'] else ('vio' if key in cfg.get('VIO', ()) else ''))
            if k > 0 and norm(ws[k - 1][0]) == 'scrivi' and key == 'a': col = 'yel'
            if key == 'b' and k > 0 and norm(ws[k - 1][0]) == 'o': col = 'blu'
            if w in ('A:', 'B:'): col = 'yel' if key == 'a' else 'blu'
            if ep == 'messaggio' and key == 'non' and k + 1 < len(ws) and norm(ws[k + 1][0]) == 'aprire': col = 'yel'
            nxt = ws[k + 1][1] if k + 1 < len(ws) else b + 0.3
            tA = s['at'] + (a - s['c0']) / rt; tB = s['at'] + (min(b, nxt) - s['c0']) / rt
            words.append({'w': w.upper(), 't0': round(tA, 3), 't1': round(tB, 3), 'col': col,
                          'pop': bool(col) and key in cfg['POP'] or key in ('no',) and s['who'] == 'leo' or w in ('A:', 'B:'), 'end': bool(re.search(r'[.!?…:,]$', w)), 'who': s['who']})
    full *= 0.7 / (np.abs(full).max() + 1e-9)
    os.makedirs(os.path.join(ROOT, 'audio', ep), exist_ok=True)
    wv = wave.open(os.path.join(ROOT, 'audio', ep, 'vo_full.wav'), 'wb'); wv.setnchannels(1); wv.setsampwidth(2); wv.setframerate(SR)
    wv.writeframes((np.clip(full, -1, 1) * 32767).astype(np.int16).tobytes()); wv.close()
    mouths = {}
    for k, v in spk.items():
        e = env(v, SR, 1 / FPS); e = e / (np.percentile(e[e > 1e-4], 95) + 1e-9) if (e > 1e-4).any() else e
        mouths[k] = [round(float(m), 2) for m in np.clip((20 * np.log10(e + 1e-4) + 30) / 30, 0, 1)]
    json.dump({'dur': dur, 'fps': FPS, 'words': words, 'lines': lines, 'mouth': mouths}, open(os.path.join(ROOT, 'data', f'timeline_{ep}.json'), 'w'), ensure_ascii=False)
    print('ok', len(words), 'parole')

if __name__ == '__main__': main()

# Copione della serie "Il gatto che tutti hanno dimenticato" (5 episodi da 90 s, guida: deliverables/26-gatto-dimenticato-guida-serie.md)
# (chi, testo, pausa prima | '@inizio assoluto' | 'skip' = registrata ma tagliata al montaggio)
# chi = nome della clip: narr (Leo narratore, voice-18) · leo (voice-18) · nonna (Nonna Rosa, voice-19) · custode (voice-20) · mia (voice-21) · tommaso (voice-22)
S = {
'gd1': [
 ('narr', "Stamattina il mio gatto non esiste più. Per tutti. Tranne che per me.", '@0.3'),
 ('leo', "Nonna, hai visto Fuffi?", 0.6),
 ('nonna', "Fuffi? Quale gatto, tesoro?", 0.3),
 ('narr', "Nelle foto sul frigo c'era un buco. Proprio dove c'era lui.", 0.5),
 ('narr', "Ma il suo cuscino era ancora caldo. E io avevo ancora il suo campanellino.", 0.6),
 ('leo', "Tommaso! Ti ricordi di Fuffi?", 1.0),
 ('tommaso', "Fuffi chi? Tu non hai mai avuto un gatto!", 0.3),
 ('mia', "Leo, te lo sei inventato.", 0.3),
 ('narr', "Nel mio quaderno, i disegni di Fuffi erano tutti vuoti. Restava solo una zampetta dorata.", 0.6),
 ('narr', "Poi il campanellino vibrò. E sull'altalena lo vidi.", 0.8),
 ('leo', "Fuffi!", 0.4),
 ('narr', "Trasparente. Solo per un secondo.", 0.4),
 ('narr', "Sul marciapiede si accesero impronte dorate. E cominciarono a svanire.", 0.6),
 ('narr', "Finivano dietro la biblioteca.", 0.6),
 ('custode', "Ancora cinque tramonti.", 1.0),
 ('narr', "Nella sua lanterna azzurra brillava una piccola luce. A forma di gatto.", 0.6),
 ('narr', "Poi si voltò. Verso di me. E io scappai.", 0.6),
 ('narr', "Quella sera, sul mio cuscino, c'era un biglietto.", 0.9),
 ('leo', "Cinque lanterne. Cinque tramonti. Se ne manca una, Fuffi sparirà per sempre.", 0.5),
 ('narr', "Poi, da lontano… un miagolio.", 1.0),
 ('leo', "Fuffi? Sei tu?", 1.0),
 ('leo', "Cosa faccio?", 1.3),
 ('leo', "A: vado in biblioteca stanotte. B: aspetto l'alba e chiedo aiuto a Mia.", 'skip'),
 ('leo', "Scrivilo nei commenti!", 0.3),
],
}

if __name__ == '__main__':      # stampa il testo di ogni clip da registrare
    import sys
    ep = sys.argv[1]
    for who in dict.fromkeys(w for w, _, _ in S[ep]):
        print(f'--- {who}\n' + '\n\n'.join(t for w, t, _ in S[ep] if w == who))

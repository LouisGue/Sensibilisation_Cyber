# Présentation « Quand l'assistant IA devient complice »

Diaporama de la revue de cadrage du volet sensibilisation (environ 10 minutes), avec une vue audience et une vue présentateur synchronisées. Tout fonctionne en local, sans Internet ni installation.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Page d'accueil avec les deux liens |
| `presentateur.html` | Vue présentateur : pitch, aperçus, chronomètre, pilotage des vidéos |
| `audience.html` | Vue audience : les diapositives en plein écran |
| `slides.js` | **Tout le contenu** : textes, pitch, temps conseillés, extraits vidéo et effets |
| `engine.js`, `audience.js`, `presentateur.js`, `style.css` | Moteur et mise en page (rien à modifier) |
| `PITCH.md` | Le pitch complet, à lire ou à imprimer |

La vidéo utilisée est `../demo/demo_assistant_IA.mp4` : gardez le dossier `projet_sensibilisation` entier.

## Utilisation en double écran

1. Ouvrez `presentateur.html` dans Chrome ou Edge, sur votre écran.
2. Cliquez sur **Ouvrir la vue audience**. Si le navigateur bloque la fenêtre, ouvrez `audience.html` dans un nouvel onglet.
3. Glissez la fenêtre audience sur l'écran projeté, cliquez dedans et appuyez sur **F** pour le plein écran. En visioconférence, partagez uniquement cette fenêtre.
4. Pilotez depuis la vue présentateur. Le voyant en haut indique si la vue audience est bien connectée.

Si les deux fenêtres ne se synchronisent pas en ouvrant les fichiers directement (cas de certains navigateurs avec les adresses `file://`), lancez un petit serveur local depuis le dossier `projet_sensibilisation`, puis ouvrez `http://localhost:8000/presentation/` :

```bash
python3 -m http.server 8000
```

## Raccourcis clavier (dans les deux vues)

| Touche | Action |
|---|---|
| Flèche droite, espace, Page suivante | Diapositive suivante |
| Flèche gauche, Page précédente | Diapositive précédente |
| Début, Fin | Première ou dernière diapositive |
| F | Plein écran |
| B | Écran noir (et retour) |
| 1, 2 | Lancer l'extrait vidéo 1 ou 2 de la diapositive |
| Entrée | Mettre en pause ou reprendre l'extrait |

Sur la vue audience, un clic sur la vidéo lance ou met en pause l'extrait.

## Vue présentateur

- **Pitch** de la diapositive en cours, avec des repères « Lancer l'extrait » ; boutons A- et A+ pour la taille du texte.
- **Chronomètre** : temps écoulé, objectif total, temps passé sur la diapositive par rapport au temps conseillé, et indicateur « Avance », « Dans les temps » ou « Retard ». Il démarre au premier changement de diapositive, ou avec le bouton Démarrer.
- **Vidéo** : état de l'extrait en cours (lecture, arrêt sur image, pause, terminé), position, annotation affichée, et boutons Lancer, Pause, Rejouer.
- **Aperçu** de la diapositive affichée et de la suivante, et frise cliquable de toutes les diapositives.

## Les extraits vidéo

Chaque extrait de la démonstration est un passage court de la vidéo, avec des arrêts sur image, un zoom animé sur la zone importante, des encadrés et des annotations. Tout se règle dans `slides.js`, section `CLIPS` : début et fin en secondes, arrêts (`holds`), zooms, encadrés (`boxes`) et annotations (`notes`). Les positions sont des fractions de l'image (0 à 1).

## À compléter avant la présentation

Dans `slides.js`, en tête du fichier (objet `EQUIPE`) :

- `[Votre nom]`
- `[Nom du commanditaire chez De Rijke]`
- `[Date de la présentation]`

Et dans les textes : `[Format à valider avec le client]` (diapositive « Le dispositif ») et `[à définir avec le client]` (diapositive « Les demandes du client »). Les espaces réservés apparaissent en jaune sur les diapositives, pour ne pas en oublier. Reportez ensuite les modifications dans `PITCH.md`.

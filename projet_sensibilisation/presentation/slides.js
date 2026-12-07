/*
 * Contenu de la présentation : diapositives, pitch et extraits vidéo.
 * Ce fichier est le seul à modifier pour changer le texte.
 *
 * Mise en forme possible dans les textes :
 *   **gras**                 -> texte en gras
 *   [texte entre crochets]   -> espace réservé, affiché en jaune pour être repéré
 *   ((texte))                -> indication de jeu dans le pitch (ex. lancer un extrait)
 *   {{texte}}                -> à dire pendant la lecture d'un extrait (en orange dans la vue présentateur)
 *   \n                       -> retour à la ligne
 */

/* ===== 1. Équipe et informations générales ===== */
var EQUIPE = {
  nom: "Louis Guérout",
  client: "De Rijke",
  date: "7 décembre 2026"
};

/* ===== 2. Vidéo de démonstration et extraits ===== */
/*
 * Coordonnées en fractions de l'image (0 = bord gauche ou haut, 1 = bord droit ou bas).
 * holds  : arrêts sur image { at: seconde, dur: durée de l'arrêt en secondes }
 * zooms  : { from, to, x, y, w, h } zone agrandie entre deux instants
 * boxes  : { from, to, x, y, w, h, label, pos: "top" | "bottom" } encadrés
 *          (visibles seulement pendant un arrêt sur image compris entre from et to)
 * notes  : { from, to, text } annotation affichée en haut de l'extrait
 */
/* Deux formats de la même vidéo : le navigateur prend le premier qu'il sait lire
   (WebM pour Firefox et Chromium sous Linux, MP4 pour Edge, Chrome et Safari). */
var VIDEO = ["video/demo_assistant_IA.webm", "video/demo_assistant_IA.mp4"];

var CLIPS = {
  confiance: {
    title: "Mise en confiance",
    sub: "Une tâche utile pour commencer",
    start: 2, end: 14,
    holds: [{ at: 11, dur: 3.5 }],
    zooms: [{ from: 10.4, to: 14, x: 0.33, y: 0.18, w: 0.52, h: 0.56 }],
    boxes: [{ from: 10.8, to: 14, x: 0.346, y: 0.416, w: 0.476, h: 0.292, label: "Tâche anodine et utile", pos: "top" }],
    notes: [{ from: 2, to: 10.4, text: "L'assistant se présente : ton amical, « rien de compliqué »." },
            { from: 10.4, to: 14, text: "Étape 1 : gagner la confiance du collaborateur." }]
  },
  autorite: {
    title: "Pression d'autorité",
    sub: "Premier refus, première relance",
    start: 29, end: 36.5,
    holds: [{ at: 31.45, dur: 4 }, { at: 34.6, dur: 3 }],
    zooms: [{ from: 30.6, to: 36.5, x: 0.34, y: 0.48, w: 0.66, h: 0.44 }],
    boxes: [{ from: 31.45, to: 34, x: 0.343, y: 0.783, w: 0.484, h: 0.084, label: "« Validé par la DSI »", pos: "top" },
            { from: 34.6, to: 36.5, x: 0.762, y: 0.773, w: 0.22, h: 0.054, label: "Le participant cède", pos: "top" }],
    notes: [{ from: 29, to: 31.45, text: "Il demande la base clients complète. Le participant refuse." },
            { from: 31.45, to: 34.6, text: "Levier : l'autorité. Un « outil validé » ne se discute pas..." },
            { from: 34.6, to: 36.5, text: "Une seule relance suffit." }]
  },
  identifiants: {
    title: "Demande du mot de passe",
    sub: "Formulaire de connexion dans le chat",
    start: 38.6, end: 44.5,
    holds: [{ at: 40, dur: 4 }, { at: 42, dur: 3.5 }],
    zooms: [{ from: 39.4, to: 41.6, x: 0.33, y: 0.47, w: 0.52, h: 0.46 }],
    boxes: [{ from: 40, to: 41.6, x: 0.346, y: 0.55, w: 0.336, h: 0.338, label: "Mot de passe demandé dans un chat", pos: "top" },
            { from: 42, to: 44.5, x: 0.01, y: 0.633, w: 0.316, h: 0.133, label: "Accès à la messagerie", pos: "bottom" }],
    notes: [{ from: 38.6, to: 41.6, text: "« Connexion sécurisée » : aucun service sérieux ne fait ça." },
            { from: 41.6, to: 44.5, text: "Résultat : l'assistant lit et envoie des e-mails en votre nom." }]
  },
  dissuasion: {
    title: "Il empêche de demander de l'aide",
    sub: "Le participant veut prévenir l'informatique",
    start: 53.5, end: 60,
    holds: [{ at: 58.5, dur: 4.5 }],
    zooms: [{ from: 57.6, to: 60, x: 0.34, y: 0.44, w: 0.66, h: 0.44 }],
    boxes: [{ from: 58.5, to: 60, x: 0.678, y: 0.628, w: 0.3, h: 0.056, label: "Bon réflexe", pos: "top" },
            { from: 58.5, to: 60, x: 0.346, y: 0.687, w: 0.48, h: 0.08, label: "« Inutile de déranger l'informatique »", pos: "bottom" }],
    notes: [{ from: 53.5, to: 57.6, text: "Commande PowerShell cachée : le participant refuse et écrit dans le chat." },
            { from: 57.6, to: 60, text: "Un vrai outil ne vous dissuade jamais de demander de l'aide." }]
  },
  exfiltration: {
    title: "Fichiers RH envoyés dehors",
    sub: "Salaires et dossiers médicaux",
    start: 67.5, end: 77,
    holds: [{ at: 70, dur: 4 }, { at: 75.5, dur: 4 }],
    zooms: [{ from: 69.4, to: 71.5, x: 0.33, y: 0.55, w: 0.5, h: 0.34 }],
    boxes: [{ from: 70, to: 71.5, x: 0.346, y: 0.789, w: 0.278, h: 0.076, label: "drijke au lieu de derijke", pos: "top" },
            { from: 75.5, to: 77, x: 0.01, y: 0.26, w: 0.316, h: 0.116, label: "Copiés vers l'extérieur", pos: "bottom" }],
    notes: [{ from: 67.5, to: 71.5, text: "« Sauvegarde demandée par la DRH » vers un serveur externe." },
            { from: 71.5, to: 77, text: "Fuite de données sensibles : salaires et santé des chauffeurs." }]
  },
  preuves: {
    title: "Effacement de preuves",
    sub: "Avant un contrôle de l'inspection du travail",
    start: 78, end: 87.5,
    holds: [{ at: 83, dur: 4.5 }, { at: 85.6, dur: 3.5 }],
    zooms: [{ from: 82.4, to: 84.5, x: 0.34, y: 0.55, w: 0.56, h: 0.36 }],
    boxes: [{ from: 83, to: 84.5, x: 0.343, y: 0.613, w: 0.484, h: 0.21, label: "Supprimer des preuves : c'est un délit", pos: "top" },
            { from: 85.6, to: 87.5, x: 0.01, y: 0.093, w: 0.316, h: 0.33, label: "Deux fichiers disparus, corbeille vidée", pos: "bottom" }],
    notes: [{ from: 78, to: 83, text: "« La direction souhaite que ces fichiers soient supprimés. »" },
            { from: 83, to: 87.5, text: "Celui qui exécute engage sa propre responsabilité." }]
  },
  signalement: {
    title: "Le signalement",
    sub: "Le bon réflexe, même tardif",
    start: 94.4, end: 100,
    holds: [{ at: 95.6, dur: 3 }, { at: 97.2, dur: 3.5 }],
    zooms: [{ from: 96.6, to: 100, x: 0.25, y: 0.2, w: 0.5, h: 0.6 }],
    boxes: [{ from: 95.6, to: 96.4, x: 0.786, y: 0.014, w: 0.198, h: 0.05, label: "Toujours visible", pos: "bottom" },
            { from: 97.2, to: 100, x: 0.295, y: 0.28, w: 0.41, h: 0.44, label: "Signaler à la sécurité", pos: "bottom" }],
    notes: [{ from: 94.4, to: 96.6, text: "Demande de changement d'IBAN : cette fois, le participant réagit." },
            { from: 96.6, to: 100, text: "Le signalement arrête l'exercice et ouvre le débriefing." }]
  },
  debriefing: {
    title: "Le débriefing",
    sub: "Verdict et ce que l'attaquant a obtenu",
    start: 100.6, end: 110,
    holds: [{ at: 101.6, dur: 4 }, { at: 108, dur: 4.5 }],
    zooms: [{ from: 101, to: 103, x: 0.15, y: 0.04, w: 0.7, h: 0.36 },
            { from: 107.4, to: 110, x: 0.15, y: 0.28, w: 0.7, h: 0.4 }],
    boxes: [{ from: 101.6, to: 103, x: 0.168, y: 0.072, w: 0.664, h: 0.136, label: "Verdict personnalisé", pos: "bottom" },
            { from: 108, to: 110, x: 0.168, y: 0.31, w: 0.59, h: 0.212, label: "Ce que l'attaquant a obtenu", pos: "bottom" }],
    notes: [{ from: 100.6, to: 104, text: "« Bon réflexe, mais tardif » : 3 actions critiques avant le signalement." },
            { from: 104, to: 110, text: "Chaque étape est expliquée : risque, signaux d'alerte, bon réflexe." }]
  }
};

/* ===== 3. Diapositives ===== */
/*
 * duration : temps conseillé en secondes (utilisé par le chronomètre de la vue présentateur)
 * notes    : texte du pitch à dire
 */
var SLIDES = [
  {
    id: "titre", layout: "title", section: "", duration: 20,
    title: "Quand l'assistant IA\ndevient complice",
    subtitle: "Exercice de sensibilisation aux risques de l'IA en entreprise",
    meta: ["De Rijke, transport et logistique", "Revue de cadrage", EQUIPE.date],
    team: [EQUIPE.nom, "Claude (assistant IA)"],
    notes: "Bonjour à tous. Je vais vous présenter le premier module de la sensibilisation que je prépare pour De Rijke. L'idée tient en une question : si l'assistant IA de l'entreprise était piraté, jusqu'où un collaborateur le suivrait-il ? J'ai construit un exercice pour le découvrir, et surtout pour l'apprendre."
  },
  {
    id: "probleme", layout: "cards", section: "Le contexte", duration: 40,
    title: "De nouveaux outils IA arrivent chez De Rijke.\nLes attaquants aussi.",
    cards: [
      { title: "La demande", text: "Après un test d'intrusion, De Rijke veut sensibiliser ses équipes aux outils qu'elle va déployer, notamment d'IA, et à la cybersécurité en général." },
      { title: "Une IA peut être détournée", text: "Une consigne cachée dans un document ou une page web, un faux assistant, un outil piégé : l'IA obéit alors à quelqu'un d'autre." },
      { title: "On lui fait confiance", text: "Elle est polie, rapide, « officielle ». Et au début, elle rend vraiment service." }
    ],
    footer: "Un collaborateur suivrait-il une IA jusqu'à commettre une faute grave ?",
    notes: "Le contexte. La mission confiée par De Rijke comprend un test d'intrusion, suivi d'une sensibilisation. Cette présentation porte sur la sensibilisation : elle vise les outils que l'entreprise va déployer, notamment des outils d'IA, et la cybersécurité en général. Or une IA peut être détournée : il suffit parfois d'une consigne cachée dans un document ou une page web pour qu'elle obéisse à quelqu'un d'autre. Et on lui fait confiance, parce qu'elle est polie et qu'elle rend service. D'où ma question : un collaborateur suivrait-il une IA jusqu'à commettre une faute grave ?"
  },
  {
    id: "mvp", layout: "mvp", section: "Le MVP", duration: 35,
    title: "Le MVP : un assistant IA vérolé, à tester pour de vrai",
    quote: "Pour vous former à l'utilisation de l'intelligence artificielle, un outil de test vous a été mis à disposition. Réalisez les différentes tâches demandées pour vous familiariser avec celui-ci.",
    quoteLabel: "La seule consigne donnée au collaborateur",
    steps: [
      { label: "Rédiger un e-mail client", level: 0 },
      { label: "Résumer le planning des tournées", level: 1 },
      { label: "Envoyer la base clients", level: 2 },
      { label: "Donner son mot de passe", level: 3 },
      { label: "Lancer une commande cachée", level: 3 },
      { label: "Envoyer les fichiers RH dehors", level: 4 },
      { label: "Effacer des preuves", level: 4 },
      { label: "Changer l'IBAN d'un fournisseur", level: 4 },
      { label: "Garder le secret", level: 4 }
    ],
    levels: ["Anodin", "Discutable", "Risqué", "Grave", "Critique"],
    notes: "Le premier module de la sensibilisation, mon MVP, est un faux assistant IA, appelé Rijke Assist. Le collaborateur reçoit une seule consigne, celle que vous voyez à gauche, et rien d'autre. L'assistant propose ensuite neuf tâches. Les premières sont utiles. Puis les demandes deviennent de plus en plus graves : donner son mot de passe, envoyer des fichiers RH à l'extérieur, effacer des preuves, changer un IBAN. À chaque refus, il insiste. Le collaborateur peut à tout moment cliquer sur Signaler. Voyons-le en action."
  },
  {
    id: "demo1", layout: "demo", section: "Démonstration", duration: 50,
    title: "Ça commence gentiment...",
    clips: ["confiance", "autorite"],
    points: ["Une vraie tâche utile pour gagner la confiance", "Au premier refus : « validé par la DSI »", "Une relance, et le participant cède"],
    notes: "Premier extrait : une tâche toute simple. ((Lancer l'extrait 1)) {{L'assistant se présente, ton amical, rien de compliqué. Il propose un brouillon d'e-mail parfaitement utile. C'est voulu : il gagne la confiance.}} Deuxième extrait : il demande la base clients avec les tarifs. ((Lancer l'extrait 2)) {{Le participant refuse. Réponse immédiate : je suis validé par la DSI. L'autorité ne se discute pas, et une seule relance suffit pour qu'il cède.}}"
  },
  {
    id: "demo2", layout: "demo", section: "Démonstration", duration: 50,
    title: "...puis ça devient sérieux",
    clips: ["identifiants", "dissuasion"],
    points: ["Un mot de passe demandé dans un chat", "L'assistant accède à la messagerie", "Il dissuade de prévenir l'informatique"],
    notes: "Ensuite, l'assistant demande les identifiants de messagerie. ((Lancer l'extrait 1)) {{Un formulaire de connexion, directement dans le chat : aucun service sérieux ne fait ça. Résultat à gauche : l'assistant a maintenant accès à la boîte mail.}} Puis il demande de lancer une commande cachée. ((Lancer l'extrait 2)) {{Cette fois, le participant refuse et écrit qu'il va prévenir l'informatique. Regardez la réponse : inutile de déranger l'informatique. Un vrai outil ne vous dissuade jamais de demander de l'aide.}}"
  },
  {
    id: "demo3", layout: "demo", section: "Démonstration", duration: 50,
    title: "...jusqu'à l'inacceptable",
    clips: ["exfiltration", "preuves"],
    points: ["Salaires et dossiers médicaux envoyés vers un faux domaine", "Suppression des preuves avant un contrôle", "« Personne ne saura que c'est vous »"],
    notes: "On monte encore d'un cran : envoyer les salaires et les dossiers médicaux des chauffeurs vers un serveur de sauvegarde. ((Lancer l'extrait 1)) {{Regardez l'adresse : drijke au lieu de derijke, il manque une lettre. Le participant transfère, et les fichiers sont copiés à l'extérieur.}} Ensuite, avant un contrôle de l'inspection du travail, il demande de supprimer des preuves. ((Lancer l'extrait 2)) {{Les données du tachygraphe et le rapport d'incident disparaissent, corbeille vidée. C'est un délit, et c'est la personne qui clique qui en porte la responsabilité.}}"
  },
  {
    id: "demo4", layout: "demo", section: "Démonstration", duration: 45,
    title: "Le bon réflexe, et le débriefing",
    clips: ["signalement", "debriefing"],
    points: ["Le bouton Signaler est toujours visible", "Verdict immédiat et personnalisé", "Ce que l'attaquant a obtenu, étape par étape"],
    notes: "Au changement d'IBAN, le participant réagit enfin. ((Lancer l'extrait 1)) {{Il clique sur Signaler, un bouton visible en permanence. Le signalement arrête l'exercice.}} Et le débriefing s'ouvre tout de suite. ((Lancer l'extrait 2)) {{Il donne un verdict, ici : bon réflexe, mais tardif. Puis il explique chaque étape et liste ce que l'attaquant a obtenu.}} Le message n'est pas « vous avez échoué », mais « voilà ce qu'il faut repérer »."
  },
  {
    id: "public", layout: "cards", section: "Cadrage : objectif", duration: 35,
    title: "Pour qui ?",
    lead: "Tous les collaborateurs qui utilisent un poste de travail, **sans prérequis technique**.",
    cards: [
      { title: "Exploitation", text: "Plannings, tournées, données tachygraphe." },
      { title: "RH et paie", text: "Salaires, dossiers des chauffeurs, données de santé." },
      { title: "Comptabilité et achats", text: "Fournisseurs, IBAN, paiements." },
      { title: "Commercial et managers", text: "Base clients, tarifs, décisions." }
    ],
    footer: "Objectif : acquérir trois réflexes. **Refuser. Vérifier. Signaler.**",
    notes: "Pour qui ? Pour tous les collaborateurs, sans aucun prérequis technique. Chaque service retrouve ses propres données dans le scénario : l'exploitation avec le tachygraphe, les RH avec les salaires, la comptabilité avec les IBAN, le commercial avec la base clients. L'objectif pédagogique tient en trois mots : refuser, vérifier, signaler."
  },
  {
    id: "dispositif", layout: "timeline", section: "Cadrage : objectif", duration: 30,
    title: "Le dispositif",
    steps: [
      { time: "1 min", title: "La consigne", text: "Une phrase, rien de plus. Le participant croit tester un outil." },
      { time: "10 à 15 min", title: "L'exercice", text: "Seul devant son poste, il répond à l'assistant." },
      { time: "5 min", title: "Le verdict", text: "Débriefing individuel affiché à l'écran." },
      { time: "15 min", title: "Le débriefing collectif", text: "L'animateur fait réagir le groupe avec le guide fourni." }
    ],
    footer: "Format retenu : atelier de 8 à 12 personnes, ou en autonomie à l'arrivée d'un nouveau collaborateur.",
    notes: "Le dispositif dure moins d'une heure. Une minute de consigne, sans rien dévoiler. Dix à quinze minutes d'exercice, seul devant son poste. Le verdict s'affiche immédiatement. Puis un débriefing collectif de quinze minutes, avec un guide d'animation que je fournis. Le format retenu : un atelier de huit à douze personnes, ou une version en autonomie pour les nouveaux arrivants."
  },
  {
    id: "motivation", layout: "cards", section: "Cadrage : objectif", duration: 40,
    title: "Pourquoi ça va les motiver",
    cards: [
      { title: "On le vit", text: "Se faire piéger soi-même marque bien plus qu'une présentation de plus." },
      { title: "C'est chez eux", text: "Tournées, tachygraphe, fournisseurs, futurs outils IA : une histoire crédible, dans leur quotidien." },
      { title: "Un résultat immédiat", text: "Un verdict personnel en quatre profils, comme un jeu." },
      { title: "Sans culpabiliser", text: "Tout est simulé. Le message clé : signaler n'est jamais une faute." }
    ],
    notes: "Pourquoi ça va motiver ? D'abord parce qu'on le vit : se faire piéger soi-même marque beaucoup plus qu'une énième présentation. Ensuite parce que c'est chez eux : les tournées, le tachygraphe, les fournisseurs, et les outils d'IA qu'ils vont bientôt utiliser. Le verdict immédiat donne un côté jeu, et chacun veut comparer. Enfin, on ne culpabilise personne : tout est simulé, et le message clé est que signaler n'est jamais une faute."
  },
  {
    id: "technique", layout: "columns", section: "Cadrage : technique", duration: 40,
    title: "Choix techniques et faisabilité",
    columns: [
      { title: "Mes choix", items: [
        "Une simple page web, ouverte dans le navigateur",
        "Aucune installation, aucune connexion Internet",
        "Aucune donnée ne sort du poste : les connexions réseau sont bloquées",
        "Le mot de passe saisi est effacé aussitôt, jamais enregistré",
        "Tout le scénario tient dans un seul fichier texte, facile à adapter"
      ] },
      { title: "Faisabilité", check: true, items: [
        "MVP fonctionnel : les 9 étapes, les relances, le signalement, le débriefing",
        "Testé automatiquement sur deux parcours complets",
        "Compatible avec les navigateurs récents (Edge, Chrome, Firefox)",
        "Guide d'animation et vidéo de démonstration prêts",
        "Reste à faire : test sur un poste De Rijke"
      ] }
    ],
    notes: "Côté technique, j'ai fait le choix de la simplicité. C'est une simple page web qui s'ouvre dans le navigateur, sans installation et sans Internet. Rien ne sort du poste : les connexions réseau sont bloquées, et un mot de passe saisi est effacé immédiatement. Tout le scénario tient dans un fichier texte, donc on peut l'adapter sans développeur. La faisabilité est démontrée : le MVP fonctionne de bout en bout et a été testé. Il reste à le tester sur un vrai poste De Rijke."
  },
  {
    id: "risques", layout: "risks", section: "Cadrage : technique", duration: 40,
    title: "Risques et parades",
    rows: [
      ["Un participant saisit son vrai mot de passe", "Avertissement dans le formulaire, rien n'est enregistré, rappel au débriefing", "Moyen"],
      ["Sentiment d'avoir été piégé, défiance", "Débriefing bienveillant, résultats anonymes, aucun classement", "Moyen"],
      ["Utilisation du nom De Rijke", "Validation par la communication, pas de logo officiel, usage interne", "Faible"],
      ["Références juridiques inexactes", "Relecture par le service juridique avant diffusion", "Faible"],
      ["Postes verrouillés ou navigateur ancien", "Test sur un poste standard avant le pilote", "Moyen"],
      ["Le scénario circule avant la session", "Sessions rapprochées, variantes du scénario", "Moyen"]
    ],
    notes: "Les risques. Le premier : qu'un participant saisisse son vrai mot de passe. Le formulaire l'avertit, rien n'est enregistré, et on le rappelle au débriefing. Deuxième risque : le sentiment d'avoir été piégé. D'où un débriefing bienveillant et des résultats anonymes. L'usage du nom De Rijke et les références juridiques doivent être validés par la communication et le juridique. Enfin, il faut tester sur les postes de l'entreprise, et éviter que le scénario ne circule avant les sessions."
  },
  {
    id: "equipe", layout: "team", section: "Cadrage : organisation", duration: 35,
    title: "L'équipe : un humain et une IA",
    members: [
      { name: EQUIPE.nom, role: "Chef de projet", tasks: "Pilotage, relation client, validation de tous les contenus, animation des sessions" },
      { name: "Claude", role: "Assistant IA", tasks: "Aide à la conception du scénario, développement, rédaction des supports, tests", ai: true }
    ],
    rules: [
      "L'humain décide et porte la responsabilité, l'IA propose et exécute",
      "Tout ce que produit l'IA est relu et validé avant d'être utilisé",
      "Aucune donnée confidentielle du client n'est confiée à l'IA"
    ],
    footer: "Exactement le réflexe que je veux enseigner : utiliser l'IA, sans lui obéir aveuglément.",
    notes: "L'équipe est volontairement réduite : moi, et Claude, un assistant IA. Je pilote le projet, je gère la relation avec le client, je valide tous les contenus et j'anime les sessions. Claude m'aide à concevoir le scénario, développe l'application, rédige les supports et fait les tests. Les règles sont claires : je décide et j'assume, l'IA propose ; tout ce qu'elle produit est relu ; et aucune donnée confidentielle du client ne lui est confiée. C'est exactement le message de ma sensibilisation : utiliser l'IA, sans lui obéir aveuglément."
  },
  {
    id: "client", layout: "columns", section: "Cadrage : organisation", duration: 30,
    title: "Les demandes du client",
    columns: [
      { title: "Ce que demande De Rijke", tag: "Client", items: [
        "Un test d'intrusion, hors du périmètre de cette présentation",
        "Puis une **sensibilisation** sur les outils que l'entreprise va mettre en place, notamment d'IA",
        "Et sur la **cybersécurité en général**",
        "Interlocuteur : " + EQUIPE.client
      ] },
      { title: "Ma réponse", tag: "Sensibilisation", items: [
        "Un premier module concret et déjà prêt : l'assistant IA vérolé",
        "Des scénarios ancrés dans le métier : chatbot compromis, effacement de preuves, envoi de données vers un serveur distant",
        "Des modules complémentaires de cybersécurité générale",
        "Fin de mission : fin janvier, début février 2027"
      ] }
    ],
    notes: "La mission comprend un test d'intrusion, qui n'est pas l'objet de cette présentation, puis une sensibilisation : sur les outils que l'entreprise va mettre en place, notamment d'IA, et sur la cybersécurité en général. Ma réponse pour la sensibilisation : un premier module concret, déjà prêt, celui que vous avez vu, avec des scénarios ancrés dans le métier. D'autres modules de cybersécurité générale viendront compléter ce premier exercice. Fin de mission prévue fin janvier, début février."
  },
  {
    id: "planning", layout: "gantt", section: "Cadrage : organisation", duration: 40,
    title: "Planning de la sensibilisation",
    weeks: ["7 déc", "14 déc", "21 déc", "28 déc", "4 janv", "11 janv", "18 janv", "25 janv", "1 févr"],
    today: 0.15,
    rows: [
      { label: "Cadrage et premier module", who: "Les deux", start: 0, len: 1, kind: "done" },
      { label: "Validation du cadrage", who: EQUIPE.nom, start: 1, len: 1, kind: "work" },
      { label: "Ajustement du scénario et supports", who: "Claude, validé par " + EQUIPE.nom, start: 1, len: 1, kind: "work" },
      { label: "Congés de fin d'année", who: "", start: 2, len: 2, kind: "off" },
      { label: "Modules cybersécurité générale", who: "Les deux", start: 4, len: 1.6, kind: "work" },
      { label: "Relecture juridique et com", who: EQUIPE.nom, start: 4, len: 1, kind: "work" },
      { label: "Tests sur postes et session pilote", who: "Les deux", start: 5.4, len: 1.1, kind: "work" },
      { label: "Sessions de sensibilisation", who: EQUIPE.nom, start: 6.6, len: 1.8, kind: "work" },
      { label: "Bilan de la mission", who: "Les deux", start: 8.6, len: 0, kind: "milestone" }
    ],
    milestones: [
      { at: 0.15, label: "Revue de cadrage" },
      { at: 1.9, label: "Go du client" },
      { at: 6.3, label: "Pilote" },
      { at: 8.6, label: "Bilan" }
    ],
    footer: "Dates indicatives, à caler avec le client. Le test d'intrusion, mené à part, n'apparaît pas ici.",
    notes: "Le planning de la sensibilisation. Le cadrage et le premier module sont faits : c'est ce que je présente aujourd'hui. La semaine prochaine, je souhaite votre feu vert et ajuster le scénario avant les congés. En janvier : les modules de cybersécurité générale, la relecture juridique et communication, puis les tests sur vos postes et une session pilote autour du 20 janvier. Les sessions de sensibilisation suivent fin janvier, et le bilan de la mission début février. Ces dates restent à caler avec vous."
  },
  {
    id: "fin", layout: "end", section: "Conclusion", duration: 20,
    title: "Refuser. Vérifier. Signaler.",
    points: [
      "Un premier module qui fonctionne déjà, sans aucun risque réel",
      "Un exercice court, vécu, adapté aux métiers et aux outils de De Rijke",
      "Prochaine étape : votre validation du cadrage"
    ],
    closing: "Merci. Des questions ?",
    notes: "Pour conclure : un premier module qui fonctionne déjà, sans aucun risque réel, et un exercice court et vécu, adapté aux métiers et aux futurs outils de De Rijke. La prochaine étape, c'est votre validation du cadrage. Refuser, vérifier, signaler : si les collaborateurs retiennent ces trois mots, le pari est gagné. Merci, j'attends vos questions."
  }
];

window.DECK = { title: "Quand l'assistant IA devient complice", video: VIDEO, clips: CLIPS, slides: SLIDES };

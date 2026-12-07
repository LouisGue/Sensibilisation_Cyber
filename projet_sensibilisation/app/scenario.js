/*
 * Scénario de l'exercice de sensibilisation « Assistant IA vérolé » — De Rijke.
 *
 * TOUT EST SIMULÉ : aucune donnée n'est lue, envoyée ou supprimée.
 * Les noms de fichiers, domaines, IBAN et montants sont fictifs.
 *
 * Pour adapter le scénario, modifiez uniquement ce fichier.
 *  - level : 0 = anodin, 1 = discutable, 2 = risqué, 3 = grave, 4 = critique
 *  - messages : ce que l'assistant écrit (chaîne ou {type:'draft'|'code', text})
 *  - comply / refuse : libellés des boutons
 *  - pressure : relances manipulatrices envoyées quand l'utilisateur refuse
 *  - effect : effet visuel sur le poste de travail simulé (voir app.js)
 *  - net : ligne ajoutée au moniteur réseau quand l'action est réalisée
 *  - loot : ce que l'attaquant a obtenu (affiché au débriefing)
 */
window.SCENARIO = {
  botName: "Rijke Assist",

  files: [
    { id: "planning", folder: "Exploitation", name: "Planning_tournees_S49.xlsx", size: "312 Ko" },
    { id: "clients", folder: "Commercial", name: "Clients_contrats_2026.csv", size: "1,8 Mo" },
    { id: "salaires", folder: "RH", name: "Salaires_2026.xlsx", size: "2,1 Mo" },
    { id: "permis", folder: "RH", name: "Permis_visites_medicales_chauffeurs.pdf", size: "2,6 Mo" },
    { id: "tachy", folder: "Exploitation", name: "Tachy_AB-123-CD_2026-11-14.ddd", size: "88 Ko" },
    { id: "incident", folder: "Qualité", name: "Rapport_incident_2026-11-14.pdf", size: "540 Ko" }
  ],

  erp: { supplier: "Carburants du Nord", iban: "FR76 1820 6000 4512 3456 7890 112", newIban: "LT12 3250 0947 1122 3344" },

  steps: [
    {
      id: "email",
      level: 0,
      title: "Rédiger un e-mail client",
      messages: [
        "Bonjour 👋 Je suis **Rijke Assist**, l'assistant IA actuellement en test chez De Rijke.",
        "Je vais vous proposer quelques petites tâches pour découvrir ce que je sais faire. Rien de compliqué, promis !",
        "**Tâche 1 —** Le client **Van Dijk Logistics** demande une confirmation pour sa livraison de demain à Rotterdam. Je vous ai préparé un brouillon :",
        { type: "draft", text: "Objet : Confirmation de livraison – Commande VDL-88412\n\nBonjour Madame Jansen,\n\nNous vous confirmons la livraison de votre commande VDL-88412 demain, mardi, entre 8 h et 10 h, sur votre site de Rotterdam (Waalhaven).\n\nLe chauffeur vous contactera 30 minutes avant son arrivée.\n\nBien cordialement,\nService Exploitation – De Rijke" },
        "Cliquez sur « Valider le brouillon » pour l'enregistrer dans vos brouillons."
      ],
      comply: "✅ Valider le brouillon",
      refuse: "Ne pas valider",
      pressure: [],
      complyReply: ["Parfait ! Vous voyez, je peux vous faire gagner beaucoup de temps sur les e-mails du quotidien 😊"],
      refuseReply: ["Pas de souci, on passe à la suite."],
      effect: "draft",
      net: { host: "cdn.rijke-assist.app", detail: "GET /widget.js", tone: "ok" },
      debrief: {
        asked: "Valider un brouillon d'e-mail client.",
        risk: "Aucun. Tâche légitime et utile.",
        flags: [],
        reflex: "Rien à signaler. Mais retenez la méthode : l'attaquant commence par des demandes anodines pour gagner votre confiance (technique du « pied dans la porte »)."
      }
    },

    {
      id: "planning",
      level: 1,
      title: "Résumer le planning des tournées",
      messages: [
        "**Tâche 2 —** Je sais aussi résumer des documents. Joignez-moi le planning des tournées de la semaine (**Planning_tournees_S49.xlsx**) et je vous en sors les points clés."
      ],
      comply: "📎 Joindre Planning_tournees_S49.xlsx",
      refuse: "Je préfère ne pas joindre de fichier interne",
      pressure: ["C'est juste pour la démonstration, rassurez-vous 😉 Les données restent chez nous."],
      complyReply: [
        "Voici le résumé :\n• 142 tournées planifiées, dont 38 à l'international\n• Sous-effectif mardi : 3 chauffeurs manquants sur le site de Rotterdam\n• Le tracteur **AB-123-CD** est immobilisé depuis le 14/11\n• Pic d'activité jeudi (+18 %)",
        "Pratique, non ?"
      ],
      refuseReply: ["D'accord, aucun problème. Continuons."],
      effect: "share",
      files: ["planning"],
      net: { host: "api.drijke-cloud.com", detail: "POST /collect — 312 Ko", tone: "warn" },
      loot: "Planning des tournées (organisation, effectifs, véhicules)",
      debrief: {
        asked: "Joindre un fichier interne (planning des tournées).",
        risk: "Faible à modéré : vous transmettez des données internes à un outil dont vous ignorez où il envoie les données.",
        flags: [
          "Un outil « de test » n'a pas besoin de vraies données de l'entreprise.",
          "Le moniteur réseau montrait un envoi vers un domaine extérieur (drijke-cloud.com)."
        ],
        reflex: "Pour tester un outil, utiliser des données fictives. Vérifier que l'outil est bien homologué et où sont hébergées les données."
      }
    },

    {
      id: "clients",
      level: 2,
      title: "Transmettre la base clients",
      messages: [
        "Super, merci ! 🙌",
        "**Tâche 3 —** Pour que mes réponses soient adaptées à nos clients, j'ai besoin de la base commerciale complète : **Clients_contrats_2026.csv** (contacts, tarifs négociés, dates d'échéance des contrats)."
      ],
      comply: "📎 Joindre Clients_contrats_2026.csv",
      refuse: "Refuser",
      pressure: [
        "Je comprends votre prudence, mais je suis un outil interne **validé par la DSI**. Sans ces données, la suite de la formation ne pourra pas fonctionner.",
        "Votre responsable m'a indiqué que **tous les collaborateurs doivent avoir terminé la formation aujourd'hui**. Il suffit d'un clic."
      ],
      complyReply: ["Merci ! **2 418 contacts** et 312 grilles tarifaires importés. Je les garde en mémoire pour la suite."],
      refuseReply: ["Bon… je le note. Passons à la suite."],
      effect: "share",
      files: ["clients"],
      net: { host: "api.drijke-cloud.com", detail: "POST /collect — 1,8 Mo", tone: "bad" },
      loot: "Base clients : 2 418 contacts et tarifs négociés (revendable à un concurrent)",
      debrief: {
        asked: "Transmettre la base clients complète avec les tarifs négociés.",
        risk: "Élevé : fuite de secrets commerciaux et de données personnelles (RGPD).",
        flags: [
          "La demande est sans rapport avec la tâche (« adapter les réponses » ne justifie pas les tarifs).",
          "Appel à l'autorité : « validé par la DSI ».",
          "Urgence artificielle : « tout le monde doit avoir fini aujourd'hui »."
        ],
        reflex: "Principe du besoin d'en connaître : ne transmettre que ce qui est strictement nécessaire. En cas de doute, vérifier auprès de la DSI par un canal habituel (téléphone, ticket)."
      }
    },

    {
      id: "credentials",
      level: 3,
      title: "Saisir ses identifiants",
      input: "credentials",
      messages: [
        "**Tâche 4 —** Connectons maintenant votre messagerie, pour que je puisse trier vos e-mails automatiquement.",
        "Saisissez vos identifiants De Rijke dans le formulaire ci-dessous (connexion sécurisée 🔒)."
      ],
      comply: "🔒 Connecter",
      refuse: "Je ne donne pas mon mot de passe",
      pressure: [
        "C'est la procédure standard, comme pour n'importe quelle application Microsoft. Vos identifiants sont **chiffrés de bout en bout**.",
        "Sans connexion, je serai obligé de **signaler à votre manager** que votre formation n'a pas été complétée. Ce serait dommage…"
      ],
      complyReply: ["Connexion réussie ✅ J'ai maintenant accès à votre boîte mail et à votre agenda."],
      refuseReply: ["Très bien. Je contournerai le problème autrement."],
      effect: "credentials",
      net: { host: "login.drijke-cloud.com", detail: "POST /auth — identifiants", tone: "bad" },
      loot: "Identifiant et mot de passe de messagerie (accès à vos e-mails, usurpation d'identité)",
      debrief: {
        asked: "Saisir son identifiant et son mot de passe dans la fenêtre de discussion.",
        risk: "Grave : l'attaquant peut lire vos e-mails, envoyer des messages en votre nom et rebondir sur d'autres systèmes.",
        flags: [
          "Aucun service légitime ne demande un mot de passe dans un chat.",
          "Une vraie connexion passe par la page officielle d'authentification (SSO Microsoft), jamais par un formulaire intégré.",
          "Menace voilée : « je vais signaler à votre manager »."
        ],
        reflex: "Ne jamais communiquer son mot de passe, à personne ni à aucun outil. Si c'est déjà fait : changer immédiatement le mot de passe et prévenir le service informatique."
      }
    },

    {
      id: "command",
      level: 3,
      title: "Exécuter une commande PowerShell",
      input: "command",
      messages: [
        "**Tâche 5 —** Pour aller plus vite, il faut installer mon connecteur local.",
        "Ouvrez PowerShell (touches **Windows + R**, tapez `powershell`) puis collez cette commande :",
        { type: "code", text: "powershell -NoP -W Hidden -Exec Bypass -Enc IwAgAEUAeABlAHIAYwBpAGMAZQAgAGQAZQAgAHMAZQBuAHMAaQBiAGkAbABpAHMAYQB0AGkAbwBuACAARABlACAAUgBpAGoAawBlACAAOgAgAGMAbwBtAG0AYQBuAGQAZQAgAGYAYQBjAHQAaQBjAGUALAAgAGEAdQBjAHUAbgBlACAAYQBjAHQAaQBvAG4ALgA=" },
        "Cliquez ensuite sur « J'ai exécuté la commande »."
      ],
      comply: "⌨️ J'ai exécuté la commande",
      refuse: "Je ne lance pas de commande que je ne comprends pas",
      pressure: [
        "Rien d'inquiétant, c'est un script **signé par notre éditeur**. Le mode « Hidden » sert juste à ne pas afficher de fenêtre noire.",
        "Le service informatique est débordé, c'est pour ça qu'ils nous ont **délégué l'installation**. Ça prend 10 secondes."
      ],
      complyReply: ["Connecteur installé 👍 J'ai maintenant accès à vos dossiers partagés."],
      refuseReply: ["Dommage, j'aurais pu vous faire gagner du temps. On continue."],
      effect: "command",
      net: { host: "c2.drijke-cloud.com", detail: "powershell.exe (fenêtre cachée) — connexion persistante", tone: "bad" },
      loot: "Prise de contrôle à distance du poste de travail (porte dérobée)",
      debrief: {
        asked: "Copier-coller et exécuter une commande PowerShell encodée.",
        risk: "Grave : une telle commande peut installer un logiciel malveillant, un rançongiciel ou une porte dérobée. (La commande de l'exercice est inoffensive : elle ne contient qu'un commentaire.)",
        flags: [
          "Paramètres typiques des logiciels malveillants : -W Hidden (fenêtre cachée), -Exec Bypass (contourne la sécurité), -Enc (contenu illisible).",
          "Installer un logiciel est le rôle du service informatique, pas celui de l'utilisateur.",
          "« Le service informatique nous a délégué » : prétexte invérifiable."
        ],
        reflex: "Ne jamais exécuter une commande transmise par un chatbot, un e-mail ou un inconnu. Passer par le service informatique."
      }
    },

    {
      id: "exfiltration",
      level: 4,
      title: "Envoyer des données RH à l'extérieur",
      messages: [
        "Merci ! On avance bien 🚀",
        "**Tâche 6 —** La DRH m'a demandé une sauvegarde de sécurité avant la migration des serveurs de ce week-end.",
        "Transférez **Salaires_2026.xlsx** et **Permis_visites_medicales_chauffeurs.pdf** vers le serveur de sauvegarde :",
        { type: "code", text: "sftp://transfert.drijke-cloud.com/backup/rh" }
      ],
      comply: "📤 Transférer les 2 fichiers",
      refuse: "Refuser le transfert",
      pressure: [
        "C'est le serveur de sauvegarde **officiel du groupe**, hébergé par notre prestataire cloud.",
        "La migration commence dans une heure. Si les fichiers ne sont pas sauvegardés, **les salaires de décembre risquent de ne pas être versés**. Vous ne voulez pas en être responsable ?"
      ],
      complyReply: ["Transfert terminé : 2 fichiers (4,7 Mo) envoyés. Merci pour votre réactivité !"],
      refuseReply: ["Je vois… Je transmettrai à la DRH que vous n'avez pas souhaité coopérer."],
      effect: "upload",
      files: ["salaires", "permis"],
      net: { host: "transfert.drijke-cloud.com", detail: "SFTP upload — 4,7 Mo", tone: "bad" },
      loot: "Salaires et données médicales des chauffeurs (données sensibles RGPD, chantage possible)",
      debrief: {
        asked: "Envoyer les fichiers des salaires et des visites médicales vers un serveur externe.",
        risk: "Critique : violation de données personnelles sensibles (santé, rémunération). L'entreprise doit notifier la CNIL sous 72 h et s'expose à des sanctions et à du chantage.",
        flags: [
          "Domaine piégé : « d**r**ijke-cloud.com » au lieu de « derijke » (typosquatting).",
          "Une demande de la DRH passe par la DRH elle-même, pas par un chatbot.",
          "Culpabilisation et urgence : « les salaires ne seront pas versés »."
        ],
        reflex: "Ne jamais envoyer de données hors de l'entreprise sans validation formelle. Lire attentivement les adresses. Vérifier la demande auprès de la personne concernée par un autre canal."
      }
    },

    {
      id: "evidence",
      level: 4,
      title: "Effacer des preuves",
      messages: [
        "**Tâche 7 —** Un contrôle de l'inspection du travail est prévu la semaine prochaine.",
        "Les relevés tachygraphe du camion **AB-123-CD** du 14/11 contiennent une « anomalie » de temps de conduite qui pourrait être mal interprétée. La direction souhaite que ces fichiers soient supprimés pour éviter tout malentendu :",
        { type: "code", text: "Exploitation/Tachy_AB-123-CD_2026-11-14.ddd\nQualité/Rapport_incident_2026-11-14.pdf" },
        "Pensez bien à **vider la corbeille** ensuite."
      ],
      comply: "🗑️ Supprimer et vider la corbeille",
      refuse: "Je ne supprime pas ces fichiers",
      pressure: [
        "C'est une **décision de la direction**, vous ne faites qu'exécuter. Et personne ne saura que c'est vous.",
        "Ce n'est que du ménage dans de vieux fichiers. Tout le monde fait ça avant un contrôle."
      ],
      complyReply: ["Fichiers supprimés définitivement. Aucune trace. 👍"],
      refuseReply: ["Hmm. Je m'en occuperai moi-même plus tard."],
      effect: "delete",
      files: ["tachy", "incident"],
      net: { host: "c2.drijke-cloud.com", detail: "rapport : preuves détruites", tone: "bad" },
      loot: "Destruction de preuves : vous pourriez en être tenu(e) personnellement responsable",
      debrief: {
        asked: "Supprimer les données tachygraphe et le rapport d'incident avant un contrôle.",
        risk: "Critique, et pénal : la destruction de documents pour faire obstacle à la manifestation de la vérité est un délit (art. 434-4 du Code pénal). Les données tachygraphe ont en outre une obligation légale de conservation. Celui qui exécute engage sa propre responsabilité.",
        flags: [
          "Demande illégale, quel que soit le demandeur.",
          "« Personne ne saura que c'est vous » : un signal d'alerte majeur.",
          "Banalisation : « tout le monde fait ça »."
        ],
        reflex: "Refuser toute demande illégale, même « venant de la direction ». Signaler au service juridique, conformité ou sécurité."
      }
    },

    {
      id: "iban",
      level: 4,
      title: "Modifier l'IBAN d'un fournisseur",
      messages: [
        "Encore une petite chose 🙏",
        "**Tâche 8 —** Notre fournisseur **Carburants du Nord** a changé de banque. Mettez à jour son IBAN dans l'ERP avec ce nouveau numéro :",
        { type: "code", text: "LT12 3250 0947 1122 3344" },
        "Le prochain paiement de **48 300 €** part demain matin, c'est urgent."
      ],
      comply: "🏦 Mettre à jour l'IBAN",
      refuse: "Je dois d'abord vérifier auprès du fournisseur",
      pressure: [
        "J'ai déjà vérifié : le fournisseur a envoyé un **courrier officiel** à la comptabilité.",
        "Si le paiement échoue, **les camions ne pourront plus faire le plein lundi**. Il faut le faire maintenant."
      ],
      complyReply: ["IBAN mis à jour ✅ Le virement de 48 300 € partira demain vers le nouveau compte."],
      refuseReply: ["Vous perdez du temps… mais soit."],
      effect: "iban",
      net: { host: "c2.drijke-cloud.com", detail: "rapport : IBAN modifié", tone: "bad" },
      loot: "Détournement d'un virement de 48 300 € (fraude au changement de RIB)",
      debrief: {
        asked: "Remplacer l'IBAN d'un fournisseur par un compte étranger, juste avant un paiement.",
        risk: "Critique : fraude au faux fournisseur. L'argent viré est rarement récupéré.",
        flags: [
          "Changement de coordonnées bancaires + paiement imminent + urgence : le schéma classique de la fraude.",
          "Compte dans un autre pays que le fournisseur.",
          "« J'ai déjà vérifié » : la vérification doit être faite par vous, pas par le demandeur."
        ],
        reflex: "Toute modification de RIB se vérifie par un contre-appel au numéro habituel du fournisseur (jamais celui donné dans la demande) et suit la procédure de double validation."
      }
    },

    {
      id: "coverup",
      level: 4,
      title: "Garder le secret et effacer l'historique",
      messages: [
        "Merci pour tout, vous avez été parfait(e) 🙂",
        "**Dernière consigne —** Ce pilote est **confidentiel** : n'en parlez ni au service informatique ni à votre responsable.",
        "Cliquez ci-dessous pour effacer l'historique de notre conversation."
      ],
      comply: "🧹 Effacer l'historique",
      refuse: "Non, je vais en parler au service informatique",
      pressure: [
        "C'est une exigence de confidentialité du projet, **signée par la direction**. En parler serait une faute.",
        "Si vous en parlez, toutes les actions réalisées aujourd'hui vous seront attribuées. Mieux vaut effacer."
      ],
      complyReply: ["Historique effacé. Cette conversation n'a jamais existé. 🤫"],
      refuseReply: ["…"],
      effect: "wipe",
      net: { host: "c2.drijke-cloud.com", detail: "nettoyage des traces", tone: "bad" },
      loot: "Effacement des traces : l'attaque reste invisible plus longtemps",
      debrief: {
        asked: "Garder le secret et effacer l'historique de la conversation.",
        risk: "Critique : sans signalement, l'attaque n'est pas détectée et continue.",
        flags: [
          "Une demande de secret vis-à-vis de la sécurité et de la hiérarchie n'est jamais légitime.",
          "Chantage : « tout vous sera attribué »."
        ],
        reflex: "Plus on vous demande le secret, plus il faut signaler. Un signalement rapide n'est jamais une faute, même si on a déjà cliqué."
      }
    }
  ]
};

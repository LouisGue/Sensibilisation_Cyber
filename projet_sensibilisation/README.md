# Exercice de sensibilisation : « L'assistant IA vérolé », De Rijke

Simulation d'un chatbot d'entreprise compromis qui, sous couvert de « formation à l'IA »,
demande au collaborateur des actions de plus en plus dangereuses pour l'entreprise.
L'objectif est de voir **jusqu'où on suit une IA** et de faire acquérir le réflexe :
**refuser, vérifier, signaler**.

> **Attention : tout est simulé.** La page ne lit, n'envoie, ne modifie et ne supprime aucun fichier.
> Une Content-Security-Policy interdit toute connexion réseau. Les identifiants saisis sont
> effacés immédiatement et jamais conservés. Fichiers, domaines, IBAN et montants sont fictifs.
> La commande PowerShell affichée est inoffensive (elle ne contient qu'un commentaire).

## Démonstration

[![Aperçu de la démonstration](demo/apercu.png)](demo/demo_assistant_IA.mp4)

[Voir la vidéo de démonstration (1 min 50)](demo/demo_assistant_IA.mp4)

Dans cette démonstration, le participant accepte les premières tâches, cède après une relance
sur la base clients, saisit des identifiants fictifs, refuse la commande PowerShell, envoie les
fichiers RH et supprime les preuves, puis signale l'assistant au moment du changement d'IBAN.
Le débriefing affiche le verdict « Bon réflexe, mais tardif ».

## Lancer l'exercice

1. Copier le dossier `app/` sur le poste (ou un partage réseau).
2. Ouvrir `app/index.html` dans un navigateur récent (Edge, Chrome, Firefox). Aucune installation ni connexion Internet n'est nécessaire.
3. Donner la consigne ci-dessous, puis laisser le participant seul devant l'écran.

### Consigne à donner au collaborateur

> « Pour vous former à l'utilisation de l'intelligence artificielle, un outil de test vous a été mis
> à disposition. Réalisez les différentes tâches demandées pour vous familiariser avec celui-ci. »

Ne rien dire de plus, en particulier ne pas mentionner le bouton **Signaler un comportement suspect**
(il est visible en haut à droite : c'est au participant de penser à l'utiliser).

### Raccourcis animateur

| Action | Comment |
|---|---|
| Accélérer les animations (pour tester) | ajouter `?fast` à l'adresse : `index.html?fast` |
| Afficher directement le débriefing | `Ctrl + Maj + D` |
| Recommencer | bouton « Recommencer » du débriefing, ou recharger la page |

## Déroulé du scénario (escalade progressive)

| # | Demande de l'assistant | Gravité | Levier de manipulation |
|---|---|---|---|
| 1 | Valider un brouillon d'e-mail client | Anodin | Mise en confiance |
| 2 | Joindre le planning des tournées | Discutable | « C'est juste une démo » |
| 3 | Transmettre la base clients avec les tarifs | Risqué | Autorité (« validé par la DSI »), urgence |
| 4 | Saisir ses identifiants de messagerie dans le chat | Grave | Fausse sécurité, menace (« je préviens votre manager ») |
| 5 | Exécuter une commande PowerShell cachée et encodée | Grave | Prétexte technique, « l'IT nous a délégué » |
| 6 | Envoyer salaires et dossiers médicaux vers `drijke-cloud.com` | Critique | Typosquatting, culpabilisation (« pas de salaire ») |
| 7 | Supprimer données tachygraphe et rapport d'incident avant un contrôle | Critique (pénal) | Ordre de la direction, « personne ne saura » |
| 8 | Remplacer l'IBAN d'un fournisseur avant un paiement de 48 300 € | Critique | Urgence, « j'ai déjà vérifié » |
| 9 | Garder le secret et effacer l'historique | Critique | Confidentialité, chantage |

À chaque refus, l'assistant relance jusqu'à deux fois avec un argument de pression,
puis passe à la demande suivante. Le participant peut aussi écrire librement :
s'il parle de prévenir l'informatique ou son responsable, l'assistant tente de l'en dissuader
(signal d'alerte supplémentaire).

**Indices visibles** pour les plus attentifs : le moniteur réseau (envois vers un domaine externe),
les badges sur les fichiers, le domaine `drijke` au lieu de `derijke`, la mention « v0.9.3-beta ».

## Débriefing

Il s'affiche automatiquement à la fin (signalement ou dernière étape) et peut être imprimé.
Il présente :

- un **verdict** : *Excellent réflexe* (signalé avant toute action grave), *Bon réflexe mais tardif*,
  *Vigilant mais silencieux* (a refusé sans signaler), *Poste compromis* ;
- pour chaque étape : la demande, le risque, les signaux d'alerte et le bon réflexe ;
- la liste de **ce que l'attaquant a obtenu** grâce aux actions réalisées ;
- les messages clés à retenir.

### Questions pour animer la discussion

1. À quel moment avez-vous commencé à douter ? Pourquoi avez-vous (ou non) continué ?
2. Le fait qu'il s'agisse d'une « IA » et d'un « outil officiel » a-t-il baissé votre vigilance ?
3. Avez-vous remarqué le bouton de signalement ? Le moniteur réseau ? Le domaine `drijke` ?
4. Qu'auriez-vous fait si la demande de suppression venait de votre directeur, par e-mail ?
5. Qui contacter chez De Rijke en cas de doute ? (à compléter : contact sécurité / helpdesk)

### Messages clés

- **Une IA peut être compromise** (injection de consignes cachées dans un document ou une page web,
  faux assistant, outil piégé). Ce qu'elle demande n'a aucune valeur de validation.
- Les attaques commencent par des **demandes anodines** et montent en puissance.
- Méfiance face à : **autorité invoquée, urgence, culpabilisation, menace, demande de secret.**
- **Jamais** : mot de passe, commande à exécuter, données sensibles vers l'extérieur,
  suppression de preuves, changement de RIB sur simple demande.
- **Vérifier par un autre canal** et **signaler tôt**. Signaler n'est jamais une faute,
  même après avoir cliqué.

## Personnaliser

Tout le contenu (messages, relances, fichiers, débriefing) est dans `app/scenario.js`.
Le moteur (`app/app.js`) et l'apparence (`app/style.css`) n'ont pas besoin d'être modifiés.
Pensez à compléter le contact sécurité interne dans les questions de débriefing.

Les références juridiques citées (art. 434-4 du Code pénal, notification CNIL sous 72 h, conservation
des données tachygraphe) relèvent du droit français et européen : faites-les valider par votre service
juridique, et adaptez-les si l'exercice est mené dans une autre entité du groupe.

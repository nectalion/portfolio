# Portfolio — Martin MAURY

Site statique (HTML et CSS, avec trois petits scripts : mode sombre, menu du téléphone, photos),
publié sur https://nectalion.github.io/portfolio/

## Organisation des fichiers

```
index.html                 Accueil (héros, projets, compétences, parcours, loisirs, contact)
projets.html               Liste de tous les projets
competences.html           Les 4 compétences du BUT GEII (référentiel national) et leurs preuves
404.html                   Page affichée pour une adresse qui n'existe pas ;
                           renvoie aussi les anciennes adresses vers les nouvelles

projets/                   Une page par projet
  robot-mini-sumo.html
  kart-helice.html
  thermometre-bain-bebe.html
  carte-lumiere-rafale.html

css/
  style.css                Feuille de styles unique (table des matières en tête du fichier)

js/
  theme.js                 Mode clair / mode sombre (bouton du menu)
  menu.js                  Referme le menu du téléphone après un clic
  galerie.js               Photos et vidéos en plein écran, galeries automatiques des pages projet

outils/                    Rien ici n'est nécessaire au site en ligne
  apercu-local.cmd         Double-clic : aperçu local du site, galeries comprises
  apercu-local.ps1         Petit serveur web local utilisé par apercu-local.cmd
  README.md                Cette notice

images/
  liste.json               Liste des photos et vidéos, remplie par GitHub Pages : ne pas modifier
  site/                    Photo de profil, icône d'onglet, images d'aperçu des liens
    apercu-lien.jpg        Aperçu d'un lien vers l'accueil, les projets ou les compétences
    apercu-<projet>.jpg    Aperçu d'un lien vers la page d'un projet
  projets/                 Un dossier par projet, au même nom que sa page
    robot-mini-sumo/
      couverture.jpg       Image principale (accueil, page Projets, haut de la page)
      01-....mp4           Vidéo de la galerie (et 01-....jpg, son image de présentation)
      02-....jpg           Photos de la galerie
  preuves/                 Images cliquables de la page Compétences
  loisirs/                 Photos de la section « En dehors des cours »

documents/
  cv-martin-maury.pdf      CV téléchargeable (garder ce nom : tous les boutons CV l'utilisent)
```

## Ajouter des photos ou une vidéo à un projet

Il suffit de déposer les fichiers dans le dossier du projet, par exemple
`images/projets/robot-mini-sumo/`. Elles apparaissent toutes seules dans la section
« Galerie photos » de la page, et s'ouvrent en grand au clic (flèches, clavier,
glissement du doigt sur téléphone). Aucune page HTML à modifier.

- **Ordre** : les photos sont triées par nom. Commencer le nom par un numéro
  pour choisir l'ordre : `01-...`, `02-...`, `03-...`
- **Légende** : le nom du fichier devient la légende, sans le numéro ni les tirets.
  `02-la-carte-soudée.jpg` → « La carte soudée ». Les accents sont permis ici.
- **Couverture** : `couverture.jpg` est l'image principale du projet. Elle n'est
  pas répétée dans la galerie. Pour la changer, remplacer ce fichier (même nom).
- **Formats** : `.jpg`, `.png`, `.webp`, `.gif`, `.avif` ; `.mp4` ou `.webm` pour une vidéo.
- **Vidéo** : elle s'affiche avec un bouton de lecture et n'est téléchargée qu'au clic. Viser
  moins de 30 secondes et de 10 Mo. Une image du même nom lui sert d'image de présentation
  (`01-tour.mp4` et `01-tour.jpg`) ; sans elle, on voit le début de la vidéo.
- **Poids** : réduire les photos de téléphone avant de les déposer
  (environ 1400 px de large, moins de 300 Ko) pour que la page reste rapide.
- **Vie privée** : retirer les données GPS des photos et vidéos prises au téléphone, et le son
  d'une vidéo si on y entend quelqu'un.

**En ligne**, la liste des photos vient de `images/liste.json`, que GitHub Pages remplit
à chaque publication : une photo ajoutée au dépôt apparaît dès que le site est republié
(une minute environ). Si ce fichier manque, le script demande la liste à GitHub.

**En local**, double-cliquer sur `apercu-local.cmd` (dossier `outils`) : il lance un petit
serveur sur le PC et ouvre le site dans le navigateur, galeries comprises. Une photo
ajoutée apparaît en rechargeant la page (F5). Fermer la fenêtre noire pour arrêter.
Une page ouverte directement par double-clic ne peut pas lire le contenu d'un dossier :
la galerie affiche alors un message qui renvoie vers `apercu-local.cmd`.

## Ajouter une photo sur l'accueil (« En dehors des cours »)

Cette section n'est pas automatique : déposer la photo dans `images/loisirs/`, puis copier
un lien `<a class="mosaique__lien">` de `index.html` et y changer le nom du fichier (deux fois)
et le texte `alt`. La légende en plein écran est `data-legende` ou, à défaut, le texte `alt`.

## Ajouter une preuve à la page Compétences

La page suit le référentiel national du BUT GEII, parcours ESE : quatre compétences, et une
ligne par apprentissage critique (AC). Dans `competences.html`, chercher le code de l'AC
(par exemple `AC23.02`). Dans sa ligne :

- **Lien vers un projet** : copier un lien `<a class="preuve-lien">`. La fin de l'adresse
  (`#mon-role`, `#fonctionnement`, `#essais`, `#bilan`, et `#programme` pour le robot) mène à la
  bonne partie de la page projet.
- **Image** : la déposer dans `images/preuves/`, puis copier un lien `<a class="preuve-image">`
  et y changer le nom du fichier (deux fois), sa taille (`width` et `height`), sa description
  (`alt`, affichée sous l'image en plein écran) et sa légende courte. Deux images par ligne au
  maximum. S'il n'y en a aucune dans la ligne, les mettre dans un bloc `<div class="acquis__images">`.
- **Vie privée** : aucun nom de camarade ou d'enseignant sur les images tirées des dossiers.

## Modifier l'auto-évaluation

Chaque compétence se termine par un bloc `<section class="autoeval">` en trois parties : ce que
je sais faire seul, ce qui reste difficile, pour progresser. Changer directement
le texte dans `competences.html`. Pour ajouter une ligne à une liste, copier un `<li>…</li>`.
À relire après chaque projet et après le stage, pour suivre les progrès.

## Modifier l'extrait de code du robot

L'extrait est dans `projets/robot-mini-sumo.html`, partie `id="programme"`, entre `<code>` et
`</code>`. À cet endroit, écrire `&lt;` au lieu de `<`, `&gt;` au lieu de `>` et `&amp;` au lieu
de `&`, et couper les lignes de plus de 65 caractères. Ne montrer que du code écrit soi-même ou
avec l'équipe, sans aucun nom de camarade.

## Mode clair et mode sombre

À la première visite, le site suit le réglage de l'appareil. Le bouton du menu permet de
changer, et le choix est gardé pour toutes les pages (`js/theme.js`).

Les couleurs des deux modes sont au début de `css/style.css` (section 02). Pour un nouvel
élément, utiliser les couleurs « par rôle » (`--fond`, `--carte`, `--texte`, `--bordure`,
`--accent-texte`…) plutôt qu'un code couleur : il s'adaptera tout seul aux deux modes.

## Règles de nommage

- Pages et dossiers : minuscules, sans accents ni espaces, mots séparés par des tirets
  (`robot-mini-sumo.html`).
- Le dossier d'images d'un projet porte le même nom que sa page
  (`projets/robot-mini-sumo.html` → `images/projets/robot-mini-sumo/`).
- Images en JPEG, environ 1400 px de large et moins de 300 Ko, sans données GPS.

## Ajouter un projet

1. Copier une page de `projets/` (par exemple `robot-mini-sumo.html`) et la renommer.
2. Dans cette page, les liens vers le reste du site commencent par `../`
   (`../css/style.css`, `../images/...`, `../index.html`).
3. Créer le dossier `images/projets/<nom-de-la-page>/` avec sa `couverture.jpg`,
   puis indiquer ce même nom dans `data-galerie="..."` (section « Galerie photos »)
   et dans le chemin de l'image principale.
4. Ajouter une carte dans `projets.html` et, si besoin, une vignette dans `index.html`.
5. Mettre à jour les boutons « Projet suivant » pour garder la boucle entre les projets.
6. Mettre à jour les balises `og:` (titre, description, adresse, image) en tête de la page.
   L'image d'aperçu mesure 1200 × 630 px ; à défaut, utiliser `images/site/apercu-lien.jpg`.

## Publier

Envoyer tout le contenu du dossier, sauf `.claude`, sur la branche `master` du dépôt
`nectalion/portfolio`. Le site se met à jour en une minute environ.

Après une modification de `css/style.css` ou d'un fichier de `js/`, augmenter le numéro à la
fin de leurs liens, le même partout, dans les 8 pages (`style.css?v=2` → `style.css?v=3`).
Sinon, un visiteur venu dans les 10 minutes précédentes peut voir les nouvelles pages avec
l'ancien style. Inutile pour un texte ou une photo.

Si le dépôt change de nom, remplacer `/portfolio/` par le nouveau nom dans `404.html`
et dans les balises `og:` de chaque page.

/* ============================================================
   PHOTOS ET VIDÉOS : VISIONNEUSE ET GALERIES AUTOMATIQUES
   ------------------------------------------------------------
   1. Visionneuse plein écran, commune à tout le site : flèches
      à l'écran et au clavier, glissement du doigt, Échap ou clic
      à côté de la photo pour fermer.

   2. Images cliquables écrites dans une page : les photos de
      « En dehors des cours » (accueil) et les preuves de la page
      Compétences. La légende est le texte alternatif (alt) de
      la photo ou, s'il existe, l'attribut data-legende du lien.

   3. Pages projet : affiche toutes les images et vidéos déposées
      dans images/projets/<nom-du-projet>/
      - « couverture.jpg » est l'image principale de la page :
        elle ouvre la visionneuse en premier et n'est pas répétée
        dans la grille de vignettes.
      - Les autres images sont triées par nom : préfixer par
        01-, 02-… pour choisir l'ordre.
      - Le nom du fichier devient la légende :
        « 02-la-carte-soudée.jpg » → « La carte soudée ».
      - Une vidéo (.mp4 ou .webm) se range parmi les photos, avec un
        bouton de lecture. Une image du même nom lui sert d'image de
        présentation (01-tour.mp4 et 01-tour.jpg) ; à défaut, on voit
        le début de la vidéo. Elle n'est téléchargée qu'au clic.

   Où le script trouve la liste des photos d'un projet :
   - en ligne : dans images/liste.json, que GitHub Pages remplit
     à chaque publication ; à défaut, via l'API publique de
     GitHub (limitée à 60 demandes par heure et par connexion) ;
   - en local : dans la liste du dossier fournie par le serveur
     de prévisualisation (outils/apercu-local.cmd, Live Server…).
   ============================================================ */
(function () {
  'use strict';

  /* ============================================================
     1. VISIONNEUSE PLEIN ÉCRAN
     ============================================================ */

  var boite, imageBoite, videoBoite, texteBoite, precedent, suivant;
  var photos = [], courant = 0, declencheur = null;

  function creerVisionneuse() {
    boite = document.createElement('dialog');
    boite.className = 'galerie-boite';
    boite.setAttribute('aria-label', 'Visionneuse de photos et de vidéos');
    boite.innerHTML =
      '<figure class="galerie-boite__cadre">' +
        '<img class="galerie-boite__image" alt="" />' +
        '<video class="galerie-boite__image galerie-boite__video" controls loop playsinline preload="metadata" hidden></video>' +
        '<figcaption class="galerie-boite__legende" aria-live="polite"></figcaption>' +
      '</figure>' +
      '<button type="button" class="galerie-boite__bouton galerie-boite__precedent" aria-label="Photo précédente">‹</button>' +
      '<button type="button" class="galerie-boite__bouton galerie-boite__suivant" aria-label="Photo suivante">›</button>' +
      '<button type="button" class="galerie-boite__bouton galerie-boite__fermer" aria-label="Fermer">×</button>';
    document.body.appendChild(boite);

    imageBoite = boite.querySelector('img');
    videoBoite = boite.querySelector('video');
    texteBoite = boite.querySelector('.galerie-boite__legende');
    precedent = boite.querySelector('.galerie-boite__precedent');
    suivant = boite.querySelector('.galerie-boite__suivant');

    precedent.addEventListener('click', function () { aller(-1); });
    suivant.addEventListener('click', function () { aller(1); });
    boite.querySelector('.galerie-boite__fermer').addEventListener('click', fermer);

    // Clic en dehors de la photo et des boutons = fermer
    boite.addEventListener('click', function (e) {
      if (e.target === boite || e.target.classList.contains('galerie-boite__cadre')) fermer();
    });

    boite.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); aller(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); aller(1); }
    });

    videoBoite.addEventListener('loadedmetadata', function () {
      if (videoBoite.videoWidth) proportions(videoBoite.videoWidth / videoBoite.videoHeight);
    });

    boite.addEventListener('close', function () {
      arreterVideo();
      document.documentElement.classList.remove('galerie-ouverte');
      if (declencheur) declencheur.focus({ preventScroll: true });
    });

    // Glissement du doigt sur mobile (sauf en bas d'une vidéo : c'est sa barre de lecture)
    var departX = null, departY = null;
    boite.addEventListener('touchstart', function (e) {
      var doigt = e.touches[0];
      var surLecture = e.target === videoBoite && doigt.clientY > videoBoite.getBoundingClientRect().bottom - 80;
      departX = surLecture ? null : doigt.clientX; departY = doigt.clientY;
    }, { passive: true });
    boite.addEventListener('touchend', function (e) {
      if (departX === null) return;
      var dx = e.changedTouches[0].clientX - departX;
      var dy = e.changedTouches[0].clientY - departY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) aller(dx < 0 ? 1 : -1);
      departX = null;
    });
  }

  // Largeur de la vidéo à l'écran : calculée dans style.css à partir de ses proportions
  function proportions(rapport) { videoBoite.style.setProperty('--rapport', rapport); }

  function arreterVideo() {
    if (!videoBoite.hasAttribute('src')) return;
    videoBoite.pause();
    videoBoite.removeAttribute('src');
    videoBoite.load();   // arrête aussi le téléchargement
  }

  // lire : démarre la vidéo tout de suite (clic sur sa vignette)
  function montrer(index, lire) {
    courant = (index + photos.length) % photos.length;
    var photo = photos[courant];
    var clavierSurVideo = document.activeElement === videoBoite;
    arreterVideo();
    imageBoite.hidden = !!photo.video;
    videoBoite.hidden = !photo.video;
    // La vidéo cachée ne reçoit plus le clavier : sans cela, les flèches ne répondraient plus
    if (clavierSurVideo && !photo.video) suivant.focus();
    if (photo.video) {
      if (photo.affiche) videoBoite.poster = photo.affiche; else videoBoite.removeAttribute('poster');
      if (photo.rapport) proportions(photo.rapport);
      videoBoite.setAttribute('aria-label', photo.legende || 'Vidéo du projet');
      videoBoite.src = photo.src;
      if (lire) {
        var lecture = videoBoite.play();
        if (lecture && lecture.catch) lecture.catch(function () { /* refusée par le navigateur : le bouton de lecture reste là */ });
      }
    } else {
      imageBoite.src = photo.src;
      imageBoite.alt = photo.legende;
    }
    var plusieurs = photos.length > 1;
    var position = plusieurs ? (courant + 1) + ' / ' + photos.length : '';
    texteBoite.textContent = [photo.legende, position].filter(Boolean).join(' — ');
    precedent.hidden = !plusieurs;
    suivant.hidden = !plusieurs;

    // Précharge les photos voisines pour un défilement fluide
    if (plusieurs) {
      [1, -1].forEach(function (pas) {
        var suite = photos[(courant + pas + photos.length) % photos.length];
        var adresse = suite.video ? suite.affiche : suite.src;
        if (adresse) new Image().src = adresse;
      });
    }
  }

  function aller(pas) { if (photos.length > 1) montrer(courant + pas); }

  // liste : [{ src, legende }], avec video: true et affiche pour une vidéo ;
  // index : première photo affichée ;
  // element : ce qui a été cliqué, pour y revenir à la fermeture
  function ouvrir(liste, index, element) {
    if (!liste.length) return;
    if (!boite) creerVisionneuse();
    photos = liste;
    declencheur = element;
    montrer(index, true);
    document.documentElement.classList.add('galerie-ouverte');
    if (typeof boite.showModal === 'function') boite.showModal();
    else boite.setAttribute('open', '');
  }

  function fermer() {
    if (typeof boite.close === 'function') boite.close();
    else { boite.removeAttribute('open'); document.documentElement.classList.remove('galerie-ouverte'); }
  }

  /* ============================================================
     2. IMAGES CLIQUABLES D'UNE PAGE
     ============================================================ */

  // Les flèches défilent dans une même carte de loisirs, ou dans une même compétence
  document.querySelectorAll('.mosaique, .competence').forEach(function (groupe) {
    var liens = Array.prototype.slice.call(groupe.querySelectorAll('.mosaique__lien, .preuve-image'));
    var liste = liens.map(function (lien) {
      return {
        src: lien.getAttribute('href'),
        legende: lien.getAttribute('data-legende') || lien.querySelector('img').getAttribute('alt')
      };
    });
    liens.forEach(function (lien, i) {
      lien.addEventListener('click', function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;   // ouverture dans un nouvel onglet
        e.preventDefault();
        ouvrir(liste, i, lien);
      });
    });
  });

  /* ============================================================
     3. PAGES PROJET : GALERIE AUTOMATIQUE
     ============================================================ */

  var IMAGES = /\.(jpe?g|png|webp|gif|avif)$/i;
  var VIDEOS = /\.(mp4|webm)$/i;
  var COUVERTURE = /^couverture\./i;
  var CACHE_MINUTES = 10;

  var section = document.querySelector('[data-galerie]');
  if (!section) return;

  var projet = section.getAttribute('data-galerie');
  var dossier = '../images/projets/' + projet + '/';
  var grille = section.querySelector('.galerie');
  var zoom = document.querySelector('.detail__zoom');
  var photosProjet = [];

  // L'image principale ouvre la visionneuse, même avant le chargement de la liste
  if (zoom) {
    var principale = zoom.querySelector('img');
    photosProjet.push({ src: zoom.getAttribute('href'), legende: principale.getAttribute('alt') || '' });
    zoom.addEventListener('click', function (e) { e.preventDefault(); ouvrir(photosProjet, 0, zoom); });
  }

  // Page ouverte par double-clic sur le fichier : le navigateur interdit de lire un dossier.
  // On l'indique au lieu de cacher la galerie sans explication (les visiteurs du site ne voient jamais ce cas).
  if (location.protocol === 'file:') {
    grille.innerHTML = '<p class="galerie-projet__aide">Aperçu local : la galerie ne peut pas lire le dossier '
      + '<code>images/projets/' + projet + '/</code> quand la page est ouverte par double-clic. '
      + 'Double-clique sur <code>apercu-local.cmd</code>, dans le dossier <code>outils</code>, pour la voir. '
      + 'En ligne, elle s\'affiche normalement.</p>';
    section.hidden = false;
    return;
  }
  if (!window.fetch) return;

  /* ---------- Liste des fichiers ---------- */

  function lireJson(reponse) {
    if (!reponse.ok) throw new Error('HTTP ' + reponse.status);
    return reponse.json();
  }

  // Parmi tous les chemins du site, garde les fichiers du dossier de ce projet
  function fichiersDuProjet(chemins) {
    var debut = 'images/projets/' + projet + '/';
    var noms = chemins
      .map(function (chemin) { return chemin.replace(/^\//, ''); })
      .filter(function (chemin) { return chemin.indexOf(debut) === 0; })
      .map(function (chemin) { return chemin.slice(debut.length); });
    if (!noms.length) throw new Error('Aucun fichier pour ' + projet);
    return noms;
  }

  // Liste écrite par GitHub Pages à la publication. En local, le fichier contient
  // encore son modèle : ce n'est pas du JSON valide et on passe à la suite.
  function viaListePubliee() {
    return fetch('../images/liste.json', { cache: 'no-cache' }).then(lireJson).then(fichiersDuProjet);
  }

  // Adresse du dépôt GitHub déduite de l'adresse du site :
  // nectalion.github.io/portfolio/ → dépôt nectalion/portfolio
  function depotGitHub() {
    var hote = location.hostname;
    if (!/\.github\.io$/i.test(hote)) return null;
    var premier = location.pathname.split('/')[1];
    return hote.split('.')[0] + '/' + (premier === 'projets' ? hote : premier);
  }

  // Une seule demande pour tout le site, gardée en mémoire le temps de la visite
  function viaGitHub(depot) {
    var cle = 'galerie:' + depot;
    try {
      var garde = JSON.parse(sessionStorage.getItem(cle));
      if (garde && Date.now() - garde.t < CACHE_MINUTES * 60000) return Promise.resolve(garde.chemins).then(fichiersDuProjet);
    } catch (e) { /* stockage indisponible */ }

    return fetch('https://api.github.com/repos/' + depot + '/git/trees/HEAD?recursive=1')
      .then(lireJson)
      .then(function (arbre) {
        var chemins = arbre.tree.map(function (f) { return f.path; });
        try { sessionStorage.setItem(cle, JSON.stringify({ t: Date.now(), chemins: chemins })); } catch (e) { /* idem */ }
        return fichiersDuProjet(chemins);
      });
  }

  function viaServeurLocal() {
    return fetch(dossier)
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var noms = [];
        doc.querySelectorAll('a[href]').forEach(function (a) {
          var nom = a.getAttribute('href').split('?')[0].split('#')[0].replace(/\/$/, '').split('/').pop();
          try { nom = decodeURIComponent(nom); } catch (e) { /* nom laissé tel quel */ }
          if (nom && noms.indexOf(nom) < 0) noms.push(nom);
        });
        return noms;
      });
  }

  /* ---------- Affichage ---------- */

  function legende(nom) {
    var texte = nom
      .replace(/\.[^.]+$/, '')          // extension
      .replace(/^\d+[\s._-]*/, '')      // numéro d'ordre
      .replace(/[_-]+/g, ' ')
      .trim();
    return texte ? texte.charAt(0).toUpperCase() + texte.slice(1) : '';
  }

  function vignette(photo, position) {
    var figure = document.createElement('figure');
    figure.className = 'galerie__item';

    var bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.className = 'galerie__lien' + (photo.video ? ' galerie__lien--video' : '');
    bouton.setAttribute('aria-label', (photo.video ? 'Lire la vidéo : ' : 'Agrandir : ')
      + (photo.legende || (photo.video ? 'vidéo ' : 'photo ') + (position + 1)));

    var apercu;
    if (photo.video && !photo.affiche) {   // pas d'image de présentation : début de la vidéo
      apercu = document.createElement('video');
      apercu.src = photo.src + '#t=0.1';
      apercu.preload = 'metadata';
      apercu.muted = true;
      apercu.playsInline = true;
      apercu.tabIndex = -1;
    } else {
      apercu = document.createElement('img');
      apercu.src = photo.affiche || photo.src;
      apercu.alt = photo.legende;
      apercu.loading = 'lazy';
      apercu.decoding = 'async';
    }
    bouton.appendChild(apercu);
    figure.appendChild(bouton);

    bouton.addEventListener('click', function () {
      var l = apercu.naturalWidth || apercu.videoWidth, h = apercu.naturalHeight || apercu.videoHeight;
      if (l && h) photo.rapport = l / h;
      ouvrir(photosProjet, position, bouton);
    });

    if (photo.legende) {
      var texte = document.createElement('figcaption');
      texte.textContent = photo.legende;
      figure.appendChild(texte);
    }
    return figure;
  }

  function sansExtension(nom) { return nom.replace(/\.[^.]+$/, '').toLowerCase(); }

  function compter(nombre, mot) { return nombre ? nombre + ' ' + mot + (nombre > 1 ? 's' : '') : ''; }

  function afficher(noms) {
    var fichiers = noms
      .filter(function (nom) { return (IMAGES.test(nom) || VIDEOS.test(nom)) && !COUVERTURE.test(nom) && nom.indexOf('/') < 0; })
      .sort(function (a, b) { return a.localeCompare(b, 'fr', { numeric: true, sensitivity: 'base' }); });

    // Une image qui porte le même nom qu'une vidéo est son image de présentation, pas une photo de plus
    var videos = fichiers.filter(function (nom) { return VIDEOS.test(nom); });
    var nomsVideos = videos.map(sansExtension), affiches = {};
    var images = fichiers.filter(function (nom) {
      if (VIDEOS.test(nom)) return false;
      if (nomsVideos.indexOf(sansExtension(nom)) < 0) return true;
      affiches[sansExtension(nom)] = nom;
      return false;
    });
    if (!images.length && !videos.length) return;   // rien d'autre que la couverture : la section reste cachée

    grille.innerHTML = '';
    fichiers.forEach(function (nom) {
      var video = VIDEOS.test(nom), affiche = affiches[sansExtension(nom)];
      if (!video && images.indexOf(nom) < 0) return;
      photosProjet.push({
        src: dossier + encodeURIComponent(nom),
        legende: legende(nom),
        video: video,
        affiche: video && affiche ? dossier + encodeURIComponent(affiche) : ''
      });
      grille.appendChild(vignette(photosProjet[photosProjet.length - 1], photosProjet.length - 1));
    });

    section.querySelector('.galerie-projet__nombre').textContent =
      [compter(videos.length, 'vidéo'), compter(images.length, 'photo')].filter(Boolean).join(', ');
    if (videos.length) {
      section.querySelector('.detail__h2').textContent =
        (images.length ? 'Photos et vidéo' : 'Vidéo') + (videos.length > 1 ? 's' : '');
    }
    section.hidden = false;
  }

  viaListePubliee()
    .catch(function () {
      var depot = depotGitHub();
      return depot ? viaGitHub(depot) : viaServeurLocal();
    })
    .then(afficher)
    .catch(function () { /* liste indisponible : seule l'image principale reste visible */ });
})();

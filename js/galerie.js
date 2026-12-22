/* ============================================================
   PHOTOS : VISIONNEUSE ET GALERIES AUTOMATIQUES
   ------------------------------------------------------------
   1. Visionneuse plein écran, commune à tout le site : flèches
      à l'écran et au clavier, glissement du doigt, Échap ou clic
      à côté de la photo pour fermer.

   2. Accueil : ouvre les photos de « En dehors des cours ».
      La légende est l'attribut data-legende du lien ou, à défaut,
      le texte alternatif (alt) de la photo.

   3. Pages projet : affiche toutes les images déposées dans
      images/projets/<nom-du-projet>/
      - « couverture.jpg » est l'image principale de la page :
        elle ouvre la visionneuse en premier et n'est pas répétée
        dans la grille de vignettes.
      - Les autres images sont triées par nom : préfixer par
        01-, 02-… pour choisir l'ordre.
      - Le nom du fichier devient la légende :
        « 02-la-carte-soudée.jpg » → « La carte soudée ».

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

  var boite, imageBoite, texteBoite, precedent, suivant;
  var photos = [], courant = 0, declencheur = null;

  function creerVisionneuse() {
    boite = document.createElement('dialog');
    boite.className = 'galerie-boite';
    boite.setAttribute('aria-label', 'Visionneuse de photos');
    boite.innerHTML =
      '<figure class="galerie-boite__cadre">' +
        '<img class="galerie-boite__image" alt="" />' +
        '<figcaption class="galerie-boite__legende" aria-live="polite"></figcaption>' +
      '</figure>' +
      '<button type="button" class="galerie-boite__bouton galerie-boite__precedent" aria-label="Photo précédente">‹</button>' +
      '<button type="button" class="galerie-boite__bouton galerie-boite__suivant" aria-label="Photo suivante">›</button>' +
      '<button type="button" class="galerie-boite__bouton galerie-boite__fermer" aria-label="Fermer">×</button>';
    document.body.appendChild(boite);

    imageBoite = boite.querySelector('.galerie-boite__image');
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

    boite.addEventListener('close', function () {
      document.documentElement.classList.remove('galerie-ouverte');
      if (declencheur) declencheur.focus({ preventScroll: true });
    });

    // Glissement du doigt sur mobile
    var departX = null, departY = null;
    boite.addEventListener('touchstart', function (e) {
      departX = e.touches[0].clientX; departY = e.touches[0].clientY;
    }, { passive: true });
    boite.addEventListener('touchend', function (e) {
      if (departX === null) return;
      var dx = e.changedTouches[0].clientX - departX;
      var dy = e.changedTouches[0].clientY - departY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) aller(dx < 0 ? 1 : -1);
      departX = null;
    });
  }

  function montrer(index) {
    courant = (index + photos.length) % photos.length;
    var photo = photos[courant];
    imageBoite.src = photo.src;
    imageBoite.alt = photo.legende;
    var plusieurs = photos.length > 1;
    var position = plusieurs ? (courant + 1) + ' / ' + photos.length : '';
    texteBoite.textContent = [photo.legende, position].filter(Boolean).join(' — ');
    precedent.hidden = !plusieurs;
    suivant.hidden = !plusieurs;

    // Précharge les photos voisines pour un défilement fluide
    if (plusieurs) {
      [1, -1].forEach(function (pas) {
        var voisine = new Image();
        voisine.src = photos[(courant + pas + photos.length) % photos.length].src;
      });
    }
  }

  function aller(pas) { if (photos.length > 1) montrer(courant + pas); }

  // liste : [{ src, legende }] ; index : première photo affichée ;
  // element : ce qui a été cliqué, pour y revenir à la fermeture
  function ouvrir(liste, index, element) {
    if (!liste.length) return;
    if (!boite) creerVisionneuse();
    photos = liste;
    declencheur = element;
    montrer(index);
    document.documentElement.classList.add('galerie-ouverte');
    if (typeof boite.showModal === 'function') boite.showModal();
    else boite.setAttribute('open', '');
  }

  function fermer() {
    if (typeof boite.close === 'function') boite.close();
    else { boite.removeAttribute('open'); document.documentElement.classList.remove('galerie-ouverte'); }
  }

  /* ============================================================
     2. ACCUEIL : PHOTOS DES LOISIRS
     ============================================================ */

  document.querySelectorAll('.mosaique').forEach(function (mosaique) {
    var liens = Array.prototype.slice.call(mosaique.querySelectorAll('.mosaique__lien'));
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

  var EXTENSIONS = /\.(jpe?g|png|webp|gif|avif)$/i;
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
    bouton.className = 'galerie__lien';
    bouton.setAttribute('aria-label', 'Agrandir : ' + (photo.legende || 'photo ' + (position + 1)));
    bouton.addEventListener('click', function () { ouvrir(photosProjet, position, bouton); });

    var img = document.createElement('img');
    img.src = photo.src;
    img.alt = photo.legende;
    img.loading = 'lazy';
    img.decoding = 'async';
    bouton.appendChild(img);
    figure.appendChild(bouton);

    if (photo.legende) {
      var texte = document.createElement('figcaption');
      texte.textContent = photo.legende;
      figure.appendChild(texte);
    }
    return figure;
  }

  function afficher(noms) {
    var images = noms
      .filter(function (nom) { return EXTENSIONS.test(nom) && !COUVERTURE.test(nom) && nom.indexOf('/') < 0; })
      .sort(function (a, b) { return a.localeCompare(b, 'fr', { numeric: true, sensitivity: 'base' }); });
    if (!images.length) return;   // rien d'autre que la couverture : la section reste cachée

    grille.innerHTML = '';
    images.forEach(function (nom) {
      photosProjet.push({ src: dossier + encodeURIComponent(nom), legende: legende(nom) });
      grille.appendChild(vignette(photosProjet[photosProjet.length - 1], photosProjet.length - 1));
    });

    section.querySelector('.galerie-projet__nombre').textContent =
      images.length + (images.length > 1 ? ' photos' : ' photo');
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

/* ============================================================
   MODE CLAIR / MODE SOMBRE
   ------------------------------------------------------------
   Chargé dans le <head>, avant l'affichage : la page apparaît
   directement dans le bon mode, sans éclair blanc.
   - À la première visite, le mode suit le réglage de l'appareil.
   - Après un clic sur le bouton du menu, le choix est gardé dans
     le navigateur du visiteur, pour toutes les pages du site.
   Les couleurs des deux modes sont dans css/style.css (section 02).
   ============================================================ */
(function () {
  'use strict';

  var CLE = 'portfolio-theme';
  var racine = document.documentElement;
  var reglage = window.matchMedia('(prefers-color-scheme: dark)');
  var bouton = null;
  var choisi = lire();   // « clair », « sombre », ou null tant que rien n'a été choisi

  function lire() {
    try {
      var valeur = localStorage.getItem(CLE);
      return valeur === 'clair' || valeur === 'sombre' ? valeur : null;
    } catch (e) { return null; }   // stockage bloqué par le navigateur
  }

  function appliquer() {
    var sombre = choisi ? choisi === 'sombre' : reglage.matches;
    racine.setAttribute('data-theme', sombre ? 'sombre' : 'clair');
    if (!bouton) return;
    bouton.setAttribute('aria-checked', String(sombre));
    bouton.title = sombre ? 'Passer en mode clair' : 'Passer en mode sombre';
  }

  appliquer();

  document.addEventListener('DOMContentLoaded', function () {
    bouton = document.querySelector('.nav-theme');
    if (!bouton) return;
    appliquer();
    bouton.addEventListener('click', function () {
      choisi = racine.getAttribute('data-theme') === 'sombre' ? 'clair' : 'sombre';
      try { localStorage.setItem(CLE, choisi); } catch (e) { /* le choix vaut alors pour cette page */ }
      appliquer();
    });
  });

  // Choix fait sur une autre page : dans un autre onglet, ou avant un clic sur « Retour »
  function relire() { choisi = lire() || choisi; appliquer(); }
  window.addEventListener('storage', function (e) { if (e.key === CLE) relire(); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) relire(); });

  // L'appareil change de mode (par exemple le soir) : suivi tant que rien n'a été choisi
  reglage.addEventListener('change', appliquer);
})();

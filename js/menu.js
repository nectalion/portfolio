/* ============================================================
   MENU DU TÉLÉPHONE
   ------------------------------------------------------------
   Le menu s'ouvre et se ferme en CSS (case à cocher #nav-toggle).
   Ce script le referme en plus : après un clic sur un lien ou à
   côté du menu, avec la touche Échap et au retour sur la page.
   ============================================================ */
(function () {
  'use strict';

  var bascule = document.getElementById('nav-toggle');
  var barre = document.querySelector('.navbar');
  if (!bascule || !barre) return;

  function fermer() { bascule.checked = false; }

  barre.querySelectorAll('.nav-menu a').forEach(function (lien) {
    lien.addEventListener('click', fermer);
  });

  document.addEventListener('click', function (e) {
    if (bascule.checked && !barre.contains(e.target)) fermer();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && bascule.checked) { fermer(); bascule.focus(); }
  });

  // Bouton « Retour » : le navigateur réaffiche la page telle quelle, menu ouvert compris
  window.addEventListener('pageshow', fermer);
})();

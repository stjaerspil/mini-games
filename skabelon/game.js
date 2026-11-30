/* Skabelon: det mindste spil. Topbjælken kommer fra shared/, og et tryk giver en klokketone. */
(function () {
  'use strict';
  var star = document.getElementById('star'), tones = [262, 330, 392, 523], n = 0;
  window.StjaerUI.start(document.getElementById('top')).then(function (mig) {
    // mig.player er null uden login. Brug mig.player.id, når spillet skal huske noget om spilleren.
    document.body.setAttribute('data-player', mig.player ? mig.player.id : '');
  });
  function ring() {
    window.StjaerLyd.klokke(tones[n++ % tones.length]);
    star.classList.add('pop');
    setTimeout(function () { star.classList.remove('pop'); }, 160);
  }
  star.addEventListener('click', ring);
  document.getElementById('play').addEventListener('click', ring);
})();

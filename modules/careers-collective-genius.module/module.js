(function () {
  var sections = document.querySelectorAll('[data-careers-genius]');
  if (!sections.length) return;

  sections.forEach(function (section) {
    var media = section.querySelector('.careers-genius__media--video');
    if (!media) return;

    var video = media.querySelector('.careers-genius__video');
    var playBtn = media.querySelector('.careers-genius__play');

    if (video && !playBtn) {
      media.classList.add('careers-genius__media--native');
      return;
    }

    if (!playBtn || !video) return;

    playBtn.addEventListener('click', function () {
      media.classList.add('is-playing');
      video.removeAttribute('hidden');
      var playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(function () {});
      }
    });
  });
})();

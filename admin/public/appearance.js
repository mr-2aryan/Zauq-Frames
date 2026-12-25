// Sets light or dark before the first paint, so the page never flashes the wrong one.
// Dark is the admin's normal look; the switch in the top bar remembers a change.
// (A file, not an inline script, so a strict content policy can stay on.)
(function () {
  var light = false;
  try {
    light = localStorage.getItem('zauq-admin:appearance') === 'light';
  } catch (e) {
    /* storage blocked: stay dark */
  }
  document.documentElement.classList.toggle('dark', !light);
})();

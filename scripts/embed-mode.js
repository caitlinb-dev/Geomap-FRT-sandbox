(function () {
  var params = new URLSearchParams(window.location.search);
  if (params.get('embed') !== '1') {
    window.embedConfig = null;
    return;
  }

  function flag(name, fallback) {
    var value = params.get(name);
    return value === null ? fallback : value !== '0' && value !== 'false';
  }

  var country = (params.get('country') || '').toUpperCase();
  window.embedConfig = {
    title: flag('title', false),
    card: flag('card', false),
    country: /^[A-Z]{2}$/.test(country) ? country : null
  };

  var root = document.documentElement;
  root.classList.add('embed');
  if (window.embedConfig.title) root.classList.add('embed-show-title');
  if (window.embedConfig.card) root.classList.add('embed-show-card');
  if (window.embedConfig.country) root.classList.add('embed-country');
})();

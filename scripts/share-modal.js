(function () {
  function createShareModal(options) {
    var opts = options || {};
    var modal = document.getElementById('shareModal');
    if (!modal) return { open: function () {} };

    var els = {
      title: modal.querySelector('#shareOptTitle'),
      card: modal.querySelector('#shareOptCard'),
      onlyRegion: modal.querySelector('#shareOptSubnational'),
      region: modal.querySelector('#shareOptCountry'),
      url: modal.querySelector('#shareUrl'),
      code: modal.querySelector('#shareEmbedCode'),
      close: modal.querySelector('#shareCloseButton'),
      status: modal.querySelector('#shareCopyStatus')
    };
    var lastFocus = null;

    function populateRegions() {
      var values = opts.getBaseValues ? opts.getBaseValues() : {};
      var current = els.region.value;
      els.region.innerHTML = '';
      Object.keys(values || {})
        .filter(function (id) { return values[id].subnational && values[id].subnational.enabled; })
        .sort(function (a, b) { return (values[a].name || a).localeCompare(values[b].name || b); })
        .forEach(function (id) {
          var option = document.createElement('option');
          option.value = id;
          option.textContent = values[id].name || id;
          els.region.appendChild(option);
        });
      if (current) els.region.value = current;
    }

    function pageUrl() {
      var url = new URL(window.location.href);
      url.search = '';
      url.hash = '';
      return url;
    }

    function update() {
      els.region.disabled = !els.onlyRegion.checked;
      var embed = pageUrl();
      embed.searchParams.set('embed', '1');
      if (els.title.checked) embed.searchParams.set('title', '1');
      if (els.card.checked) embed.searchParams.set('card', '1');
      if (els.onlyRegion.checked && els.region.value) embed.searchParams.set('country', els.region.value);

      els.url.value = pageUrl().href;
      els.code.value =
        '<iframe src="' + embed.href + '" width="100%" height="1100" style="border:0" ' +
        'title="Mapping Facial Recognition use in Schools" loading="lazy"></iframe>';
      els.status.textContent = '';
    }

    function copy(field, label) {
      field.select();
      var done = function () { els.status.textContent = label + ' copied'; };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(field.value).then(done, function () {
          document.execCommand('copy');
          done();
        });
      } else {
        document.execCommand('copy');
        done();
      }
    }

    function close() {
      modal.hidden = true;
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    function open(config) {
      var cfg = config || {};
      lastFocus = document.activeElement;
      populateRegions();
      els.onlyRegion.checked = !!cfg.country;
      if (cfg.country) els.region.value = cfg.country;
      modal.hidden = false;
      update();
      els.close.focus();
    }

    [els.title, els.card, els.onlyRegion, els.region].forEach(function (el) {
      el.addEventListener('input', update);
    });
    modal.querySelector('#shareCopyCode').addEventListener('click', function () { copy(els.code, 'Embed code'); });
    modal.querySelector('#shareCopyUrl').addEventListener('click', function () { copy(els.url, 'Link'); });
    els.close.addEventListener('click', close);
    modal.querySelector('.share-modal-backdrop').addEventListener('click', close);
    document.addEventListener('keydown', function (event) {
      if (!modal.hidden && event.key === 'Escape') {
        event.stopPropagation();
        close();
      }
    }, true);

    return { open: open };
  }

  window.createShareModal = createShareModal;
})();

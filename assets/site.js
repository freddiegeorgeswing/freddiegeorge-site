(function () {
  'use strict';

  // Phone and tablet menu
  var menuButton = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.textContent = open ? 'Close' : 'Menu';
  }
  menuButton.addEventListener('click', function () {
    setMenu(!nav.classList.contains('open'));
  });
  nav.addEventListener('click', function (event) {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menuButton.focus();
    }
  });

  // Video window: opens a clip, closes with the button, Escape or a click outside
  var dialog = document.getElementById('video');
  if (dialog) {
    var frame = dialog.querySelector('.frame');
    document.querySelectorAll('.clip').forEach(function (clip) {
      clip.addEventListener('click', function () {
        var player = document.createElement('iframe');
        player.src = 'https://www.youtube-nocookie.com/embed/' + clip.dataset.id + '?autoplay=1&playsinline=1&rel=0';
        player.title = clip.textContent.trim();
        player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen; web-share';
        player.allowFullscreen = true;
        player.referrerPolicy = 'strict-origin-when-cross-origin';
        frame.replaceChildren(player);
        dialog.showModal();
        document.body.style.overflow = 'hidden';
      });
    });
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog || event.target.closest('.close')) dialog.close();
    });
    dialog.addEventListener('close', function () {
      frame.replaceChildren();
      document.body.style.overflow = '';
    });
  }

  // The floral pattern waits until everything else has loaded (see .ready in site.css)
  function showPattern() { document.documentElement.classList.add('ready'); }
  if (document.readyState === 'complete') showPattern();
  else window.addEventListener('load', showPattern);

  // Enquiry form
  var form = document.querySelector('form[data-thanks]');
  if (form) {
    var now = new Date();
    form.elements.date.min = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

    var status = form.querySelector('.status');
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var button = form.querySelector('[type=submit]');
      button.disabled = true;
      button.textContent = 'Sending\u2026';
      status.hidden = true;
      // The redirect field is only for browsers without JavaScript.
      var body = new FormData(form);
      body.delete('redirect');
      fetch(form.action, { method: 'POST', body: body, headers: { Accept: 'application/json' } })
        .then(function (response) { return response.json(); })
        .then(function (result) {
          if (!result.success) throw new Error(result.message);
          location.href = form.dataset.thanks;
        })
        .catch(function () {
          status.textContent = 'Your enquiry could not be sent. Please try again, or call or email Freddie instead.';
          status.hidden = false;
          button.disabled = false;
          button.textContent = 'Send enquiry';
        });
    });
  }
})();

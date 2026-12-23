// danrogers.ai: Google Analytics contact and booking events.
// Loaded in <head> before the Google tag so the opt-out applies to the first page view.
(function () {
  var GA_ID = 'G-GCGG7VT00D';
  var KEY = 'dr-no-analytics';

  // Owner opt-out, remembered per browser: visit any page with ?notrack=1 to
  // stop counting this browser, or ?notrack=0 to count it again.
  var choice = new URLSearchParams(location.search).get('notrack');
  var optedOut = false;
  try {
    if (choice === '1') localStorage.setItem(KEY, '1');
    if (choice === '0') localStorage.removeItem(KEY);
    optedOut = localStorage.getItem(KEY) === '1';
  } catch (e) {
    optedOut = choice === '1';
  }
  if (optedOut) window['ga-disable-' + GA_ID] = true;

  function track(name, params) {
    if (!optedOut && typeof window.gtag === 'function') window.gtag('event', name, params || {});
  }

  // Phone, text and email links, including any added to pages later.
  var LINK_EVENTS = { 'tel:': 'phone_click', 'sms:': 'text_click', 'mailto:': 'email_click' };
  document.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('a[href]');
    if (link && LINK_EVENTS[link.protocol]) track(LINK_EVENTS[link.protocol]);
  }, true);

  document.addEventListener('DOMContentLoaded', function () {
    if (choice === '1' || choice === '0') {
      var note = document.createElement('div');
      note.setAttribute('role', 'status');
      note.textContent = optedOut
        ? 'Visits from this browser are no longer counted in Analytics.'
        : 'Visits from this browser are counted in Analytics.';
      note.style.cssText = 'position:fixed;left:50%;top:90px;transform:translateX(-50%);z-index:9999;' +
        'background:#fff;color:#0b1a33;padding:12px 20px;border-radius:8px;font:600 15px Inter,sans-serif;' +
        'box-shadow:0 4px 24px rgba(0,0,0,.4)';
      document.body.appendChild(note);
    }

    // Google's booking calendar is a cross-site iframe, so a finished booking is
    // not visible here. Count the first time a visitor clicks into each calendar.
    var pending = Array.prototype.slice.call(document.querySelectorAll('.cal-block iframe'));
    if (pending.length) {
      var timer = setInterval(function () {
        var i = pending.indexOf(document.activeElement);
        if (i === -1) return;
        // Ignore a calendar that takes focus by itself while loading.
        if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
        track('booking_calendar_click', { calendar: pending[i].closest('.cal-block').id });
        pending.splice(i, 1);
        if (!pending.length) clearInterval(timer);
      }, 300);
    }

    var results = document.getElementById('results');
    if (results) {
      var watcher = new MutationObserver(function () {
        if (!results.classList.contains('active')) return;
        watcher.disconnect();
        track('quiz_complete');
      });
      watcher.observe(results, { attributes: true, attributeFilter: ['class'] });
    }
  });
})();

(function () {
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  var P = C.Plugins || {};

  window.dbHaptic = function (kind) {
    try {
      if (P.Haptics) P.Haptics.notification({ type: kind === 'good' ? 'SUCCESS' : 'ERROR' });
    } catch (e) {}
  };

  function ready() {
    try {
      if (P.StatusBar) {
        P.StatusBar.setStyle({ style: 'LIGHT' });
        P.StatusBar.setBackgroundColor({ color: '#0b0e13' });
      }
    } catch (e) {}
    try { if (P.SplashScreen) P.SplashScreen.hide({ fadeOut: true }); } catch (e) {}
    var iw = document.getElementById('installWrap');
    if (iw) iw.classList.add('hidden');
  }
  if (document.readyState === 'complete') setTimeout(ready, 250);
  else window.addEventListener('load', function () { setTimeout(ready, 250); });

  try {
    if (P.App) P.App.addListener('backButton', function () {
      var handled = window.dbBack && window.dbBack();
      if (!handled) P.App.minimizeApp();
    });
  } catch (e) {}
})();
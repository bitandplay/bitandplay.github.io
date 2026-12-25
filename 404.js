/* GitHub Pages has no rewrites: /gotchagotcha/t/<code> lands here and goes on to /gotchagotcha/t/#<code>. */
'use strict';
(function () {
  const m = location.pathname.match(/^\/gotchagotcha\/t\/([A-Za-z0-9_-]{1,1024})\/?$/);
  if (m) location.replace('/gotchagotcha/t/' + location.search + '#' + m[1]);
})();

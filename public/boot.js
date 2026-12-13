// Safety net for the first load, outside React. index.html shows a static "Loading PrepBuddy…" screen inside #root until the app mounts.
// - If the app has not mounted after 15 s (a stalled download), show a notice with a Reload button.
// - If a script error leaves the page empty (the app crashed outside its error screens, which clears #root), put the notice back.
// An external file, not an inline <script>, so the Content-Security-Policy can keep forbidding inline scripts.
(function () {
  var NOTICE =
    '<div class="boot"><div class="boot-logo">P</div><div class="boot-slow" style="display:block">' +
    'PrepBuddy could not start. Check your connection, then reload.<br /><button type="button" id="boot-reload">Reload</button></div></div>'

  function check() {
    var root = document.getElementById('root')
    if (!root) return
    if (root.childElementCount === 0) {
      root.innerHTML = NOTICE
      return
    }
    if (window.__prepbuddyBooted) return
    var slow = document.getElementById('boot-slow')
    if (slow) slow.style.display = 'block'
  }

  document.addEventListener('click', function (e) {
    if (e.target && e.target.id === 'boot-reload') window.location.reload()
  })
  window.addEventListener('error', function () { setTimeout(check, 1500) })
  window.addEventListener('unhandledrejection', function () { setTimeout(check, 1500) })
  setTimeout(check, 15000)
})()

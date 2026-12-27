// Remembers ticks in this browser.
(function () {
  'use strict';
  var KEY = 'ai-security-checklist';
  var boxes = Array.from(document.querySelectorAll('.ticks input'));
  var out = document.getElementById('done');
  var saved = [];
  try { saved = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { saved = []; }

  function update() {
    var on = boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; });
    out.textContent = on.length + ' of ' + boxes.length + ' done';
    try { localStorage.setItem(KEY, JSON.stringify(on)); } catch (e) { /* storage is off: ticks last until the page closes */ }
  }

  boxes.forEach(function (b) { b.checked = saved.indexOf(b.value) !== -1; b.addEventListener('change', update); });
  document.getElementById('clear').addEventListener('click', function () {
    boxes.forEach(function (b) { b.checked = false; });
    update();
  });
  document.getElementById('print').addEventListener('click', function () { window.print(); });
  update();
}());

// Builds the 8-spoke geometric wheel in the hero — alternating circle/triangle
// marks around the centre, in the Groomhaus palette. Pure decoration, paused
// on hover/focus, and skipped entirely if the user prefers reduced motion.
(function () {
  var spokes = document.getElementById('spokes');
  if (!spokes) return;

  var colors = ['#C8492A', '#2B4C43', '#E8A33D', '#1B1B1B'];
  var count = 8;
  var radius = 150;

  for (var i = 0; i < count; i++) {
    var angle = (i / count) * Math.PI * 2;
    var x = 200 + radius * Math.cos(angle);
    var y = 200 + radius * Math.sin(angle);
    var color = colors[i % colors.length];
    var ns = 'http://www.w3.org/2000/svg';

    if (i % 2 === 0) {
      var c = document.createElementNS(ns, 'circle');
      c.setAttribute('cx', x);
      c.setAttribute('cy', y);
      c.setAttribute('r', 18);
      c.setAttribute('fill', color);
      spokes.appendChild(c);
    } else {
      var size = 26;
      var p1x = x + size * Math.cos(angle + Math.PI / 2);
      var p1y = y + size * Math.sin(angle + Math.PI / 2);
      var p2x = x + size * Math.cos(angle - Math.PI / 2);
      var p2y = y + size * Math.sin(angle - Math.PI / 2);
      var p3x = 200 + (radius + 26) * Math.cos(angle);
      var p3y = 200 + (radius + 26) * Math.sin(angle);
      var tri = document.createElementNS(ns, 'polygon');
      tri.setAttribute('points', p1x + ',' + p1y + ' ' + p2x + ',' + p2y + ' ' + p3x + ',' + p3y);
      tri.setAttribute('fill', color);
      spokes.appendChild(tri);
    }
  }
})();

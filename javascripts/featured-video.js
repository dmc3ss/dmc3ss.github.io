(function (root) {
  'use strict';

  function dailyFeaturedIndex(candidateCount, character, mission, date) {
    if (!Number.isInteger(candidateCount) || candidateCount <= 0) return -1;

    var utcDate = (date || new Date()).toISOString().slice(0, 10);
    var seed = utcDate + ':' + character + ':' + mission;
    var hash = 2166136261;
    for (var i = 0; i < seed.length; i += 1) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    return (hash >>> 0) % candidateCount;
  }

  function updateFeaturedVideo(doc, date) {
    var featured = doc.querySelector('.featured-video');
    var entriesTable = doc.getElementById('entries-table');
    if (!featured || !entriesTable) return;

    var summary = featured.querySelector('.featured-video-summary');
    var frame = featured.querySelector('.featured-video-frame');
    var iframe = frame && frame.querySelector('iframe');
    var entryScroll = featured.querySelector('.featured-video-entry-scroll');
    var featuredEntry = doc.getElementById('featured-video-entry');
    var emptyMessage = doc.getElementById('featured-video-empty');
    var now = date || new Date();
    var utcDate = now.toISOString().slice(0, 10);
    var character = featured.dataset.character;
    var mission = featured.dataset.mission;
    var candidates = Array.prototype.slice
      .call(entriesTable.querySelectorAll('tbody tr'))
      .map(function (row) {
        var link = row.querySelector('a.video-link');
        return {
          row: row,
          embedUrl: link && link.dataset.embedUrl,
        };
      })
      .filter(function (candidate) {
        return candidate.embedUrl;
      });

    if (summary) summary.textContent = 'Featured Video (' + utcDate + ')';

    if (!iframe || !featuredEntry) return;
    var selectedIndex = dailyFeaturedIndex(candidates.length, character, mission, now);
    if (selectedIndex < 0) {
      iframe.removeAttribute('src');
      if (frame) frame.hidden = true;
      if (entryScroll) entryScroll.hidden = true;
      if (emptyMessage) emptyMessage.hidden = false;
      while (featuredEntry.firstChild) featuredEntry.removeChild(featuredEntry.firstChild);
      return;
    }

    var selected = candidates[selectedIndex];
    var playerName = selected.row.cells[0].textContent.trim();
    iframe.src = selected.embedUrl;
    iframe.title = 'Featured video by ' + playerName;
    if (frame) frame.hidden = false;
    if (entryScroll) entryScroll.hidden = false;
    if (emptyMessage) emptyMessage.hidden = true;

    var featuredRow = selected.row.cloneNode(true);
    Array.prototype.forEach.call(featuredRow.cells, function (cell) {
      cell.classList.remove('fastest');
    });
    while (featuredEntry.firstChild) featuredEntry.removeChild(featuredEntry.firstChild);
    featuredEntry.appendChild(featuredRow);
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { dailyFeaturedIndex };
  }

  if (root.document) {
    updateFeaturedVideo(root.document);

    function scheduleNextUtcDay() {
      var now = new Date();
      var nextUtcDay = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
      root.setTimeout(function () {
        updateFeaturedVideo(root.document);
        scheduleNextUtcDay();
      }, nextUtcDay - now.getTime() + 25);
    }

    scheduleNextUtcDay();
  }
})(typeof window === 'undefined' ? {} : window);

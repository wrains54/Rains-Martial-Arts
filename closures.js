/* Days the studio is closed. Every trial form skips these dates.
   Edit the rules here and all pages pick them up. */
(function () {
  'use strict';

  // One-off closed days, e.g. '2027-03-15'
  var EXTRA_CLOSED = [];

  var snowDays = {}, listeners = [];

  function key(d) {
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function nthWeekday(year, month, weekday, n) {
    var first = new Date(year, month, 1).getDay();
    return new Date(year, month, 1 + ((weekday - first + 7) % 7) + (n - 1) * 7);
  }

  function isHoliday(d) {
    var y = d.getFullYear(), k = key(d);

    // Labor Day: first Monday of September
    if (k === key(nthWeekday(y, 8, 1, 1))) return true;

    // Thanksgiving (fourth Thursday of November) and the Wednesday before
    var thanks = nthWeekday(y, 10, 4, 4);
    if (k === key(thanks) || k === key(new Date(y, 10, thanks.getDate() - 1))) return true;

    // Christmas week: the Monday to Sunday that contains December 25
    var mondayOffset = (new Date(y, 11, 25).getDay() + 6) % 7;
    var start = new Date(y, 11, 25 - mondayOffset), end = new Date(y, 11, 31 - mondayOffset);
    return k >= key(start) && k <= key(end);
  }

  window.RMAClosures = {
    isClosed: function (d) {
      var k = key(d);
      return EXTRA_CLOSED.indexOf(k) > -1 || !!snowDays[k] || isHoliday(d);
    },
    onUpdate: function (fn) { listeners.push(fn); }
  };

  // Weather days, from Putnam County Schools closings (netlify/functions/snow-days.mjs).
  // If this fails the form still works, it just won't know about weather.
  if (window.fetch) {
    fetch('/api/snow-days').then(function (r) { return r.ok ? r.json() : { dates: [] }; }).then(function (data) {
      if (!data.dates || !data.dates.length) return;
      data.dates.forEach(function (k) { snowDays[k] = true; });
      listeners.forEach(function (fn) { fn(); });
    }).catch(function () {});
  }
})();

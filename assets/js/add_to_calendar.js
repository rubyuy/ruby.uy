// Wires the "Add to calendar" buttons on the next-meetup block.
// Builds a Google Calendar URL and an .ics file from data attributes.
// Dates carry an explicit -03:00 offset, so output is correct regardless
// of the visitor's own timezone.
(function () {
  'use strict';

  var root = document.querySelector('[data-add-to-calendar]');
  if (!root) return;

  var start = new Date(root.dataset.calStart);
  if (isNaN(start.getTime())) {
    root.remove();
    return;
  }

  var durationMin = parseInt(root.dataset.calDuration, 10) || 120;
  var end = new Date(start.getTime() + durationMin * 60000);
  var title = root.dataset.calTitle || 'Ruby UY Meetup';
  var location = root.dataset.calLocation || '';
  var details = root.dataset.calDetails || '';

  // Google and ICS both accept UTC basic format: YYYYMMDDTHHMMSSZ.
  function toUtcStamp(date) {
    return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  }

  var startStamp = toUtcStamp(start);
  var endStamp = toUtcStamp(end);

  var googleLink = root.querySelector('[data-cal-google]');
  if (googleLink) {
    var params = new URLSearchParams({
      action: 'TEMPLATE',
      text: title,
      dates: startStamp + '/' + endStamp,
      location: location,
      details: details
    });
    googleLink.href = 'https://calendar.google.com/calendar/render?' + params.toString();
  }

  var icsLink = root.querySelector('[data-cal-ics]');
  if (icsLink) {
    function escapeIcs(value) {
      return String(value).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
    }

    function octets(str) {
      return unescape(encodeURIComponent(str)).length;
    }

    // RFC 5545: a content line SHOULD NOT exceed 75 octets. Fold longer
    // lines with CRLF + a single leading space, counting UTF-8 octets.
    function fold(line) {
      if (octets(line) <= 75) return line;
      var out = '';
      var chunk = '';
      for (var i = 0; i < line.length; i++) {
        var ch = line[i];
        if (octets(chunk + ch) > 74) {
          out += (out ? '\r\n ' : '') + chunk;
          chunk = ch;
        } else {
          chunk += ch;
        }
      }
      return out + (out ? '\r\n ' : '') + chunk;
    }

    var ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Ruby UY//Meetup//ES',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      'UID:' + startStamp + '-rubyuy@ruby.uy',
      'DTSTAMP:' + toUtcStamp(new Date()),
      'DTSTART:' + startStamp,
      'DTEND:' + endStamp,
      'SUMMARY:' + escapeIcs(title),
      'LOCATION:' + escapeIcs(location),
      'DESCRIPTION:' + escapeIcs(details),
      'END:VEVENT',
      'END:VCALENDAR'
    ].map(fold).join('\r\n');

    var blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });

    // Mint the object URL on demand and revoke it once the download has
    // started, so it does not linger for the life of the page.
    icsLink.addEventListener('click', function () {
      var url = URL.createObjectURL(blob);
      icsLink.href = url;
      setTimeout(function () { URL.revokeObjectURL(url); }, 0);
    });
  }
})();

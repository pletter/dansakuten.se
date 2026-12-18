// Sends ViewContent (after 20 s on the page), InitiateCheckout (click on a
// sign-up form link) and Lead (via dansakutenTrack, on interest-list sign-up) to both the Meta Pixel and the Conversions API endpoint,
// with a shared event_id so Meta deduplicates them.
(function () {
    var ENDPOINT = 'https://pianopetter.com/dansakuten-capi.php';
    var testCode = new URLSearchParams(location.search).get('test_event_code');

    function cookie(name) {
        var m = document.cookie.match('(?:^|; )' + name + '=([^;]*)');
        return m ? decodeURIComponent(m[1]) : undefined;
    }

    function newId() {
        return (crypto.randomUUID ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(36).slice(2));
    }

    function track(eventName) {
        var eventId = newId();
        var contentName = document.title;

        if (window.fbq) {
            fbq('track', eventName, { content_name: contentName }, { eventID: eventId });
        }

        // Without IP, Meta needs the pixel's _fbp/_fbc cookie to accept a
        // server event. No cookie (pixel blocked) = nothing to match, so skip.
        var fbp = cookie('_fbp');
        var fbc = cookie('_fbc');
        if (!fbp && !fbc) return;

        var body = JSON.stringify({
            event_name: eventName,
            event_id: eventId,
            url: location.href,
            content_name: contentName,
            fbp: fbp,
            fbc: fbc,
            test_event_code: testCode || undefined
        });

        // text/plain keeps it a "simple" request (no CORS preflight), and
        // sendBeacon survives the page navigating away on link clicks.
        var blob = new Blob([body], { type: 'text/plain' });
        if (!(navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, blob))) {
            fetch(ENDPOINT, { method: 'POST', body: blob, keepalive: true, mode: 'no-cors' });
        }
    }

    // For page scripts, e.g. dansakutenTrack('Lead') after a form sign-up
    window.dansakutenTrack = track;

    setTimeout(function () { track('ViewContent'); }, 20000);

    document.addEventListener('click', function (e) {
        var link = e.target.closest('a[href*="forms.gle"], a[href*="docs.google.com/forms"]');
        if (link) track('InitiateCheckout');
    });
})();

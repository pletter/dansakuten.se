// Sends ViewContent (after 20 s on the page) and InitiateCheckout (click on a
// sign-up form link) to both the Meta Pixel and the Conversions API endpoint,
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

        var body = JSON.stringify({
            event_name: eventName,
            event_id: eventId,
            url: location.href,
            content_name: contentName,
            fbp: cookie('_fbp'),
            fbc: cookie('_fbc'),
            test_event_code: testCode || undefined
        });

        // text/plain keeps it a "simple" request (no CORS preflight), and
        // sendBeacon survives the page navigating away on link clicks.
        var blob = new Blob([body], { type: 'text/plain' });
        if (!(navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, blob))) {
            fetch(ENDPOINT, { method: 'POST', body: blob, keepalive: true, mode: 'no-cors' });
        }
    }

    setTimeout(function () { track('ViewContent'); }, 20000);

    document.addEventListener('click', function (e) {
        var link = e.target.closest('a[href*="forms.gle"], a[href*="docs.google.com/forms"]');
        if (link) track('InitiateCheckout');
    });
})();

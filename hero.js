/**
 * Shared CopyRight Printing hero.
 * Pages declare a <section class="hero site-hero"> with:
 *   data-title     page heading (required)
 *   data-subtitle  optional line under the heading
 *   data-image     hero photo, also mirrored in --hero-image
 *   data-home      wordmark link, or "" on the home pages
 *   data-cta       standard | noted | quotes | none
 *   data-copy-note extra line on the copy button (noted)
 * Visual rules live in hero.css. Do not restyle the banner per page.
 */
(function () {
    var LOGO = './assets/cr_logo_cat.png';
    var SERVICES = [
        {
            label: 'In-office',
            links: [
                ['Notary', 'https://cal.com/phebe-mansur-s4ynzd/notary'],
                ['Live Scan', 'https://cal.com/phebe-mansur-s4ynzd/live-scan'],
                ['Shred-While-You-Wait', 'https://cal.com/phebe-mansur-s4ynzd/shred-while-you-wait']
            ]
        },
        {
            label: 'Mobile units',
            links: [
                ['Mobile Notary', 'https://cal.com/phebe-mansur-s4ynzd/mobile-services-notary'],
                ['Mobile Live Scan', 'https://cal.com/phebe-mansur-s4ynzd/mobile-services-live-scan'],
                ['Mobile Shredding', 'https://cal.com/phebe-mansur-s4ynzd/mobile-services-shredding']
            ]
        },
        {
            label: 'Creative',
            links: [
                ['Graphic & Web Design', 'https://cal.com/phebe-mansur-s4ynzd/graphic-design']
            ]
        }
    ];

    function esc(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
        });
    }

    function button(className, label, note, attrs) {
        return '<button type="button" class="hero-btn ' + className + '" ' + attrs + '>' +
            '<span>' + esc(label) + '</span>' +
            (note ? '<span class="hero-btn-note">' + esc(note) + '</span>' : '') +
            '</button>';
    }

    function serviceMenu() {
        var cols = SERVICES.map(function (group) {
            var links = group.links.map(function (item) {
                return '<a href="' + esc(item[1]) + '" target="_blank" rel="noopener">' +
                    esc(item[0]) + ' <span>→</span></a>';
            }).join('');
            return '<div class="hero-menu-col"><div class="hero-menu-label">' + esc(group.label) +
                '</div><div class="hero-menu-links">' + links + '</div></div>';
        }).join('');
        return '<div class="hero-menu-wrap">' +
            '<button type="button" class="hero-btn hero-btn-book" id="bookBtn" onclick="toggleAppointmentMenu()">' +
            'Book a service <span id="btnArrow">↓</span></button>' +
            '<div id="appointmentDropdown" class="hero-menu" style="display: none">' +
            '<div class="hero-menu-grid">' + cols + '</div></div></div>';
    }

    function actionsFor(section) {
        var cta = section.dataset.cta || 'standard';
        if (cta === 'none') return '';
        var track = button('hero-btn-track', 'Track package', 'UPS, FedEx, DHL, USPS', 'onclick="crTrackPackage()"');
        var book = serviceMenu();
        var middle;
        if (cta === 'quotes') {
            middle = button(
                'hero-btn-secondary',
                'Custom Orders & Quotes',
                'Upload Blueprints, Bulk Projects, or Manuscripts.',
                "onclick=\"window.open('https://spaces.hightail.com/space/iYWqhG9d3k', '_blank')\""
            );
        } else {
            middle = button(
                'hero-btn-secondary',
                'Start copy order',
                cta === 'noted' ? (section.dataset.copyNote || 'Quick Upload & Print') : '',
                "onclick=\"window.location.href='print.html'\""
            );
        }
        return '<div class="hero-actions"><div class="hero-action-stack">' + track + middle + book + '</div></div>';
    }

    function brand(home) {
        var mark = '<span class="hero-brand-name">COPYRIGHT</span><span class="hero-brand-accent">PRINTING</span>';
        if (home) {
            return '<a class="hero-brand" href="' + esc(home) + '" aria-label="CopyRight Printing">' + mark + '</a>';
        }
        return '<div class="hero-brand" aria-label="CopyRight Printing">' + mark + '</div>';
    }

    function render(section) {
        if (section.dataset.heroReady === '1') return;
        section.dataset.heroReady = '1';
        var image = section.dataset.image || './assets/copyright_staff_hero.png';
        section.style.setProperty('--hero-image', "url('" + image.replace(/'/g, '') + "')");
        var subtitle = section.dataset.subtitle || '';
        var subtitleHtml = subtitle
            ? '<p class="hero-subtitle">' + esc(subtitle) + '</p>'
            : '';
        section.innerHTML =
            '<div class="hero-overlay" aria-hidden="true"></div>' +
            '<img class="hero-logo" src="' + LOGO + '" alt="CopyRight Printing">' +
            '<div class="hero-inner">' +
            brand(section.dataset.home || '') +
            '<div class="hero-business">' +
            '<div class="hero-status">' +
            '<div id="store-status-dot" class="hero-status-dot store-status-dot"></div>' +
            '<span id="store-status-text" class="hero-status-text store-status-text">CLOSED</span>' +
            '</div>' +
            '<div>M-F 9:00 AM - 5:00 PM</div>' +
            '<div>SAT 11:00 AM - 2:00 PM</div>' +
            '<div class="hero-gap">5708 Hollister Avenue</div>' +
            '<div class="hero-note">under the red awning</div>' +
            '<div>Goleta CA 93117</div>' +
            '<div class="hero-gap"><a href="mailto:orders@copyrightsb.com">orders@copyrightsb.com</a></div>' +
            '</div>' +
            '<div class="hero-title-wrap">' +
            '<h1 id="hero-title" class="hero-title">' + esc(section.dataset.title || 'CopyRight Printing') + '</h1>' +
            subtitleHtml +
            '</div>' +
            actionsFor(section) +
            '</div>' +
            '<div class="neural-cat-bar"><div class="neural-content">' +
            '<div class="neural-label"><img src="./assets/neural_cat_logo.png" alt="">POWERED BY NEURAL CAT AI</div>' +
            '<div class="everytown-label">SHOP EVERYTOWN <img src="./assets/shopeverytown-logo-white.png" alt=""></div>' +
            '</div></div>';
        crUpdateHeroStatus();
    }

    function mount() {
        document.querySelectorAll('section.hero.site-hero').forEach(render);
    }

    window.toggleAppointmentMenu = window.toggleAppointmentMenu || function () {
        var menu = document.getElementById('appointmentDropdown');
        var arrow = document.getElementById('btnArrow');
        if (!menu || !arrow) return;
        var open = menu.style.display === 'block';
        menu.style.display = open ? 'none' : 'block';
        arrow.textContent = open ? '↓' : '↑';
    };

    document.addEventListener('click', function (event) {
        var menu = document.getElementById('appointmentDropdown');
        if (!menu || menu.style.display !== 'block') return;
        if (event.target.closest && event.target.closest('#bookBtn, #appointmentDropdown')) return;
        menu.style.display = 'none';
        var arrow = document.getElementById('btnArrow');
        if (arrow) arrow.textContent = '↓';
    });

    function trackingMarkup() {
        return '<div id="trackingOverlay" class="hero-track-modal" style="display: none">' +
            '<div class="hero-track-card" role="dialog" aria-modal="true" aria-labelledby="hero-track-heading">' +
            '<button type="button" class="hero-track-close" onclick="toggleTrackingModal()" aria-label="Close">✕</button>' +
            '<h2 id="hero-track-heading">Track package</h2>' +
            '<p>Enter your tracking number below</p>' +
            '<input id="trackNum" type="text" placeholder="Tracking number" autocomplete="off">' +
            '<div class="hero-track-carriers">' +
            '<button type="button" onclick="routeTracking(\'UPS\')">UPS</button>' +
            '<button type="button" onclick="routeTracking(\'FEDEX\')">FedEx</button>' +
            '<button type="button" onclick="routeTracking(\'DHL\')">DHL</button>' +
            '<button type="button" onclick="routeTracking(\'USPS\')">USPS</button>' +
            '</div>' +
            '<button type="button" class="hero-track-go" onclick="autoDetect()">Track now</button>' +
            '</div></div>';
    }

    window.toggleTrackingModal = window.toggleTrackingModal || function () {
        var modal = document.getElementById('trackingOverlay');
        if (!modal) return;
        if (modal.style.display === 'flex') {
            modal.style.display = 'none';
            return;
        }
        modal.style.display = 'flex';
        setTimeout(function () {
            var input = document.getElementById('trackNum');
            if (input) input.focus();
        }, 100);
    };

    window.routeTracking = window.routeTracking || function (carrier) {
        var num = (document.getElementById('trackNum').value || '').trim();
        if (!num) {
            window.alert('Please enter a tracking number.');
            return;
        }
        var url = {
            UPS: 'https://www.ups.com/track?tracknum=' + encodeURIComponent(num),
            FEDEX: 'https://www.fedex.com/fedextrack/?trknbr=' + encodeURIComponent(num),
            DHL: 'https://www.dhl.com/en/express/tracking.html?AWB=' + encodeURIComponent(num),
            USPS: 'https://tools.usps.com/go/TrackConfirmAction?tLabels=' + encodeURIComponent(num)
        }[carrier];
        if (url) window.open(url, '_blank');
    };

    window.autoDetect = window.autoDetect || function () {
        var num = (document.getElementById('trackNum').value || '').trim();
        if (!num) {
            window.alert('Please enter a tracking number.');
            return;
        }
        window.open('https://parcelsapp.com/en/tracking/' + encodeURIComponent(num), '_blank');
    };

    window.crTrackPackage = function () {
        if (!document.getElementById('trackingOverlay')) {
            document.body.insertAdjacentHTML('beforeend', trackingMarkup());
        }
        window.toggleTrackingModal();
    };

    document.addEventListener('click', function (event) {
        var modal = document.getElementById('trackingOverlay');
        if (modal && event.target === modal) modal.style.display = 'none';
    });

    function crUpdateHeroStatus() {
        var statusText = document.getElementById('store-status-text');
        var statusDot = document.getElementById('store-status-dot');
        if (!statusText || !statusDot) return;
        var parts = new Intl.DateTimeFormat('en-US', {
            timeZone: 'America/Los_Angeles',
            hour12: false,
            weekday: 'short',
            hour: 'numeric',
            minute: 'numeric'
        }).formatToParts(new Date());
        var day = parts.find(function (part) { return part.type === 'weekday'; }).value;
        var hour = parseInt(parts.find(function (part) { return part.type === 'hour'; }).value, 10);
        var minute = parseInt(parts.find(function (part) { return part.type === 'minute'; }).value, 10);
        var total = hour * 60 + minute;
        var open = false;
        if (['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].indexOf(day) !== -1) open = total >= 540 && total < 1020;
        if (day === 'Sat') open = total >= 660 && total < 840;
        statusText.textContent = open ? 'OPEN' : 'CLOSED';
        statusText.style.color = open ? '#10B981' : '#EF4444';
        statusDot.style.background = open ? '#10B981' : '#EF4444';
        statusDot.classList.toggle('dot-glow', open);
    }

    mount();
    document.addEventListener('DOMContentLoaded', function () {
        mount();
        crUpdateHeroStatus();
        window.setInterval(crUpdateHeroStatus, 60000);
    });
})();

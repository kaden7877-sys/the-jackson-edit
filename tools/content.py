"""Words for the field notes and studio pages. Edit freely, then run tools/build.py."""
from collections import Counter
import html
e = html.escape


def gear_slug(name):
    """a camera or lens name as it goes in a link: Canon EOS 10D -> canon-eos-10d"""
    import re
    return re.sub(r'[^a-z0-9]+', '-', str(name).lower()).strip('-')


def L(slug, text, F):
    return f'<a class="u" href="/photo/{slug}">{text}</a>'


def notes(F):
    return [
        dict(slug='why-the-sun-rises-here', date='2026-12-14', mins=2, photo='rays-over-the-surf',
             title='Why it\'s always a sunrise',
             title_html='Why it\'s always a <em>sunrise</em>',
             dek='Atlantic Beach faces east, so the sun comes up over the water and goes down behind you.',
             body=f'''<p>If you scroll through the beach photos on here, you won't find a sunset over the ocean. Atlantic Beach faces east. The sun comes up over the water and goes down behind the houses, so if I want the sun in the shot, I have to be out there early.</p>
<p>{L('rays-over-the-surf','Rays over the surf',F)}, {L('low-tide','Low tide',F)} and {L('daybreak','Daybreak',F)} were all taken early in the morning, not long after sunrise.</p>
<p>Early light is low and comes in from the side, so it catches the edges of things: clouds, wings, wet sand. It also doesn't last. Give it fifteen minutes and it's just regular daylight.</p>
<p>Evenings still work, just facing the other way. {L('wings-open','Wings open',F)} was late in the day, with the sun behind the gull.</p>'''),
        dict(slug='one-long-lens', date='2026-12-14', mins=2, photo='wings-open',
             title='Shooting birds from far away',
             title_html='Shooting birds from <em>far away</em>',
             dek='Most of the bird photos were taken from pretty far back.',
             body=f'''<p>Birds don't wait around for you. Get too close to a gull or an egret and it's gone. So most of the bird photos on here were taken from a good distance with a long zoom lens.</p>
<p>{L('chick-in-the-sun','Chick in the sun',F)} was at 195mm. {L('egret-in-the-pines','Egret in the pines',F)} was at 200mm on a Nikon. {L('wings-open','Wings open',F)} was 140mm at 1/1250 of a second, which is fast enough that the wings came out sharp.</p>
<p>A long lens also squishes everything together and blurs the background, which is why the birds stand out so much from the water behind them. Same reason {L('beachfront-tower','Beachfront tower',F)} looks like a wall of windows.</p>
<p>And then there's {L('takeoff','Takeoff',F)}, which was on a 35mm lens with no zoom at all. That pigeon was right there.</p>'''),
        dict(slug='a-camera-from-2003', date='2026-12-14', mins=1, photo='shoreline-walk',
             title='The first photo on the site is from a 2003 camera',
             title_html='The first photo on the site is from a <em>2003</em> camera',
             dek='It\'s a Canon 10D, and it still works fine.',
             body=f'''<p>The photo that opens the home page, {L('shoreline-walk','Shoreline walk',F)}, was taken on a Canon EOS 10D. It came out in 2003 and it's 6.3 megapixels, way less than any phone now.</p>
<p>Doesn't really matter. The sun came through the clouds, a couple walked by with their dog, and the camera caught it. A newer camera would've gotten more detail, but it wouldn't have been the same picture.</p>
<p>{L('light-over-the-islands','Light over the islands',F)}, {L('storm-over-the-marsh','Storm over the marsh',F)}, {L('sunset-over-ocean-waves','Cloud bank',F)} and the {L('iguana-by-the-rocky-shoreline','iguana',F)} are from the same camera. Most of the rest is a Canon Rebel T3i. The full list is on the <a class="u" href="/about#kit">About page</a>.</p>'''),
        dict(slug='virgin-islands', date='2026-12-14', mins=1, photo='channel-marker',
             title='Out in the Virgin Islands',
             title_html='Out in the <em>Virgin Islands</em>',
             dek='Five photos from the U.S. Virgin Islands.',
             body=f'''<p>Five of the photos in the slideshow are from the U.S. Virgin Islands: {L('the-red-ferry','The red ferry',F)}, {L('private','Private',F)}, {L('light-over-the-islands','Light over the islands',F)}, {L('lady-venture','Lady Venture',F)} and {L('channel-marker','Channel marker',F)}.</p>
<p>Midday sun is usually the worst light there is, but over water that clear it's great. {L('private','Private',F)} was taken right around high noon, looking almost straight down. You can see the line going all the way to the bottom.</p>
<p>{L('lady-venture','Lady Venture',F)} and {L('channel-marker','Channel marker',F)} were taken just a few minutes apart, late in the afternoon.</p>'''),
        dict(slug='when-color-gets-in-the-way', date='2026-12-14', mins=1, photo='low-tide',
             title='Why some of these are black and white',
             title_html='Why some of these are <em>black and white</em>',
             dek='Sometimes the color just isn\'t adding anything.',
             body=f'''<p>Some photos are better without the color. If the sky is a plain blue and the building is beige, the color isn't doing much, and taking it out lets you see the shapes and the light.</p>
<p>{L('low-tide','Low tide',F)} is a guy and his reflection on wet sand. In color it's mostly a pale sky. {L('vacancy','Vacancy',F)} looks like it could be from any year in black and white. {L('beachfront-tower','Beachfront tower',F)} turns into a pattern of balconies.</p>
<p>I don't have a rule for it. I just try both and see which one I like.</p>'''),
    ]


def pages(F, order, cams):
    shot = [r for r in order if r['x']]
    lens = Counter(r['x'].get('lens') for r in shot if r['x'].get('lens'))
    def gear(kind, c, k):
        return (f'<li><a class="gear" href="/photos?{kind}={gear_slug(c)}" aria-label="See the {k} photo{"s" if k != 1 else ""} shot on the {e(c)}">'
                f'<b>{e(c)}</b><span>{k} photo{"s" if k != 1 else ""}<i aria-hidden="true">→</i></span></a></li>')
    cam_rows = ''.join(gear('camera', c, k) for c, k in cams.most_common() if c)
    lens_rows = ''.join(gear('lens', c, k) for c, k in lens.most_common())
    fs = [r['x']['f'] for r in shot if r['x'].get('f')]
    places = Counter(r['place'] for r in order if r.get('place'))
    place_rows = ''.join(f'<li><b>{e(p)}</b><span>{k} photo{"s" if k != 1 else ""}</span></li>' for p, k in places.most_common())
    coll = Counter(r['collection'] for r in order)

    about = f'''<header class="lst-head"><p class="eyebrow">About</p><h1>Hey, I'm <em>Kaden</em>.</h1>
<p>I'm a photographer in Atlantic Beach, Florida. Most of what I shoot is near the water: birds on the beach, boats in the harbor, and whatever the sky is doing that morning.</p>
<p class="mc glass" id="mc" hidden><span class="mc-h"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17h18M6.5 17a5.5 5.5 0 0 1 11 0M12 5v3M4.6 9.6l2 2M19.4 9.6l-2 2M3 20.5h18"/></svg><b>Tomorrow morning</b> in Atlantic Beach</span><span class="mc-i" id="mci"></span></p></header>
<section class="st-sec rv"><h2>How I work</h2><div class="st-txt">
<p>I don't rush it. Most mornings it's the same stretch of beach, and it's a little different every time.</p>
<p>Atlantic Beach faces east, so if the sun is in the shot, it's coming up, not going down. There's more on that in <a class="u" href="/notes/why-the-sun-rises-here">the notes</a>.</p>
<p>For birds I stay back and use a long lens so they don't take off. For everything else it's one camera, a lens or two, and waiting.</p></div></section>
<section class="st-sec rv"><h2>Editing</h2><div class="st-txt">
<p>I keep it light: brightness, contrast, a little color, a crop, and sometimes black and white.</p></div></section>
<section class="st-sec rv" id="kit"><h2>The kit</h2><div class="st-txt">
<p>Nothing fancy. Here's what took the photos on this site. Tap one to see everything it shot.</p>
<div class="st-cols"><div><p class="eyebrow">Cameras</p><ul class="tally">{cam_rows}</ul></div><div><p class="eyebrow">Lenses</p><ul class="tally">{lens_rows}</ul></div></div></div></section>
<section class="st-sec rv"><h2>Where</h2><div class="st-txt"><ul class="tally">{place_rows}</ul>
<p>Each photo has its own page with the camera settings. <a class="u" href="/photos">See them all</a>.</p></div></section>
<section class="st-sec rv"><h2>More</h2><div class="st-txt"><ul class="st-links">
<li><a href="/faq"><b>Questions</b><span>Prints, sharing, commissions</span></a></li>
<li><a href="/licensing"><b>Using a photo</b><span>Sharing, licensing and credit</span></a></li>
<li><a href="/press"><b>Press kit</b><span>Bios, credit line and approved images</span></a></li>
<li><a href="/notes/"><b>Notes</b><span>A few short write-ups</span></a></li></ul></div></section>'''

    faq_items = [
        ('Can I buy a print?', f'Yes. Prints of selected work are available through <a class="u" href="https://fineartamerica.com/profiles/kaden-jackson" target="_blank" rel="noopener">Fine Art America</a>, which handles printing, framing and shipping. If a photograph you like isn\'t listed there, <a class="u" href="/contact">ask</a>.'),
        ('Where are these photographs taken?', 'Mostly around Atlantic Beach and Jacksonville, plus some from the U.S. Virgin Islands and a few from Colorado. Each photo page says where. I leave off exact spots to give the birds and the people in them some privacy.'),
        ('What camera do you use?', 'Mostly a Canon Rebel T3i with a 17–40mm lens, and a long zoom for birds. The full list is on the <a class="u" href="/about#kit">About page</a>, and every photo page has its settings.'),
        ('Can I share a photo on social media?', 'Sure, for personal posts. Just credit <b>Kaden Jackson / The Jackson Edit</b>, link back to this site, and don\'t crop, filter or alter the photo. See <a class="u" href="/licensing">Using a photo</a> for details.'),
        ('Can I use a photo for my business, website or publication?', 'Yes, with a license. Send a note through the <a class="u" href="/contact">contact page</a> with the photo, where it will be used and for how long, and I\'ll reply with terms.'),
        ('Do you take commissions?', 'Yep, if it fits what I shoot: beach, wildlife, boats and pets. <a class="u" href="/contact">Get in touch</a> with what you have in mind.'),
        ('Can I copy a color from a photo?', 'Yep. Each photo page shows the colors in the shot, matched to the closest color in the Pantone Solid Coated guide. Tap one to copy its Pantone number. Screens show color differently, so check a physical Pantone guide before you print anything.'),
    ]
    faq_ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": __import__('re').sub('<[^>]+>', '', a)}} for q, a in faq_items]}
    faq = '<header class="lst-head"><p class="eyebrow">FAQ</p><h1><em>Questions</em></h1><p>Prints, sharing, cameras and the rest.</p></header><div class="faq">' + ''.join(
        f'<details class="rv"><summary>{q}</summary><div><p>{a}</p></div></details>' for q, a in faq_items) + '</div>'

    lic = '''<header class="lst-head"><p class="eyebrow">Licensing</p><h1>Using a <em>photo</em></h1>
<p>All the photos on this site are © Kaden Jackson. Here's what's fine and what you'd need to ask about first.</p></header>
<section class="st-sec rv"><h2>Fine with credit</h2><div class="st-txt"><ul class="ticks">
<li>Sharing a photo on your personal social media, with credit and a link back.</li>
<li>Linking to any page on this site.</li>
<li>Using a photo as your own phone or desktop wallpaper.</li>
<li>Writing about the work, with a small image and a link.</li></ul>
<p>Credit line: <b>Photo: Kaden Jackson / The Jackson Edit</b>, linked to <a class="u" href="/">thejacksonedit.co</a>.</p></div></section>
<section class="st-sec rv"><h2>Ask first</h2><div class="st-txt"><ul class="ticks no">
<li>Any commercial use: ads, products, merchandise, packaging, business websites or social accounts.</li>
<li>Editorial use in a publication, print or online.</li>
<li>Printing a photo yourself, for sale or display. <a class="u" href="https://fineartamerica.com/profiles/kaden-jackson" target="_blank" rel="noopener">Official prints are here</a>.</li>
<li>Editing, cropping, filtering or combining a photo with other work.</li>
<li>Using any photo to train, prompt or fine-tune an AI model.</li></ul></div></section>
<section class="st-sec rv"><h2>How to ask</h2><div class="st-txt">
<p>Send a note through the <a class="u" href="/contact">contact page</a> with:</p>
<ol class="steps"><li>Which photo (a link to its page works)</li><li>Where and how it will be used</li><li>How long, and in which countries</li><li>The size, if it's going in print</li></ol>
<p>I'll get back to you with a price and the details.</p></div></section>'''

    picks = [r for r in order if r['set'] == 'portfolio'][:6]
    imgs = ''.join(f'<li><a href="{r["url"]}"><span class="ph" style="aspect-ratio:{r["w"]}/{r["h"]}"><img src="{r["src"]}" alt="{e(r["alt"])}" loading="lazy" decoding="async"></span><b>{e(r["title"])}</b><i>{r["w"]:,} × {r["h"]:,} px</i></a></li>' for r in picks)
    press = f'''<header class="lst-head"><p class="eyebrow">Press kit</p><h1>For <em>press</em></h1>
<p>Bios, a credit line and photos you can use if you're writing about the work. For anything else, use the <a class="u" href="/contact">contact page</a>.</p></header>
<section class="st-sec rv"><h2>Short bio</h2><div class="st-txt"><p class="quote">Kaden Jackson is a photographer in Atlantic Beach, Florida, who shoots birds, boats and sunrises along the coast.</p></div></section>
<section class="st-sec rv"><h2>Long bio</h2><div class="st-txt"><p class="quote">Kaden Jackson is a photographer in Atlantic Beach, Florida. Under the name The Jackson Edit, Kaden shoots mostly near the water: shorebirds early in the morning, boats in the harbor, and the sky over the Atlantic. Most of it is shot on a Canon Rebel T3i within a few miles of home, with some from trips to the U.S. Virgin Islands and Colorado. Prints are available through Fine Art America.</p></div></section>
<section class="st-sec rv"><h2>Fast facts</h2><div class="st-txt"><ul class="tally">
<li><b>Name</b><span>Kaden Jackson</span></li><li><b>Studio</b><span>The Jackson Edit</span></li><li><b>Based in</b><span>Atlantic Beach, Florida</span></li><li><b>Subjects</b><span>Coastal wildlife, marinas, pets, horizons</span></li><li><b>Website</b><span>thejacksonedit.co</span></li><li><b>Credit line</b><span>Photo: Kaden Jackson / The Jackson Edit</span></li></ul></div></section>
<section class="st-sec rv"><h2>Approved images</h2><div class="st-txt"><p>Fine to use with coverage of the work, with the credit line above.</p><ul class="press-g">{imgs}</ul></div></section>'''

    return [
        dict(file='about.html', path='/about', title='About', desc='About Kaden Jackson, a photographer in Atlantic Beach, Florida, and the cameras behind the photos.', body=about,
             ld={"@context": "https://schema.org", "@type": "AboutPage", "mainEntity": {"@id": "https://thejacksonedit.co/#kaden"}}),
        dict(file='faq.html', path='/faq', title='Questions', desc='Prints, sharing, licensing, commissions and cameras.', body=faq, ld=faq_ld),
        dict(file='licensing.html', path='/licensing', title='Using a photo', desc='How to share, credit and license photographs by Kaden Jackson.', body=lic),
        dict(file='press.html', path='/press', title='Press kit', desc='Bios, credit line and approved images for press coverage of The Jackson Edit.', body=press),
    ]

"""Words for the field notes and studio pages. Edit freely, then run tools/build.py."""
from collections import Counter
import html
e = html.escape


def L(slug, text, F):
    return f'<a class="u" href="/photo/{slug}">{text}</a>'


def notes(F):
    P = F['photos']
    return [
        dict(slug='why-the-sun-rises-here', date='2026-12-14', mins=3, photo='rays-over-the-surf',
             title='Why the sun rises in these photos, and never sets',
             title_html='Why the sun <em>rises</em> in these photos, and never sets',
             dek='Atlantic Beach faces east. That one fact shapes almost every horizon on this site.',
             body=f'''<p>Look through the horizons on this site and you'll notice something: the sun is always coming up, never going down. That's not a style choice. Atlantic Beach faces east, straight out over the Atlantic, so the only time the sun sits over the ocean is in the morning.</p>
<p>It shows in the camera data. Of the {F['dated']} photographs here with a recorded time, {F['early']} were taken before 10 am, and several of the beach pictures were made before 7:30. {L('rays-over-the-surf','Rays over the surf',F)} was 7:32 am. {L('low-tide','Low tide',F)} was 7:23. {L('dusk','Dusk',F)}, despite its name, was 7:27 in the morning.</p>
<h2>What morning light does</h2>
<p>Early light comes in low and sideways. It lights the edges of things (a gull's wing, the rim of a cloud, the shine on wet sand) and leaves the rest in shadow. It also changes fast. The window between the sun clearing the clouds and the light turning flat and white can be ten minutes.</p>
<p>That's why so many of these photographs are mostly dark with a band of gold through them. Exposing for the bright sky keeps the color in the clouds, and the beach falls into silhouette.</p>
<h2>The other side of the day</h2>
<p>Evening light still matters, just not over the water. The late-day photos here, like {L('wings-open','Wings open',F)} at 5:55 pm or {L('golden-hour-plate','Golden hour plate',F)}, use the sun coming from behind or across the subject instead of sitting in the frame.</p>'''),
        dict(slug='one-long-lens', date='2026-12-14', mins=3, photo='wings-open',
             title='Birds from a distance: working with a long lens',
             title_html='Birds from a <em>distance</em>',
             dek='Most of the bird photographs here were made from far away, on purpose.',
             body=f'''<p>Shorebirds don't pose. Walk toward a gull or an egret and it walks, then flies, away. The answer is distance: a telephoto zoom that brings the bird close without you having to be.</p>
<p>A lot of the wildlife on this site was shot that way. {L('chick-in-the-sun','Chick in the sun',F)} was taken at 195mm, about a 312mm view on the camera's smaller sensor. {L('egret-in-the-pines','Egret in the pines',F)} was at the full 200mm of a Nikon zoom. {L('wings-open','Wings open',F)} was 140mm at 1/1250 of a second, fast enough to stop every feather as the gull landed.</p>
<h2>What a long lens changes</h2>
<p>Besides reach, a long lens flattens space. Things far apart look stacked together, and the background turns into soft blur. That's why the birds in these pictures stand out so cleanly from the water behind them.</p>
<p>The same trick works on things that aren't birds. {L('beachfront-tower','Beachfront tower',F)} was shot at 145mm, which is why the building fills the frame like a wall and the person on the sand looks so small.</p>
<h2>And sometimes you just get close</h2>
<p>Then there's {L('takeoff','Takeoff',F)}: a pigeon mid-flight, shot on a 35mm lens. No zoom at all, which means it was right there. Sometimes the bird decides the distance for you.</p>'''),
        dict(slug='a-camera-from-2003', date='2026-12-14', mins=2, photo='shoreline-walk',
             title='The first photo on this site came from a 2003 camera',
             title_html='The first photo on this site came from a <em>2003</em> camera',
             dek='The Canon 10D has 6.3 megapixels. It still made the picture that opens the site.',
             body=f'''<p>The first photograph you see on the home page, {L('shoreline-walk','Shoreline walk',F)}, was made on a Canon EOS 10D. Canon released it in 2003. It records 6.3 megapixels, a fraction of what a current phone does.</p>
<p>It still works because the picture doesn't depend on resolution. It depends on the light: a low sun breaking through cloud, a couple and their dog walking the waterline, wet sand reflecting the sky. A newer camera would record more detail of the same moment, but the moment is what matters.</p>
<p>{L('light-over-the-islands','Light over the islands',F)} came from the same camera. Alongside it, the work here was made on a Canon Rebel T3i, a Nikon D3200 and an iPhone 15. None of them is new or expensive. The full list is on the <a class="u" href="/about#kit">About page</a>.</p>'''),
        dict(slug='two-days-on-the-water', date='2026-12-14', mins=2, photo='channel-marker',
             title='Two days on the water in the Virgin Islands',
             title_html='Two days on the <em>water</em>',
             dek='Five photographs from August 16 and 17, all made from a boat or a harbor.',
             body=f'''<p>Five photographs in the portfolio come from two days in the U.S. Virgin Islands in mid-August: {L('the-red-ferry','The red ferry',F)}, {L('private','Private',F)}, {L('light-over-the-islands','Light over the islands',F)}, {L('lady-venture','Lady Venture',F)} and {L('channel-marker','Channel marker',F)}.</p>
<p>Most of them were shot on a 17–40mm wide zoom set at its longest, 40mm. On water that's a useful middle ground: wide enough to keep the hills and sky in the frame, tight enough that a single boat or buoy can carry the picture.</p>
<h2>Midday, for once</h2>
<p>Midday light is usually the least interesting of the day. Over clear Caribbean water it's the opposite. {L('private','Private',F)} was shot at 12:13 pm, looking almost straight down: the high sun lights the water all the way through, and you can see the mooring line disappear below.</p>
<p>The evening frames, {L('lady-venture','Lady Venture',F)} and {L('channel-marker','Channel marker',F)}, were taken four minutes apart, at 5:31 and 5:35. Same light, two completely different pictures.</p>'''),
        dict(slug='when-color-gets-in-the-way', date='2026-12-14', mins=2, photo='low-tide',
             title='When color gets in the way',
             title_html='When color gets <em>in the way</em>',
             dek='Why some of these photographs are black and white.',
             body=f'''<p>Color is information, and sometimes it's too much of it. A blue sky, a beige building, green palms and a red umbrella all compete for attention. Take the color away and what's left is shape, light and texture.</p>
<p>That's the reason behind the black and white photographs here. In {L('low-tide','Low tide',F)}, the subject is a silhouette and its reflection on wet sand; color would only add a sky that says nothing. In {L('vacancy','Vacancy',F)}, the vintage motel sign reads as timeless once there's no color to date it. {L('beachfront-tower','Beachfront tower',F)} becomes a grid of balconies instead of a beige building against a blue sky.</p>
<p>A useful test: if the photo still works when you squint at it, the shapes are doing the work, and black and white will usually make it stronger.</p>'''),
    ]


def pages(F, order, cams):
    shot = [r for r in order if r['x']]
    lens = Counter(r['x'].get('lens') for r in shot if r['x'].get('lens'))
    cam_rows = ''.join(f'<li><b>{e(c)}</b><span>{k} photo{"s" if k != 1 else ""}</span></li>' for c, k in cams.most_common())
    lens_rows = ''.join(f'<li><b>{e(c)}</b><span>{k} photo{"s" if k != 1 else ""}</span></li>' for c, k in lens.most_common())
    fs = [r['x']['f'] for r in shot if r['x'].get('f')]
    places = Counter(r['place'] for r in order if r.get('place'))
    place_rows = ''.join(f'<li><b>{e(p)}</b><span>{k} photo{"s" if k != 1 else ""}</span></li>' for p, k in places.most_common())
    coll = Counter(r['collection'] for r in order)

    about = f'''<header class="lst-head"><p class="eyebrow">About</p><h1>Quiet light, <em>slowly</em>.</h1>
<p>I'm Kaden Jackson, a photographer based in Atlantic Beach, Florida. Most of my work happens near the water: birds along the shore, boats in the harbor, and the light that comes before and after a storm.</p></header>
<section class="st-sec rv"><h2>How I work</h2><div class="st-txt">
<p>I shoot slowly and edit lightly, and I keep coming back to the same few stretches of coast to see what has changed. A beach is a different place every morning: the tide, the clouds and the birds rearrange it overnight.</p>
<p>Atlantic Beach faces east, so my horizons are sunrises. Of the photographs here with a recorded time, {F['early']} of {F['dated']} were made before 10 am. More on that in <a class="u" href="/notes/why-the-sun-rises-here">the field notes</a>.</p>
<p>For wildlife I work from a distance with a long lens, so the birds carry on with their day. For everything else I keep it simple: one camera, one or two lenses, and patience.</p></div></section>
<section class="st-sec rv"><h2>Editing</h2><div class="st-txt">
<p>Edits are light: exposure, contrast, color and a careful crop, plus black and white when color gets in the way. Every photograph on this site is shown at the full size of its original file, never shrunk down, so what you see is what the camera recorded.</p></div></section>
<section class="st-sec rv" id="kit"><h2>The kit</h2><div class="st-txt">
<p>Nothing here needs expensive gear. These are the cameras and lenses behind the photographs on this site, counted from the photos themselves.</p>
<div class="st-cols"><div><p class="eyebrow">Cameras</p><ul class="tally">{cam_rows}</ul></div><div><p class="eyebrow">Lenses</p><ul class="tally">{lens_rows}</ul></div></div></div></section>
<section class="st-sec rv"><h2>By the numbers</h2><div class="st-txt">
<ul class="facts"><li><b>{F['n']}</b><span>photographs on the site</span></li><li><b>{len(coll)}</b><span>collections</span></li><li><b>{len(cams)}</b><span>cameras</span></li><li><b>7:23 am</b><span>earliest recorded shot</span></li><li><b>f/{min(fs):g}–f/{max(fs):g}</b><span>aperture range</span></li><li><b>1/4000</b><span>fastest shutter used</span></li></ul>
<p class="eyebrow" style="margin-top:28px">Where they were made</p><ul class="tally">{place_rows}</ul>
<p>Every photograph has its own page with the full camera settings. <a class="u" href="/photos">See the index</a>.</p></div></section>
<section class="st-sec rv"><h2>More</h2><div class="st-txt"><ul class="st-links">
<li><a href="/faq"><b>Questions</b><span>Prints, sharing, commissions and more</span></a></li>
<li><a href="/licensing"><b>Using a photo</b><span>Sharing, licensing and credit</span></a></li>
<li><a href="/press"><b>Press kit</b><span>Bios, credit line and approved images</span></a></li>
<li><a href="/notes/"><b>Field notes</b><span>Stories from behind the camera</span></a></li></ul></div></section>'''

    faq_items = [
        ('Can I buy a print?', f'Yes. Prints of selected work are available through <a class="u" href="https://fineartamerica.com/profiles/kaden-jackson" target="_blank" rel="noopener">Fine Art America</a>, which handles printing, framing and shipping. If a photograph you like isn\'t listed there, <a class="u" href="/contact">ask</a>.'),
        ('Where are these photographs taken?', 'Mostly in and around Atlantic Beach and Jacksonville, Florida, with a set from the U.S. Virgin Islands and a few from Colorado. Each photo page lists the area. Exact spots are left off on purpose, to protect the wildlife and the people in the pictures.'),
        ('What camera do you use?', 'Mostly a Canon EOS Rebel T3i with a 17–40mm wide zoom and a telephoto zoom for birds. The full list, counted from the photographs themselves, is on the <a class="u" href="/about#kit">About page</a>, and every photo page shows its exact settings.'),
        ('Can I share a photo on social media?', 'Personal, non-commercial sharing is welcome as long as you credit <b>Kaden Jackson / The Jackson Edit</b>, link back to this site, and don\'t crop, filter or alter the photo. See <a class="u" href="/licensing">Using a photo</a> for details.'),
        ('Can I use a photo for my business, website or publication?', 'Yes, with a license. Send a note through the <a class="u" href="/contact">contact page</a> with the photo, where it will be used and for how long, and I\'ll reply with terms.'),
        ('Do you take commissions?', 'I\'m open to collaborations and commissions that fit the work here: coastal, wildlife, marina and pet portraits. <a class="u" href="/contact">Get in touch</a> with what you have in mind.'),
        ('Why do the photos take a moment to load?', 'Every photograph is shown at the full size of its original file, often 10 to 18 megapixels, so it stays sharp on large and high-resolution screens. On a slower connection that can take a second.'),
        ('Can I copy a color from a photo?', 'Yes. Every photo page has a palette of the colors that make up the image. Tap a color to copy its hex code.'),
    ]
    faq_ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": __import__('re').sub('<[^>]+>', '', a)}} for q, a in faq_items]}
    faq = '<header class="lst-head"><p class="eyebrow">Questions</p><h1>Good <em>questions</em>.</h1><p>The things people ask most about the photographs, prints and using the work.</p></header><div class="faq">' + ''.join(
        f'<details class="rv"><summary>{q}</summary><div><p>{a}</p></div></details>' for q, a in faq_items) + '</div>'

    lic = '''<header class="lst-head"><p class="eyebrow">Using a photo</p><h1>Sharing &amp; <em>licensing</em>.</h1>
<p>All photographs on this site are © Kaden Jackson and protected by copyright. Here's what's welcome, what needs a license, and how to ask.</p></header>
<section class="st-sec rv"><h2>Welcome, with credit</h2><div class="st-txt"><ul class="ticks">
<li>Sharing a photo on your personal social media, with credit and a link back.</li>
<li>Linking to any page on this site.</li>
<li>Using a photo as your own phone or desktop wallpaper.</li>
<li>Writing about the work, with a small image and a link.</li></ul>
<p>Credit line: <b>Photo: Kaden Jackson / The Jackson Edit</b>, linked to <a class="u" href="/">thejacksonedit.co</a>.</p></div></section>
<section class="st-sec rv"><h2>Needs a license</h2><div class="st-txt"><ul class="ticks no">
<li>Any commercial use: ads, products, merchandise, packaging, business websites or social accounts.</li>
<li>Editorial use in a publication, print or online.</li>
<li>Printing a photo yourself, for sale or display. <a class="u" href="https://fineartamerica.com/profiles/kaden-jackson" target="_blank" rel="noopener">Official prints are here</a>.</li>
<li>Editing, cropping, filtering or combining a photo with other work.</li>
<li>Using any photo to train, prompt or fine-tune an AI model.</li></ul></div></section>
<section class="st-sec rv"><h2>How to ask</h2><div class="st-txt">
<p>Send a note through the <a class="u" href="/contact">contact page</a> with:</p>
<ol class="steps"><li>The photograph (a link to its page is perfect)</li><li>Where and how it will be used</li><li>How long, and in which countries</li><li>The size, if it's going in print</li></ol>
<p>I'll reply with terms and a price. Full-resolution files are delivered once the license is agreed.</p></div></section>'''

    picks = [r for r in order if r['set'] == 'portfolio'][:6]
    imgs = ''.join(f'<li><a href="{r["url"]}"><span class="ph" style="aspect-ratio:{r["w"]}/{r["h"]}"><img src="{r["src"]}" alt="{e(r["alt"])}" loading="lazy" decoding="async"></span><b>{e(r["title"])}</b><i>{r["w"]:,} × {r["h"]:,} px</i></a></li>' for r in picks)
    press = f'''<header class="lst-head"><p class="eyebrow">Press kit</p><h1>For <em>press</em> &amp; partners.</h1>
<p>Bios, a credit line and approved images for writing about the work. For interviews, full-resolution files or anything else, use the <a class="u" href="/contact">contact page</a>.</p></header>
<section class="st-sec rv"><h2>Short bio</h2><div class="st-txt"><p class="quote">Kaden Jackson is a fine art photographer based in Atlantic Beach, Florida, photographing coastal wildlife, marinas and the light over the Atlantic.</p></div></section>
<section class="st-sec rv"><h2>Long bio</h2><div class="st-txt"><p class="quote">Kaden Jackson is a fine art photographer based in Atlantic Beach, Florida. The work, published as The Jackson Edit, follows the coast at the edges of the day: shorebirds at first light, boats at rest in the harbor, and the light that comes before and after a storm. Kaden shoots slowly and edits lightly, returning to the same stretches of shoreline to see what has changed. Prints of selected work are available through Fine Art America.</p></div></section>
<section class="st-sec rv"><h2>Fast facts</h2><div class="st-txt"><ul class="tally">
<li><b>Name</b><span>Kaden Jackson</span></li><li><b>Studio</b><span>The Jackson Edit</span></li><li><b>Based in</b><span>Atlantic Beach, Florida</span></li><li><b>Subjects</b><span>Coastal wildlife, marinas, pets, horizons</span></li><li><b>Website</b><span>thejacksonedit.co</span></li><li><b>Credit line</b><span>Photo: Kaden Jackson / The Jackson Edit</span></li></ul></div></section>
<section class="st-sec rv"><h2>Approved images</h2><div class="st-txt"><p>These may be used to accompany coverage of the work, with the credit line above. Tap one for its story and details.</p><ul class="press-g">{imgs}</ul></div></section>'''

    return [
        dict(file='about.html', path='/about', title='About', desc='Kaden Jackson is a fine art photographer in Atlantic Beach, Florida. How he works, how he edits, and the cameras behind the photographs.', body=about,
             ld={"@context": "https://schema.org", "@type": "AboutPage", "mainEntity": {"@id": "https://thejacksonedit.co/#kaden"}}),
        dict(file='faq.html', path='/faq', title='Questions', desc='Answers about prints, sharing, licensing, commissions and the cameras behind The Jackson Edit.', body=faq, ld=faq_ld),
        dict(file='licensing.html', path='/licensing', title='Using a photo', desc='How to share, credit and license photographs by Kaden Jackson.', body=lic),
        dict(file='press.html', path='/press', title='Press kit', desc='Bios, credit line and approved images for press coverage of The Jackson Edit.', body=press),
    ]

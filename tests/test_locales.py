"""Static checks for language links, public routes, sharing images and invitations."""
from html.parser import HTMLParser
from pathlib import Path
import unittest
from urllib.parse import urlparse
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
LANGS = ('de', 'en', 'fr', 'es')
PUBLIC = ('', 'knowi/', 'talumi/', 'privacy/', 'terms/', 'imprint/', 'account-deletion/', 'support/')
PRIVATE = ('knowi/invite/', 'talumi/invite/', 'knowi/gruppe/', 'talumi/gruppe/', 'knowi/oeffnen/', 'talumi/join/')
HOST = 'https://jm-apps.de'


def route(lang, path):
    return ('/' if lang == 'de' and path else f'/{lang}/') + path


class Markup(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.tags = []
        self.feed((ROOT / path[1:] / 'index.html').read_text())

    def handle_starttag(self, name, attrs):
        self.tags.append((name, dict(attrs)))

    def get(self, tag, **criteria):
        return [a for t,a in self.tags if t == tag and all(a.get(k)==v for k,v in criteria.items())]


class Languages(unittest.TestCase):
    def test_sitemap(self):
        tree = ET.parse(ROOT / 'sitemap.xml')
        paths = {urlparse(x.text).path for x in tree.findall('.//{*}loc')}
        self.assertEqual(paths, {'/'} | {route(lang,r) for lang in LANGS for r in PUBLIC})
        self.assertEqual(Markup('/').get('html')[0]['data-entry'], 'neutral')

    def test_all_equivalent_pages(self):
        for r in PUBLIC + PRIVATE:
            links = {lang:route(lang,r) for lang in LANGS}
            for lang, path in links.items():
                with self.subTest(path=path):
                    page = Markup(path)
                    self.assertTrue(page.get('html',lang=lang,**{'data-entry':'direct'}))
                    self.assertEqual(page.get('link',rel='canonical')[0]['href'], HOST+path)
                    self.assertEqual({a['data-language']:a['href'] for a in page.get('a') if 'data-language' in a},links)
                    alt = {a['hreflang']:a['href'] for a in page.get('link',rel='alternate')}
                    for code, dest in links.items():
                        self.assertEqual(alt[code],HOST+dest)
                    self.assertIn('x-default',alt)
                    image = page.get('meta',property='og:image')[0]['content']
                    self.assertTrue(image.startswith(HOST+'/assets/locales/'+lang+'/'))
                    self.assertTrue((ROOT / image[len(HOST)+1:]).is_file())
                    if r in PRIVATE:
                        self.assertIn('noindex',page.get('meta',name='robots')[0]['content'])
                        self.assertTrue(page.get('meta',name='referrer',content='no-referrer'))
                    if r in ('knowi/', 'talumi/'):
                        self.assertTrue(page.get('p',**{'class':'jm-available'}))
                        self.assertTrue(page.get('a',href='https://play.google.com/store/apps/details?id=de.jmapps.'+r[:-1]+'&hl='+lang))
                    for img in page.get('img'):
                        self.assertIn('alt',img)
                        if '/locales/' in img['src']:
                            self.assertIn('/'+lang+'/',img['src'])

    def test_header_language_and_imprint(self):
        for lang in LANGS:
            imprint = route(lang, 'imprint/')
            for r in PUBLIC + PRIVATE:
                with self.subTest(lang=lang, path=r):
                    page = Markup(route(lang, r))
                    chooser = page.get('details', **{'class': 'jm-languages'})
                    self.assertEqual(len(chooser), 1)
                    current = [a.get('data-language') for a in page.get('a')
                               if a.get('data-language') and a.get('aria-current') == 'page']
                    self.assertEqual(current, [lang])
                    if r in ('', 'knowi/', 'talumi/'):
                        self.assertTrue(page.get('a', href=imprint))
            text = (ROOT / imprint[1:] / 'index.html').read_text()
            self.assertEqual(text.count('DE479446962'), 1)
            self.assertIn('27a', text)
            self.assertIn('UStG', text)

    def test_native_app_galleries(self):
        for app in ('knowi', 'talumi'):
            seen = set()
            for lang in LANGS:
                with self.subTest(app=app, lang=lang):
                    page = Markup(route(lang, app + '/'))
                    shots = [img for img in page.get('img') if '/assets/locales/' in img['src']]
                    self.assertEqual(len(shots), 3)
                    for i, img in enumerate(shots, start=1):
                        src = f'/assets/locales/{lang}/{app}-{i}.jpg'
                        self.assertEqual(img['src'], src)
                        self.assertEqual(len(page.get('a', href=src)), 1)
                        self.assertEqual((img['width'], img['height']), ('1320', '2868'))
                        self.assertTrue(img['alt'].startswith(app.upper() + ' · '))
                        self.assertNotIn(img['alt'], seen)
                        seen.add(img['alt'])
                        self.assertTrue((ROOT / src.lstrip('/')).is_file())

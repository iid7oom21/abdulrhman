"""Regression controls for the same Ink Nights checks used in the browser journey."""
import importlib.util
from pathlib import Path
from types import SimpleNamespace
import unittest
from unittest.mock import patch
from urllib.parse import urlsplit

spec = importlib.util.spec_from_file_location('ink_smoke', Path(__file__).with_name('ink-smoke.py'))
ink = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ink)

HOME = 'https://example.test/abdulrhman/raven/'
PROGRAMME = HOME + 'late-night/ink-studio.html?lang=en'


class ProgrammeTests(unittest.TestCase):
    def setUp(self):
        self.cards = [(room, f'ink-{room}.html?lang=en') for room in sorted(ink.APPROVED_ROOMS)]

    def test_all_reviewed_cards_resolve_under_project_prefix(self):
        routes = ink.approved_routes(self.cards, PROGRAMME)
        self.assertEqual(len(routes), 10)
        self.assertEqual(routes['courier'], HOME + 'late-night/ink-courier.html?lang=en')

    def test_missing_duplicate_unknown_wrong_page_and_wrong_origin(self):
        for label, cards in (
            ('Missing Ink', self.cards[:-1]),
            ('Duplicate', self.cards + self.cards[:1]),
            ('Unapproved', self.cards[:-1] + [('unreviewed', 'ink-unreviewed.html')]),
            ('Wrong page', [('cut', 'ink-courier.html')] + [(k, v) for k, v in self.cards if k != 'cut']),
            ('Wrong page', [('cut', 'https://elsewhere.test/ink-cut.html')] + [(k, v) for k, v in self.cards if k != 'cut']),
            ('Missing page link', [('cut', None)] + [(k, v) for k, v in self.cards if k != 'cut']),
        ):
            with self.subTest(label=label, cards=cards), self.assertRaisesRegex(ValueError, label):
                ink.approved_routes(cards, PROGRAMME)

    def test_pinned_check_rejects_missing_or_swapped_html_even_when_link_is_right(self):
        pin = 'a' * 40
        def bytes_for(name):
            return f'pinned public bytes for {name}'.encode()

        for status, returned_file in ((404, 'ink-courier.html'), (200, 'ink-camera.html')):
            def serve(url, timeout):
                path = urlsplit(url).path.split('late-night/')[1]
                selected = path == 'ink-courier.html'
                return SimpleNamespace(ok=status == 200 or not selected, status=status if selected else 200,
                                       body=lambda: bytes_for(returned_file if selected else path), dispose=lambda: None)

            options = SimpleNamespace(verify_commit=pin, home=HOME)
            with self.subTest(status=status), patch.object(ink, 'args', options, create=True), \
                    patch.dict(ink.os.environ, {'GITHUB_ACTIONS': 'false'}), \
                    patch.object(ink.subprocess, 'check_output', side_effect=lambda argv, cwd: bytes_for(argv[-1].split('late-night/')[1])), \
                    self.assertRaisesRegex(ValueError, 'ink-courier.html differs'):
                ink.verify_folio_files(SimpleNamespace(get=serve))


if __name__ == '__main__':
    unittest.main()

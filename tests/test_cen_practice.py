from collections import Counter
from html.parser import HTMLParser

from api.index import app, CEN_MODULE, get_quiz_info, load_cen_questions


class DomainCards(HTMLParser):
    def __init__(self):
        super().__init__()
        self.counts = {}

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if 'data-category' in attrs and 'data-count' in attrs:
            self.counts[attrs['data-category']] = int(attrs['data-count'])


def test_cen_bank_preserves_numbering_and_keyed_answer_text():
    questions = load_cen_questions()
    assert len(questions) == 1000
    for number, q in enumerate(questions, 1):
        assert q['id'] == f'CEN-{number:04d}'
        assert q['type'] == 'single_select'
        assert len(q['options']) == len(set(q['options'])) == 4
        assert len(q['correct']) == 1 and q['correct'][0] in list('ABCD')
        assert q['options']['ABCD'.index(q['correct'][0])] == q['answer']
        assert q['stem'] and q['category'] and q['rationale']
    assert get_quiz_info('Nursing_Certifications', CEN_MODULE)['count'] == len(questions)


def test_cen_landing_counts_and_offline_quiz_page():
    client = app.test_client()
    landing = client.get('/category/Nursing_Certifications/CEN')
    assert landing.status_code == 200
    cards = DomainCards()
    cards.feed(landing.get_data(as_text=True))
    counts = Counter(q['category'] for q in load_cen_questions())
    assert len(counts) == 11
    assert cards.counts == counts

    # A single cached response must cover every domain, length and filter.
    path = '/quiz/Nursing_Certifications/' + CEN_MODULE
    canonical = client.get(path)
    focused = client.get(path, query_string={
        'domain': 'Professional Issues', 'quiz_length': 10, 'autostart': 'true',
    })
    assert canonical.status_code == focused.status_code == 200
    assert canonical.data == focused.data
    assert b'CEN-1000' in canonical.data

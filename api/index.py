# api/index.py

import os
import json
import re
from functools import lru_cache
from hashlib import sha256
from math import isfinite
from flask import Flask, render_template, request, jsonify, redirect, url_for, send_from_directory, send_file
from pathlib import Path
from urllib.parse import unquote
from collections import Counter, OrderedDict
from io import BytesIO

app = Flask(__name__, template_folder='../templates', static_folder='../static')

# Get the base directory
BASE_DIR = Path(__file__).parent.parent
MODULES_DIR = BASE_DIR / 'modules'
CEN_MODULE = 'CEN_Question_Bank'
ACT_PROTOCOL_MANIFEST = BASE_DIR / 'static/data/act-protocols.json'
ACT_PROTOCOL_SEARCH_INDEX = BASE_DIR / 'static/data/act-protocol-search.json'


def resolve_act_protocol_pdf(web_path):
    decoded = unquote(web_path or '')
    if not decoded.startswith('/static/protocols/act/') or not decoded.lower().endswith('.pdf'):
        return None
    candidate = (BASE_DIR / decoded.lstrip('/')).resolve()
    allowed_root = (BASE_DIR / 'static/protocols/act').resolve()
    if allowed_root not in candidate.parents or not candidate.is_file():
        return None
    return candidate


@lru_cache(maxsize=2)
def load_act_protocol_text(index_path, modified_ns, size):
    records = json.loads(index_path.read_text(encoding='utf-8'))
    return {
        (record['file'], record['pdfVersion']): [
            {'page': page['page'], 'text': page['text']} for page in record['pages']
        ]
        for record in records if record.get('pdfVersion') and record.get('pages')
    }


# Category metadata
CATEGORY_METADATA = {
    'Adult_Health': {
        'display_name': 'Adult Health',
        'icon': '🏥',
        'image': '/images/Adult_Health.png',
        'description': 'Adult health nursing concepts and clinical care'
    },
    'NCLEX': {
        'display_name': 'NCLEX',
        'icon': '📋',
        'image': '/images/Nursing_Nclex_Exam_Prep_Image.png',
        'description': 'The Comprehensive Quiz 1, 2, and 3 are questions gathered from NCLEX Exit Exam and NCLEX Comprehensive study guides'
    },
    'Lab_Values': {
        'display_name': 'Laboratory Values',
        'icon': '🧪',
        'image': '/images/Nursing_Lab_Values.png',
        'description': 'Master critical laboratory values for NCLEX exams'
    },
    'Patient_Care_Management': {
        'display_name': 'Patient Care Management',
        'icon': '👥',
        'image': '/images/Nursing_Leadership_Image.png',
        'description': 'Patient care management and nursing leadership'
    },
    'Pharmacology': {
        'display_name': 'Pharmacology',
        'icon': '💊',
        'image': '/images/Nursing_Pharmacology_Image.png',
        'description': 'Comprehensive pharmacology study materials'
    },
    'Nursing_Certifications': {
        'display_name': 'Nursing Certifications',
        'icon': '🏆',
        'image': '/images/Nursing_Advanced_Certifications.png',
        'description': 'CCRN, CFRN, and CEN certification prep'
    }
}

# NCLEX-RN Test Plan Categories with weights
NCLEX_CATEGORIES = {
    'Management of Care': 0.18,
    'Safety and Infection Control': 0.13,
    'Health Promotion and Maintenance': 0.09,
    'Psychosocial Integrity': 0.09,
    'Basic Care and Comfort': 0.09,
    'Pharmacological and Parenteral Therapies': 0.16,
    'Reduction of Risk Potential': 0.12,
    'Physiological Adaptation': 0.14
}

# CFRN Exam Content Categories - ordered by BCEN Examination Content Outline
CFRN_CATEGORIES = [
    'General Principles of Flight Transport Nursing Practice; Transport Physiology',
    'General Principles of Flight Transport Nursing Practice; Scene Operations Management',
    'General Principles of Flight Transport Nursing Practice; Communications',
    'General Principles of Flight Transport Nursing Practice; Safety and Survival',
    'General Principles of Flight Transport Nursing Practice; Disaster Management',
    'General Principles of Flight Transport Nursing Practice; Professional Issues',
    'General Principles of Flight Transport Nursing Practice; Systems Management',
    'Resuscitation Principles; Principles of Assessment and Patient Preparation',
    'Resuscitation Principles; Airway',
    'Resuscitation Principles; Mechanical Ventilation',
    'Resuscitation Principles; Perfusion',
    'Trauma; Principles of Management',
    'Trauma; Neurologic',
    'Trauma; Thoracic',
    'Trauma; Abdominal',
    'Trauma; Musculoskeletal',
    'Trauma; Burn',
    'Trauma; Maxillofacial and Neck',
    'Medical Emergencies; Neurologic',
    'Medical Emergencies; Cardiovascular',
    'Medical Emergencies; Pulmonary',
    'Medical Emergencies; Abdominal',
    'Medical Emergencies; Electrolyte Disturbances',
    'Medical Emergencies; Metabolic and Endocrine',
    'Medical Emergencies; Hematology',
    'Medical Emergencies; Renal',
    'Medical Emergencies; Infectious and Communicable Diseases',
    'Medical Emergencies; Environmental and Toxicological Emergencies',
    'Special Populations; Obstetrical Patients',
    'Special Populations; Neonatal / Pediatric',
    'Special Populations; Geriatric',
    'Special Populations; Bariatric',
]

CFRN_DOMAINS = [
    'General Principles of Flight Transport Nursing Practice',
    'Resuscitation Principles',
    'Trauma',
    'Medical Emergencies',
    'Special Populations',
]

CFRN_DOMAIN_FILES = {
    'General Principles of Flight Transport Nursing Practice':
        'CFRN_General_Principles_of_Flight_Transport_Nursing_Practice.json',
    'Resuscitation Principles':
        'CFRN_Resuscitation_Principles.json',
    'Trauma':
        'CFRN_Trauma.json',
    'Medical Emergencies':
        'CFRN_Medical_Emergencies.json',
    'Special Populations':
        'CFRN_Special_Populations.json',
}

CCRN_CATEGORIES = [
    'Cardiovascular',
    'Endocrine',
    'Gastrointestinal/Hepatic',
    'Hematologic/Immunologic',
    'Infection/Sepsis',
    'Neurological',
    "Obstetric/Women's Health",
    'Professional Practice/Nursing',
    'Pulmonary/Respiratory',
    'Renal/Urinary',
    'Trauma/Shock',
    'Vascular'
]

ADULT_HEALTH_MODULES = {
    1: {
        'name': 'Tissue Integrity & Safety',
        'filters': [
            {'book': 'Ignatavicus Medical-Surgical Nursing', 'chapters': ['01', '04', '10', '20', '21']},
            {'book': 'Giddens Concepts for Nursing Practice', 'chapters': ['26', '45']},
            {'book': 'McCuistion Pharmacology', 'chapters': ['09', '14']}
        ]
    },
    2: {
        'name': 'Perfusion',
        'filters': [
            {'book': 'Ignatavicus Medical-Surgical Nursing', 'chapters': ['27', '28', '29', '31']},
            {'book': 'Giddens Concepts for Nursing Practice', 'chapters': ['18']},
            {'book': 'McCuistion Pharmacology', 'chapters': ['40', '41', '43', '44', '58']}
        ]
    },
    3: {
        'name': 'Immunity & Infection',
        'filters': [
            {'book': 'Ignatavicus Medical-Surgical Nursing', 'chapters': ['03', '16', '17', '19']},
            {'book': 'Giddens Concepts for Nursing Practice', 'chapters': ['22', '24']},
            {'book': 'McCuistion Pharmacology', 'chapters': ['26', '30', '32', '34']}
        ]
    },
    4: {
        'name': 'Intracranial Regulation & Palliative Care',
        'filters': [
            {'book': 'Ignatavicus Medical-Surgical Nursing', 'chapters': ['08', '38']},
            {'book': 'Giddens Concepts for Nursing Practice', 'chapters': ['13', '51']},
            {'book': 'McCuistion Pharmacology', 'chapters': ['28', '38']}
        ]
    },
    5: {
        'name': 'Elimination',
        'filters': [
            {'book': 'Ignatavicus Medical-Surgical Nursing', 'chapters': ['57', '59', '60']},
            {'book': 'Giddens Concepts for Nursing Practice', 'chapters': ['17']},
            {'book': 'McCuistion Pharmacology', 'chapters': ['12']}
        ]
    }
}

# ==================== QUESTION COUNT HELPERS ====================

_QNUM_RE = re.compile(r'^Q\d+$')


def get_valid_question_count(json_path):
    if not json_path.exists():
        return 0
    try:
        with open(json_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        questions = data if isinstance(data, list) else data.get('questions', [])
        valid = [q for q in questions if _QNUM_RE.match(str(q.get('id', '')))]
        return len(valid) if valid else len(questions)
    except Exception as e:
        print(f"[get_valid_question_count] Error reading {json_path}: {e}")
        return 0


def get_cfrn_valid_count():
    total = 0
    for domain, filename in CFRN_DOMAIN_FILES.items():
        path = MODULES_DIR / 'Nursing_Certifications' / filename
        total += get_valid_question_count(path)
    if total == 0:
        fallback = MODULES_DIR / 'Nursing_Certifications' / 'CFRN_Question_Bank.json'
        total = get_valid_question_count(fallback)
    return total


def get_ccrn_valid_count():
    path = MODULES_DIR / 'Nursing_Certifications' / 'CCRN_Comprehensive.json'
    return get_valid_question_count(path)


# ==================== EXISTING HELPERS ====================

def get_categories():
    if not MODULES_DIR.exists():
        return []
    try:
        return sorted([d.name for d in MODULES_DIR.iterdir()
                      if d.is_dir() and not d.name.startswith('.')])
    except Exception as e:
        print(f"Error reading categories: {e}")
        return []


def get_modules_in_category(category):
    category_path = MODULES_DIR / category
    if not category_path.exists():
        return []
    try:
        modules = []
        for file in sorted(category_path.glob('*.json')):
            modules.append(file.stem)
        return modules
    except Exception as e:
        print(f"Error reading modules: {e}")
        return []


def get_quiz_info(category, module):
    module_path = MODULES_DIR / category / f'{module}.json'
    if not module_path.exists():
        return None
    try:
        with open(module_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        if isinstance(data, list):
            data = {'questions': data}
        is_fill_blank = 'Fill_In_The_Blank' in module
        return {
            'name': module,
            'type': 'fill-in-the-blank' if is_fill_blank else 'multiple-choice',
            'count': len(data.get('questions', [])),
            'description': data.get('description', '')
        }
    except Exception as e:
        print(f"Error reading {module_path}: {e}")
        return None


def get_category_quizzes(category):
    modules = get_modules_in_category(category)
    quizzes = {'multiple-choice': [], 'fill-in-the-blank': []}
    for module in modules:
        info = get_quiz_info(category, module)
        if info:
            quizzes[info['type']].append(info)
    return quizzes


def load_nclex_master_questions():
    master_path = MODULES_DIR / 'NCLEX' / 'NCLEX_Comprehensive_Master_Categorized.json'
    if not master_path.exists():
        return []
    try:
        with open(master_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        return data.get('questions', [])
    except Exception as e:
        print(f"Error loading NCLEX master questions: {e}")
        return []


def get_nclex_category_stats():
    questions = load_nclex_master_questions()
    stats = {}
    for cat in NCLEX_CATEGORIES.keys():
        count = sum(1 for q in questions if q.get('category') == cat)
        stats[cat] = {
            'count': count,
            'weight': NCLEX_CATEGORIES[cat],
            'weight_pct': int(NCLEX_CATEGORIES[cat] * 100)
        }
    return stats


def _load_questions_from_file(path):
    if not path.exists():
        return []
    try:
        with open(path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        if isinstance(data, list):
            return data
        return data.get('questions', [])
    except Exception as e:
        print(f"[_load_questions_from_file] Error reading {path}: {e}")
        return []


def load_cfrn_domain_questions(domain_name):
    filename = CFRN_DOMAIN_FILES.get(domain_name)
    if filename:
        path = MODULES_DIR / 'Nursing_Certifications' / filename
        if path.exists():
            questions = _load_questions_from_file(path)
            print(f"[CFRN] Loaded {len(questions)} questions from {filename}")
            return questions
        else:
            print(f"[CFRN] Domain file not found: {filename} - falling back to combined bank")

    all_questions = _load_cfrn_legacy()
    filtered = [
        q for q in all_questions
        if q.get('category', '').startswith(domain_name + ';') or
           q.get('category', '') == domain_name
    ]
    print(f"[CFRN] Fallback: {len(filtered)} questions for domain '{domain_name}'")
    return filtered


def _load_cfrn_legacy():
    path = MODULES_DIR / 'Nursing_Certifications' / 'CFRN_Question_Bank.json'
    questions = _load_questions_from_file(path)
    print(f"[CFRN] Legacy bank loaded: {len(questions)} questions")
    return questions


def load_cfrn_questions():
    all_questions = []
    for domain, filename in CFRN_DOMAIN_FILES.items():
        path = MODULES_DIR / 'Nursing_Certifications' / filename
        if not path.exists():
            print(f"[CFRN] Domain file not found, skipping: {filename}")
            continue
        questions = _load_questions_from_file(path)
        all_questions.extend(questions)
        print(f"[CFRN] Merged {len(questions)} questions from {filename}")

    if not all_questions:
        print("[CFRN] No domain files found - falling back to CFRN_Question_Bank.json")
        all_questions = _load_cfrn_legacy()

    print(f"[CFRN] Total questions loaded: {len(all_questions)}")
    return all_questions


def get_cfrn_category_stats():
    questions = load_cfrn_questions()
    stats = OrderedDict()
    for cat in CFRN_CATEGORIES:
        count = sum(1 for q in questions if q.get('category') == cat)
        stats[cat] = count
    return stats


def get_cfrn_domain_totals():
    domain_totals = OrderedDict()
    for domain in CFRN_DOMAINS:
        questions = load_cfrn_domain_questions(domain)
        domain_totals[domain] = len(questions)
    grand_total = get_cfrn_valid_count()
    return domain_totals, grand_total


def load_ccrn_comprehensive_questions():
    path = MODULES_DIR / 'Nursing_Certifications' / 'CCRN_Comprehensive.json'
    return _load_questions_from_file(path)


def load_cen_questions():
    return _load_questions_from_file(MODULES_DIR / 'Nursing_Certifications' / f'{CEN_MODULE}.json')


def get_ccrn_category_stats():
    questions = load_ccrn_comprehensive_questions()
    stats = {}
    for cat in CCRN_CATEGORIES:
        count = sum(1 for q in questions if q.get('category') == cat)
        stats[cat] = count
    return stats


def load_adult_health_questions():
    adult_health_path = MODULES_DIR / 'Adult_Health' / 'Adult_Health.json'
    if not adult_health_path.exists():
        print(f"[Adult Health] File not found: {adult_health_path}")
        return []
    try:
        with open(adult_health_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        return data.get('questions', [])
    except Exception as e:
        print(f"Error loading Adult Health questions: {e}")
        return []


def extract_chapter_number(category_str):
    if not category_str:
        return None
    match = re.match(r'^(?:Chapter|Concept)\s+(\d+)', category_str, re.IGNORECASE)
    if match:
        return match.group(1).zfill(2)
    return None


def filter_adult_health_questions(questions, module_num):
    if module_num not in ADULT_HEALTH_MODULES:
        return []
    module_def = ADULT_HEALTH_MODULES[module_num]
    filters = module_def['filters']
    filtered = []
    for q in questions:
        q_book = q.get('book', '')
        q_category = q.get('category', '')
        q_chapter = extract_chapter_number(q_category)
        for f in filters:
            if q_book == f['book']:
                for ch in f['chapters']:
                    if q_chapter == ch or q_chapter == ch.zfill(2) or q_chapter == ch.lstrip('0'):
                        filtered.append(q)
                        break
                else:
                    continue
                break
    return filtered


def get_adult_health_module_stats():
    questions = load_adult_health_questions()
    stats = {}
    for module_num, module_def in ADULT_HEALTH_MODULES.items():
        filtered = filter_adult_health_questions(questions, module_num)
        stats[module_num] = {
            'name': module_def['name'],
            'count': len(filtered)
        }
    return stats


# ==================== ROUTES ====================

@app.route('/api/pwa-version')
def pwa_version():
    """Return a deployment identifier so installed PWAs can detect new releases."""
    version = (
        os.environ.get('VERCEL_DEPLOYMENT_ID')
        or os.environ.get('VERCEL_GIT_COMMIT_SHA')
        or 'development'
    )
    response = jsonify({'version': version})
    response.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
    return response

@app.route('/service-worker.js')
def service_worker():
    response = send_from_directory(app.static_folder, 'service-worker.js')
    response.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
    response.headers['Service-Worker-Allowed'] = '/'
    return response


@app.route('/')
def home():
    try:
        return render_template('home.html')
    except Exception as e:
        print(f"Error in home route: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/nurse-study-hub')
def nurse_study_hub():
    try:
        categories = get_categories()
        return render_template('nurse-study-hub.html', categories=categories)
    except Exception as e:
        print(f"Error in nurse_study_hub route: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/act-protocols')
def act_protocols():
    try:
        return render_template('act-protocols.html')
    except Exception as e:
        print(f"Error in act_protocols route: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/act-protocols/dose-calculator')
def act_dose_calculator():
    try:
        return render_template('act-dose-calculator.html')
    except Exception as e:
        print(f"Error in act_dose_calculator route: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/act-protocols/oxygen-calculator')
def act_oxygen_calculator():
    try:
        return render_template('act-oxygen-calculator.html')
    except Exception as exc:
        print(f"Error in act_oxygen_calculator route: {exc}")
        return jsonify({'error': str(exc)}), 500


@app.route('/act-protocols/viewer')
def act_protocol_viewer():
    try:
        return render_template('act-protocol-viewer.html')
    except Exception as e:
        print(f"Error in act_protocol_viewer route: {e}")
        return jsonify({'error': str(e)}), 500


class ActProtocolPdfError(Exception):
    def __init__(self, message, status):
        super().__init__(message)
        self.status = status


@app.errorhandler(ActProtocolPdfError)
def act_protocol_pdf_error(error):
    response = jsonify({'success': False, 'error': str(error)})
    response.headers['Cache-Control'] = 'no-store'
    return response, error.status


def read_requested_act_protocol_pdf():
    requested_file = request.args.get('file', '')
    if not requested_file:
        raise ActProtocolPdfError('Missing ACT protocol PDF file parameter.', 400)
    pdf_path = resolve_act_protocol_pdf(requested_file)
    if not pdf_path:
        raise ActProtocolPdfError('Invalid ACT protocol PDF path.', 404)
    try:
        content = pdf_path.read_bytes()
    except OSError as exc:
        app.logger.exception('Could not read ACT protocol PDF')
        raise ActProtocolPdfError('Unable to read ACT protocol PDF.', 500) from exc
    version = sha256(content).hexdigest()
    requested_version = request.args.get('version')
    if requested_version is not None and requested_version != version:
        raise ActProtocolPdfError('This ACT protocol PDF version is no longer served.', 409)
    return pdf_path, content, version


def act_protocol_version_response(response, version):
    response.headers['X-ACT-PDF-Version'] = version
    response.headers['Cache-Control'] = (
        'public, max-age=604800, immutable' if request.args.get('version') else 'no-store'
    )
    return response


@app.route('/act-protocols/versions')
def act_protocol_versions():
    try:
        manifest = json.loads(ACT_PROTOCOL_MANIFEST.read_text(encoding='utf-8'))
        documents = []
        for protocol in manifest:
            file = protocol['file']
            path = resolve_act_protocol_pdf(file)
            if path is None:
                raise OSError(f'Missing ACT protocol PDF: {file}')
            with path.open('rb') as pdf:
                version = sha256()
                size = 0
                for block in iter(lambda: pdf.read(128 * 1024), b''):
                    version.update(block)
                    size += len(block)
            documents.append({'id': protocol['id'], 'file': file, 'version': version.hexdigest(), 'size': size})
    except (OSError, ValueError, KeyError) as exc:
        app.logger.exception('Could not list ACT protocol PDF versions')
        raise ActProtocolPdfError('Unable to check ACT protocol PDF versions.', 503) from exc
    response = jsonify({'documents': documents})
    response.headers['Cache-Control'] = 'no-store'
    return response


@app.route('/act-protocols/pdf-info')
def act_protocol_pdf_info():
    _, content, version = read_requested_act_protocol_pdf()
    try:
        import fitz
        with fitz.open(stream=content, filetype='pdf') as doc:
            dimensions = [{'width': page.rect.width, 'height': page.rect.height} for page in doc]
            response = jsonify({
                'success': True,
                'page_count': doc.page_count,
                'pageCount': doc.page_count,
                'dimensions': dimensions,
                'version': version,
            })
    except Exception as exc:
        app.logger.exception('Could not read ACT protocol PDF metadata')
        raise ActProtocolPdfError('Unable to read ACT protocol PDF.', 500) from exc
    return act_protocol_version_response(response, version)


@app.route('/act-protocols/pdf-file')
def act_protocol_pdf_file():
    pdf_path, content, version = read_requested_act_protocol_pdf()
    response = send_file(BytesIO(content), mimetype='application/pdf', download_name=pdf_path.name, etag=version)
    return act_protocol_version_response(response, version)


@app.route('/act-protocols/pdf-text')
def act_protocol_pdf_text():
    pdf_path, content, version = read_requested_act_protocol_pdf()
    try:
        stat = ACT_PROTOCOL_SEARCH_INDEX.stat()
        indexed = load_act_protocol_text(ACT_PROTOCOL_SEARCH_INDEX, stat.st_mtime_ns, stat.st_size)
        web_path = '/' + pdf_path.relative_to(BASE_DIR.resolve()).as_posix()
        pages = indexed.get((web_path, version))
    except (OSError, ValueError, KeyError):
        pages = None
    if pages is None:
        try:
            import fitz
            with fitz.open(stream=content, filetype='pdf') as doc:
                pages = [
                    {'page': number, 'text': ' '.join(page.get_text('text').split())}
                    for number, page in enumerate(doc, start=1)
                ]
        except Exception as exc:
            app.logger.exception('Could not extract ACT protocol PDF text')
            raise ActProtocolPdfError('Unable to read ACT protocol PDF text.', 500) from exc
    response = jsonify({'success': True, 'version': version, 'pages': pages})
    return act_protocol_version_response(response, version)


@app.route('/act-protocols/pdf-page')
def act_protocol_pdf_page():
    pdf_path, content, version = read_requested_act_protocol_pdf()
    try:
        page_number = int(request.args.get('page', '1'))
        scale = float(request.args.get('scale', '2'))
    except ValueError as exc:
        raise ActProtocolPdfError('Invalid page or scale.', 400) from exc
    if page_number < 1:
        raise ActProtocolPdfError('Invalid page number.', 400)
    if not isfinite(scale):
        raise ActProtocolPdfError('Invalid page scale.', 400)
    scale = min(3.0, max(1.0, scale))
    try:
        import fitz
        with fitz.open(stream=content, filetype='pdf') as doc:
            if page_number > doc.page_count:
                raise ActProtocolPdfError('Page out of range.', 404)
            page = doc.load_page(page_number - 1)
            pix = page.get_pixmap(matrix=fitz.Matrix(scale, scale), alpha=False)
            png = BytesIO(pix.tobytes('png'))
    except ActProtocolPdfError:
        raise
    except Exception as exc:
        app.logger.exception('Could not render ACT protocol PDF page')
        raise ActProtocolPdfError('Unable to render ACT protocol PDF page.', 500) from exc
    response = send_file(png, mimetype='image/png', download_name=f'{pdf_path.stem}-page-{page_number}.png')
    return act_protocol_version_response(response, version)


@app.route('/paper-prompt-builder')
def paper_prompt_builder():
    try:
        return render_template('paper-prompt-builder.html')
    except Exception as e:
        print(f"Error in paper_prompt_builder route: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/category/<category>')
def category(category):
    try:
        category = unquote(category)
        categories = get_categories()
        category_exists = category in categories or category in CATEGORY_METADATA

        if not category_exists:
            return redirect(url_for('home'))

        if category == 'Nursing_Certifications':
            return render_template('nursing-certifications.html',
                                   cfrn_total=get_cfrn_valid_count(),
                                   ccrn_total=get_ccrn_valid_count(),
                                   cen_total=len(load_cen_questions()))

        quizzes = get_category_quizzes(category)
        metadata = CATEGORY_METADATA.get(category, {})
        category_data = {
            'display_name': metadata.get('display_name', category.replace('_', ' ')),
            'icon': metadata.get('icon', '📚'),
            'image': metadata.get('image', None),
            'description': metadata.get('description', ''),
            'modules': quizzes.get('multiple-choice', []) + quizzes.get('fill-in-the-blank', [])
        }

        has_mc = len(quizzes.get('multiple-choice', [])) > 0
        has_fb = len(quizzes.get('fill-in-the-blank', [])) > 0

        if category == 'Adult_Health':
            module_stats = get_adult_health_module_stats()
            total_count = sum(m['count'] for m in module_stats.values() if m)
            return render_template('adult-health.html',
                                   quizzes=quizzes,
                                   module_stats=module_stats,
                                   total_count=total_count)

        if category == 'NCLEX':
            category_stats = get_nclex_category_stats()
            total_questions = sum(s['count'] for s in category_stats.values())
            return render_template('NCLEX-Landing.html',
                                   category_stats=category_stats,
                                   nclex_categories=NCLEX_CATEGORIES,
                                   total_questions=total_questions,
                                   quizzes=quizzes)

        if category == 'Lab_Values' and has_mc and has_fb:
            return render_template('lab-values.html', quizzes=quizzes)

        if category == 'Pharmacology':
            return render_template('pharmacology.html', quizzes=quizzes)

        return render_template('category.html',
                               category=category,
                               category_data=category_data,
                               quizzes=quizzes)
    except Exception as e:
        print(f"Error in category route: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


@app.route('/category/NCLEX/category/<category_name>')
def nclex_category_quiz(category_name):
    try:
        category_name = unquote(category_name)

        if category_name not in NCLEX_CATEGORIES:
            return redirect(url_for('category', category='NCLEX'))

        questions = load_nclex_master_questions()
        filtered_questions = [q for q in questions if q.get('category') == category_name]

        if not filtered_questions:
            return redirect(url_for('category', category='NCLEX'))

        quiz_data = {
            'module': f'NCLEX_{category_name.replace(" ", "_")}',
            'questions': filtered_questions
        }

        quiz_length = request.args.get('quiz_length', 'full')
        autostart = request.args.get('autostart', 'false').lower() == 'true'

        return render_template('quiz.html',
                               quiz_data=quiz_data,
                               module_name=f'NCLEX - {category_name}',
                               category='NCLEX',
                               back_url='/category/NCLEX',
                               back_label='NCLEX Learning Page',
                               autostart=autostart,
                               is_category_quiz=True,
                               quiz_length=quiz_length)
    except Exception as e:
        print(f"Error in nclex_category_quiz route: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


@app.route('/category/Nursing_Certifications/CCRN')
def ccrn_page():
    try:
        category_stats = get_ccrn_category_stats()
        total_questions = get_ccrn_valid_count()
        return render_template('certification-practice.html',
                               certification='CCRN',
                               credential='Critical Care Registered Nurse',
                               bank_module='CCRN_Comprehensive',
                               category_stats=category_stats,
                               ccrn_categories=CCRN_CATEGORIES,
                               total_questions=total_questions)
    except Exception as e:
        print(f"Error in ccrn_page route: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/category/Nursing_Certifications/CCRN/category/<category_name>')
def ccrn_category_quiz(category_name):
    try:
        category_name = unquote(category_name)

        if category_name not in CCRN_CATEGORIES:
            return redirect(url_for('ccrn_page'))

        questions = load_ccrn_comprehensive_questions()
        filtered_questions = [q for q in questions if q.get('category') == category_name]

        if not filtered_questions:
            return redirect(url_for('ccrn_page'))

        quiz_data = {
            'module': f'CCRN_{category_name.replace(" ", "_").replace("/", "_")}',
            'questions': filtered_questions
        }

        quiz_length = request.args.get('quiz_length', 'full')
        autostart = request.args.get('autostart', 'false').lower() == 'true'

        return render_template('quiz.html',
                               quiz_data=quiz_data,
                               module_name=f'CCRN - {category_name}',
                               category='Nursing_Certifications',
                               back_url='/category/Nursing_Certifications/CCRN',
                               back_label='CCRN Practice System',
                               autostart=autostart,
                               is_category_quiz=True,
                               quiz_length=quiz_length)
    except Exception as e:
        print(f"Error in ccrn_category_quiz route: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


@app.route('/category/Nursing_Certifications/CEN')
def cen_page():
    questions = load_cen_questions()
    return render_template('certification-practice.html',
                           certification='CEN',
                           credential='Certified Emergency Nurse',
                           bank_module=CEN_MODULE,
                           category_stats=Counter(q['category'] for q in questions),
                           total_questions=len(questions))


@app.route('/quiz/Nursing_Certifications/CEN_Question_Bank')
def cen_quiz():
    # The cached page serves every quiz length, filter and domain, including offline.
    # The shared runner reads those selections from the navigation URL.
    return render_template('quiz.html',
                           quiz_data={'questions': load_cen_questions()},
                           module_name=CEN_MODULE,
                           category='Nursing_Certifications',
                           quiz_length='25',
                           back_url=url_for('cen_page'),
                           back_label='CEN Practice System')


@app.route('/category/Nursing_Certifications/CFRN')
def cfrn_page():
    try:
        category_stats = get_cfrn_category_stats()
        domain_totals, total_questions = get_cfrn_domain_totals()
        response = render_template('cfrn.html',
                                   category_stats=category_stats,
                                   cfrn_categories=CFRN_CATEGORIES,
                                   total_questions=total_questions,
                                   domain_totals=domain_totals)
        from flask import make_response
        resp = make_response(response)
        resp.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
        resp.headers['Pragma'] = 'no-cache'
        resp.headers['Expires'] = '0'
        return resp
    except Exception as e:
        print(f"Error in cfrn_page route: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/category/Nursing_Certifications/CFRN/domain/<domain_name>')
def cfrn_domain_quiz(domain_name):
    try:
        domain_name = unquote(domain_name)

        if domain_name not in CFRN_DOMAINS:
            return redirect(url_for('cfrn_page'))

        filtered_questions = load_cfrn_domain_questions(domain_name)

        if not filtered_questions:
            return redirect(url_for('cfrn_page'))

        safe_name = domain_name.replace(' ', '_').replace('/', '_')
        quiz_data = {
            'module': f'CFRN_{safe_name}',
            'questions': filtered_questions
        }

        quiz_length = request.args.get('quiz_length', 'full')
        autostart = request.args.get('autostart', 'false').lower() == 'true'

        return render_template('quiz.html',
                               quiz_data=quiz_data,
                               module_name=f'CFRN - {domain_name}',
                               category='Nursing_Certifications',
                               back_url='/category/Nursing_Certifications/CFRN',
                               back_label='CFRN Practice System',
                               autostart=autostart,
                               is_category_quiz=True,
                               quiz_length=quiz_length)
    except Exception as e:
        print(f"Error in cfrn_domain_quiz route: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


@app.route('/category/Nursing_Certifications/CFRN/category/<category_name>')
def cfrn_category_quiz(category_name):
    try:
        category_name = unquote(category_name)

        if category_name not in CFRN_CATEGORIES:
            return redirect(url_for('cfrn_page'))

        domain_name = category_name.split(';')[0].strip()

        domain_questions = load_cfrn_domain_questions(domain_name)
        filtered_questions = [q for q in domain_questions if q.get('category') == category_name]

        if not filtered_questions:
            return redirect(url_for('cfrn_page'))

        quiz_data = {
            'module': f'CFRN_{category_name.replace(" ", "_").replace(";", "").replace("/", "_")}',
            'questions': filtered_questions
        }

        quiz_length = request.args.get('quiz_length', 'full')
        autostart = request.args.get('autostart', 'false').lower() == 'true'
        subcat = category_name.split('; ')[1] if '; ' in category_name else category_name

        return render_template('quiz.html',
                               quiz_data=quiz_data,
                               module_name=f'CFRN - {subcat}',
                               category='Nursing_Certifications',
                               back_url='/category/Nursing_Certifications/CFRN',
                               back_label='CFRN Practice System',
                               autostart=autostart,
                               is_category_quiz=True,
                               quiz_length=quiz_length)
    except Exception as e:
        print(f"Error in cfrn_category_quiz route: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


@app.route('/category/Adult_Health/module/comprehensive')
def adult_health_comprehensive_quiz():
    try:
        all_questions = load_adult_health_questions()
        combined_questions = []
        seen_ids = set()

        for module_num in ADULT_HEALTH_MODULES.keys():
            filtered = filter_adult_health_questions(all_questions, module_num)
            for q in filtered:
                q_id = q.get('id', q.get('stem', ''))
                if q_id not in seen_ids:
                    combined_questions.append(q)
                    seen_ids.add(q_id)

        if not combined_questions:
            return redirect(url_for('category', category='Adult_Health'))

        quiz_data = {'module': 'Adult_Health_Comprehensive', 'questions': combined_questions}
        quiz_length = request.args.get('quiz_length', '10')
        autostart = request.args.get('autostart', 'false').lower() == 'true'

        return render_template('quiz.html',
                               quiz_data=quiz_data,
                               module_name='Adult Health: All Modules Combined',
                               category='Adult_Health',
                               back_url='/category/Adult_Health',
                               back_label='Adult Health',
                               autostart=autostart,
                               is_category_quiz=True,
                               quiz_length=quiz_length)
    except Exception as e:
        print(f"Error in adult_health_comprehensive_quiz route: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


@app.route('/category/Adult_Health/module/<int:module_num>')
def adult_health_module_quiz(module_num):
    try:
        if module_num not in ADULT_HEALTH_MODULES:
            return redirect(url_for('category', category='Adult_Health'))

        questions = load_adult_health_questions()
        filtered_questions = filter_adult_health_questions(questions, module_num)

        if not filtered_questions:
            return redirect(url_for('category', category='Adult_Health'))

        module_def = ADULT_HEALTH_MODULES[module_num]
        quiz_data = {'module': f'Adult_Health_Module_{module_num}', 'questions': filtered_questions}
        quiz_length = request.args.get('quiz_length', '10')
        autostart = request.args.get('autostart', 'false').lower() == 'true'

        return render_template('quiz.html',
                               quiz_data=quiz_data,
                               module_name=f'Module {module_num}: {module_def["name"]}',
                               category='Adult_Health',
                               back_url='/category/Adult_Health',
                               back_label='Adult Health',
                               autostart=autostart,
                               is_category_quiz=True,
                               quiz_length=quiz_length)
    except Exception as e:
        print(f"Error in adult_health_module_quiz route: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


@app.route('/category/Pharmacology/Comprehensive')
def pharmacology_comprehensive():
    try:
        return render_template('pharmacology-comprehensive.html')
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/category/Pharmacology/Categories')
def pharmacology_categories():
    try:
        return render_template('pharmacology-categories.html')
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/quiz/<category>/<module>')
def quiz(category, module):
    try:
        category = unquote(category)
        module = unquote(module)

        categories = get_categories()
        category_exists = category in categories or category in CATEGORY_METADATA

        if not category_exists:
            return redirect(url_for('home'))

        if 'Fill_In_The_Blank' in module:
            return redirect(url_for('quiz_fill_blank', category=category, module=module))

        module_path = MODULES_DIR / category / f'{module}.json'

        if not module_path.exists():
            return redirect(url_for('category', category=category))

        with open(module_path, 'r', encoding='utf-8') as f:
            quiz_data = json.load(f)

        if isinstance(quiz_data, list):
            quiz_data = {'questions': quiz_data}

        autostart = request.args.get('autostart', 'false').lower() == 'true'
        is_comprehensive = request.args.get('is_comprehensive', 'false').lower() == 'true'
        quiz_length = request.args.get('quiz_length', 'full')
        metadata = CATEGORY_METADATA.get(category, {})

        if 'CCRN' in module and category == 'Nursing_Certifications':
            back_url = '/category/Nursing_Certifications/CCRN'
            back_label = 'CCRN Practice System'
        elif 'CFRN' in module and category == 'Nursing_Certifications':
            back_url = '/category/Nursing_Certifications/CFRN'
            back_label = 'CFRN Practice System'
        elif module.startswith('Pharm_Quiz_') and category == 'Pharmacology':
            back_url = '/category/Pharmacology/Comprehensive'
            back_label = 'Comprehensive Pharmacology Quizzes'
        elif category == 'Pharmacology' and module.endswith('_Pharm'):
            back_url = '/category/Pharmacology/Categories'
            back_label = 'Pharmacology by Category'
        elif category == 'NCLEX' and module == 'NCLEX_Comprehensive_Master_Categorized':
            back_url = '/category/NCLEX'
            back_label = 'NCLEX Learning Page'
        else:
            back_url = f'/category/{category}'
            back_label = metadata.get('display_name', category.replace('_', ' '))

        return render_template('quiz.html',
                               quiz_data=quiz_data,
                               module_name=module,
                               category=category,
                               back_url=back_url,
                               back_label=back_label,
                               autostart=autostart,
                               is_comprehensive=is_comprehensive,
                               quiz_length=quiz_length)
    except Exception as e:
        print(f"Error in quiz route: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/quiz-fill-blank/<category>/<module>')
def quiz_fill_blank(category, module):
    try:
        category = unquote(category)
        module = unquote(module)
        categories = get_categories()

        if category not in categories:
            return redirect(url_for('home'))

        if 'Fill_In_The_Blank' not in module:
            module = f'{module}_Fill_In_The_Blank'

        module_path = MODULES_DIR / category / f'{module}.json'

        if not module_path.exists():
            return redirect(url_for('category', category=category))

        with open(module_path, 'r', encoding='utf-8') as f:
            quiz_data = json.load(f)

        metadata = CATEGORY_METADATA.get(category, {})
        back_url = f'/category/{category}'
        back_label = metadata.get('display_name', category.replace('_', ' '))

        return render_template('quiz-fill-blank.html',
                               quiz_data=quiz_data,
                               module_name=module,
                               category=category,
                               back_url=back_url,
                               back_label=back_label)
    except Exception as e:
        print(f"Error in quiz_fill_blank route: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/quiz-fishbone-mcq')
def quiz_fishbone_mcq():
    try:
        return render_template('quiz-fishbone-mcq.html')
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/quiz-fishbone-fill')
def quiz_fishbone_fill():
    try:
        return render_template('quiz-fishbone-fill.html')
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/categories')
def api_categories():
    try:
        categories_list = get_categories()
        result = {}
        for category in categories_list:
            modules = get_modules_in_category(category)
            metadata = CATEGORY_METADATA.get(category, {})
            result[category] = {
                'display_name': metadata.get('display_name', category.replace('_', ' ')),
                'icon': metadata.get('icon', '📚'),
                'image': metadata.get('image', None),
                'description': metadata.get('description', ''),
                'modules': modules
            }
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/category/<category>/quizzes')
def api_category_quizzes(category):
    try:
        category = unquote(category)
        categories = get_categories()
        if category not in categories:
            return jsonify({'error': 'Category not found'}), 404
        quizzes = get_category_quizzes(category)
        return jsonify(quizzes)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/nclex/category-stats')
def api_nclex_category_stats():
    try:
        stats = get_nclex_category_stats()
        return jsonify(stats)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/cfrn/count')
def api_cfrn_count():
    try:
        return jsonify({'count': get_cfrn_valid_count()})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/cfrn/domain-counts')
def api_cfrn_domain_counts():
    try:
        domain_totals, grand_total = get_cfrn_domain_totals()
        return jsonify({
            'domains': dict(domain_totals),
            'total': grand_total
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/ccrn/count')
def api_ccrn_count():
    try:
        return jsonify({'count': get_ccrn_valid_count()})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/modules')
def modules():
    try:
        all_modules = []
        for category in get_categories():
            modules_list = get_modules_in_category(category)
            regular_modules = [m for m in modules_list if 'Fill_In_The_Blank' not in m]
            all_modules.extend(regular_modules)
        return jsonify({'modules': sorted(all_modules)})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/images/<path:filename>')
def serve_images(filename):
    images_dir = BASE_DIR / 'images'
    return send_from_directory(images_dir, filename)

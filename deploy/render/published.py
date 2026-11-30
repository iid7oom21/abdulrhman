"""The published release, read from one place.

The pin, the release name, the public roots and the file manifest come from
deploy/render/build.mjs. The approved programme inventory comes from
server/ai-dialogue/src/site-mount.js. The bytes of the pinned Git blob are the expected
content of every published file. Each published check imports this module instead of
keeping a copy, so a correction to the release boundary lands once.

The checks run from a bare repository that the workflow fills with git show, so a new
import here must also be listed in .github/workflows/after-show-pages-smoke.yml.
"""
import hashlib
import json
import posixpath
import re
import subprocess
from pathlib import Path

# The repository root above deploy/render/, and the working directory of every node and
# git call below.
ROOT = Path(__file__).resolve().parents[2]
LATE_NIGHT = 'raven/late-night/'
BUILD_MODULE = 'deploy/render/build.mjs'
SITE_MOUNT = 'server/ai-dialogue/src/site-mount.js'


def _node(module, fields):
    """Import a repository module with node and read the named exports as JSON."""
    pairs = ', '.join(f'{name}: module.{name}' for name in fields)
    program = f"import('./{module}').then(module => process.stdout.write(JSON.stringify({{{pairs}}})))"
    return json.loads(subprocess.check_output(['node', '--input-type=module', '-e', program], cwd=ROOT, text=True))


def public_manifest():
    """Read the pin, the release name, the public roots and the file manifest from the build."""
    manifest = _node(BUILD_MODULE, ('SITE_COMMIT', 'PUBLIC_RELEASE', 'PUBLIC_ROOTS', 'CORE_FILES'))
    commit, release = manifest.get('SITE_COMMIT'), manifest.get('PUBLIC_RELEASE')
    roots, files = manifest.get('PUBLIC_ROOTS') or [], manifest.get('CORE_FILES') or []
    if not isinstance(commit, str) or not re.fullmatch(r'[a-f0-9]{40}', commit):
        raise ValueError(f'{BUILD_MODULE} has no valid SITE_COMMIT: {commit!r}')
    if not isinstance(release, str) or not re.fullmatch(r'[a-zA-Z0-9.-]+', release):
        raise ValueError(f'{BUILD_MODULE} has no valid PUBLIC_RELEASE: {release!r}')
    if not files or len(set(files)) != len(files):
        raise ValueError('The public file manifest is empty or lists a file twice')
    for name in files:
        if posixpath.normpath(name) != name or name.startswith('/') or '..' in name.split('/'):
            raise ValueError(f'The public file manifest has an unsafe path: {name}')
        if name.split('/')[0] not in roots:
            raise ValueError(f'{name} is outside the published roots of {BUILD_MODULE}')
    return commit, release, files


def repository_path(relative):
    """Resolve a repository-relative path against the repository root."""
    path = (ROOT / relative).resolve()
    if path != ROOT and ROOT not in path.parents:
        raise ValueError(f'{relative} is outside the repository')
    return path


def public_path(name):
    """The Pages URL path of a repository-relative file below the raven/ root."""
    return posixpath.relpath(name, 'raven')


def pinned_files(commit, files):
    """Read each file's size and blob from the pinned commit, or fail on a file the pin lacks."""
    listing = subprocess.check_output(['git', 'ls-tree', '-r', '-z', '-l', commit], cwd=ROOT)
    tree = {}
    for record in listing.split(b'\0'):
        if not record:
            continue
        info, _, name = record.partition(b'\t')
        fields = info.split()
        tree[name.decode()] = (int(fields[3]), fields[2].decode())
    sizes, blobs = {}, {}
    for name in files:
        if name not in tree:
            raise ValueError(f'The pinned commit {commit} does not contain {name}')
        sizes[name], blobs[name] = tree[name]
    return sizes, blobs


def pinned_bytes(blob):
    """Read one Git blob's bytes."""
    return subprocess.run(['git', 'cat-file', 'blob', blob], cwd=ROOT, check=True,
                          stdout=subprocess.PIPE).stdout


def pinned_file(commit, name):
    """Read one repository-relative file's bytes from the pinned commit."""
    if not isinstance(commit, str) or not re.fullmatch(r'[a-f0-9]{40}', commit):
        raise ValueError('Expected a full Pages commit')
    return subprocess.check_output(['git', 'show', f'{commit}:{name}'], cwd=ROOT)


def verify_published(request, url, name, commit, timeout=10000):
    """Fetch a published URL and compare its bytes to the pinned Git blob."""
    expected = pinned_file(commit, name)
    response = request.get(url, timeout=timeout)
    assert response.ok and response.body() == expected, f'{name} differs from Pages commit {commit}'
    return expected


def blob_digest(body):
    """The Git object ID of these bytes, computed without spawning git."""
    digest = hashlib.sha1(f'blob {len(body)}\0'.encode())
    digest.update(body)
    return digest.hexdigest()


def inventories():
    """The approved programme inventory, declared once in server/ai-dialogue/src/site-mount.js.

    These come from the mount's own declarations, not from the generated file list, and each
    declared file must still be in that list. So a file dropped from the list while its
    programme stays declared raises here instead of quietly shrinking what the checks expect.
    """
    mount = _node(SITE_MOUNT, ('LATE_NIGHT_ACTIVITIES', 'LATE_NIGHT_NIGHTSHIFT',
                               'INK_PROGRAMME_PAGES', 'INK_FOLIO_WORKSHOPS', 'INK_FOLIO_ASSETS',
                               'LATE_NIGHT_FILES'))
    activities = list(mount['LATE_NIGHT_ACTIVITIES']) + list(mount['LATE_NIGHT_NIGHTSHIFT'])
    routes = [name for name in mount['INK_PROGRAMME_PAGES'] if name != 'studio']
    folio = list(mount['INK_FOLIO_ASSETS'])
    for game in mount['INK_FOLIO_WORKSHOPS']:
        folio.extend(['ink-' + game + '.html', 'ink/art/folio-' + game + '.webp',
                      'ink/' + game + '.js', 'ink/' + game + '-rules.js', 'ink/' + game + '.css'])
    listed = {name[len(LATE_NIGHT):] for name in mount['LATE_NIGHT_FILES'] if name.startswith(LATE_NIGHT)}
    expected = ([name + '.html' for name in activities] + ['ink-' + name + '.html' for name in routes] + folio)
    missing = [name for name in expected if name not in listed]
    if missing:
        raise ValueError('The mount declares a programme that its file list does not publish: '
                         + ', '.join(sorted(missing)))
    return {'activities': activities, 'routes': routes, 'folio': folio}

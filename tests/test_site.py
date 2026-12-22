"""Browser tests for the site in docs/. CLAUDE.md shows how to run them."""

import functools
import http.server
import threading
from pathlib import Path

import pytest

DOCS = Path(__file__).parent.parent / "docs"
SIZES = [(1920, 1080), (1440, 700), (1100, 620), (768, 1024), (390, 844), (340, 700)]
OPEN_ROLES = "[...document.querySelectorAll('.roles details[open]')].map(d => d.id)"
PICTURE = "document.querySelector('#strand').toDataURL()"


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


@pytest.fixture(scope="session")
def browser_type_launch_args(browser_type_launch_args):
    return {**browser_type_launch_args, "channel": "chrome"}


@pytest.fixture(scope="session")
def url():
    handler = functools.partial(Quiet, directory=DOCS)
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{server.server_port}/"
    server.shutdown()


@pytest.fixture
def site(page, url):
    """The loaded page. Fails on an error, a missing file or a call to another server."""
    problems = []
    page.on("pageerror", lambda e: problems.append(str(e)))
    page.on("console", lambda m: problems.append(m.text) if m.type == "error" else None)
    page.on("response", lambda r: problems.append(r.url) if r.status >= 400 else None)
    page.on("request", lambda r: problems.append(r.url) if not r.url.startswith((url, "data:")) else None)
    page.goto(url)
    page.wait_for_function("document.fonts.status === 'loaded'")
    yield page
    assert problems == []


def test_every_section_has_content(site):
    assert site.locator("#intro").inner_text()
    assert site.locator("#grid article").count() == 9
    assert site.locator("#roles details").count() == 4
    assert site.locator("#stages li").count() == 3


def test_links_inside_the_site_work(site):
    for link in site.locator("a").evaluate_all("all => all.map(a => a.getAttribute('href'))"):
        if link.startswith("#"):
            assert site.locator(link).count() == 1, link
        elif not link.startswith("https://"):
            assert (DOCS / link).is_file(), link


@pytest.mark.parametrize("width,height", SIZES)
def test_layout_fits(site, width, height):
    site.set_viewport_size({"width": width, "height": height})
    site.wait_for_timeout(300)
    assert site.evaluate("document.documentElement.scrollWidth - innerWidth") <= 0
    room = site.evaluate("STRAND.tags()")  # free pixels around the labels of the software stack
    assert min(room["above"], room["below"], room["right"]) > 0, room


def test_a_stage_opens_its_roles(site):
    site.locator("#stages a", has_text="Software").click()
    assert site.evaluate(OPEN_ROLES) == ["role-cosyne", "role-congenica"]


def test_a_shared_link_opens_its_role(page, url):
    page.goto(url + "#role-ucl")
    assert page.evaluate(OPEN_ROLES) == ["role-ucl"]


def test_the_demo_video_opens_on_the_page(site, url):
    site.get_by_role("link", name="Demo: autogroceries").click()
    assert site.locator("#demo").is_visible()
    site.get_by_role("button", name="Close").click()
    assert not site.locator("#demo").is_visible()
    assert site.url == url


def test_the_picture_moves_and_can_stop(site):
    def moves():
        before = site.evaluate(PICTURE)
        site.wait_for_timeout(400)
        return site.evaluate(PICTURE) != before

    site.wait_for_timeout(2200)  # the picture first draws itself in
    assert moves()
    site.locator("#hold").click()
    site.mouse.move(5, 5)
    site.wait_for_timeout(600)
    assert not moves()
    site.locator("#hold").click()
    assert moves()
    site.emulate_media(reduced_motion="reduce")
    site.wait_for_timeout(200)
    assert not moves()


@pytest.mark.parametrize("photo", sorted(DOCS.rglob("*.jpg")), ids=lambda p: p.name)
def test_photos_hold_no_camera_or_location_data(photo):
    assert b"Exif" not in photo.read_bytes()

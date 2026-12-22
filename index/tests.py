import json
import sqlite3

from django.conf import settings
from django.test import TestCase


class IndexTest(TestCase):
    fixtures = [settings.BASE_DIR / "db.json"]

    def test_home_page_shows_every_project(self):
        response = self.client.get("/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.context["projects"]), 6)
        for project in response.context["projects"]:
            self.assertContains(response, project.title)
            for folder in (settings.BASE_DIR / "static", settings.STATIC_ROOT):
                self.assertTrue((folder / project.file).is_file(), project.file)

    def test_live_database_matches_db_json(self):
        rows = json.loads((settings.BASE_DIR / "db.json").read_text())
        live = sqlite3.connect(f"file:{settings.BASE_DIR / 'db.sqlite3'}?mode=ro", uri=True)
        live.row_factory = sqlite3.Row
        self.addCleanup(live.close)
        for table in ("index_description", "index_projects", "index_technologies"):
            links = "SELECT technologies_id FROM index_projects_technologies WHERE projects_id = ?"
            saved = {}
            for row in live.execute(f"SELECT * FROM {table}"):
                saved[row["id"]] = {key: row[key] for key in row.keys() if key != "id"}
                if table == "index_projects":
                    saved[row["id"]]["technologies"] = {link[0] for link in live.execute(links, (row["id"],))}
            exported = {row["pk"]: row["fields"] for row in rows if row["model"] == table.replace("_", ".")}
            for fields in exported.values():
                if "technologies" in fields:
                    fields["technologies"] = set(fields["technologies"])
            self.assertEqual(saved, exported)

    def test_there_is_no_login_and_no_cookie(self):
        self.assertEqual(self.client.get("/admin/").status_code, 404)
        self.assertFalse(self.client.get("/").cookies)

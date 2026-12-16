import io
import json
import time
from unittest.mock import patch
from urllib.error import HTTPError

from django.core.cache import cache
from django.test import SimpleTestCase, override_settings

from . import ai_models


def row(name, created=1, price="0", output=("text",), mandatory=False):
    return {"id": name, "created": created, "pricing": {"prompt": price, "completion": price},
            "architecture": {"output_modalities": list(output)}, "reasoning": {"mandatory": mandatory}}


@override_settings(OPENROUTER_API_KEY="test-server-key")
class ModelChoiceTests(SimpleTestCase):
    def setUp(self):
        cache.clear()
        self.addCleanup(cache.clear)
        self.asked = []
        self.behaviour = {}

    def reply(self, request, timeout):
        if request.full_url == ai_models.MODELS_URL:
            return io.BytesIO(json.dumps({"data": self.rows}).encode())
        model = json.loads(request.data)["model"]
        self.asked.append(model)
        action = self.behaviour.get(model, 0)
        if action >= 100:
            raise HTTPError(request.full_url, action, "failed", {}, io.BytesIO())
        time.sleep(action)
        return io.BytesIO(json.dumps({"choices": [{"message": {"content": model}}]}).encode())

    def ask(self):
        with patch("app.ai_models.urlopen", side_effect=self.reply):
            return ai_models.ask([{"role": "user", "content": "hi"}], lambda text: text)

    def test_only_free_chat_models_are_used(self):
        self.rows = [
            row("a/good-30b:free", 1), row("a/newer-12b:free", 3), row("b/other:free", 2),
            row("a/paid"), row("a/costly:free", price="0.1"), row("~a/latest:free"), row("a/thinks:free", mandatory=True),
            row("a/toolcall:free"), row("a/tiny-1.7b:free"), row("a/music:free", output=("text", "audio")), {"id": "broken:free"},
        ]
        with patch("app.ai_models.urlopen", side_effect=self.reply):
            self.assertEqual(ai_models.free_models(), ["a/newer-12b:free", "b/other:free", "a/good-30b:free"])

    def test_the_fastest_model_wins_and_is_reused(self):
        self.rows = [row("a/slow:free"), row("b/fast:free")]
        self.behaviour = {"a/slow:free": 0.3}
        self.assertEqual(self.ask(), "b/fast:free")
        self.asked.clear()
        self.assertEqual(self.ask(), "b/fast:free")
        self.assertEqual(self.asked, ["b/fast:free"])

    def test_a_removed_model_is_replaced(self):
        self.rows = [row("a/one:free"), row("b/two:free")]
        self.behaviour = {"b/two:free": 0.3}
        self.assertEqual(self.ask(), "a/one:free")
        self.behaviour = {"a/one:free": 404}
        self.assertEqual(self.ask(), "b/two:free")
        self.asked.clear()
        self.ask()
        self.assertEqual(self.asked, ["b/two:free"])

    def test_openrouter_picks_when_every_model_fails(self):
        self.rows = [row("a/one:free")]
        self.behaviour = {"a/one:free": 503}
        self.assertEqual(self.ask(), ai_models.LAST_RESORT)

    def test_a_refused_key_stops_at_once(self):
        self.rows = [row("a/one:free")]
        self.behaviour = {"a/one:free": 401}
        with self.assertRaises(ai_models.KeyProblem):
            self.ask()
        self.assertEqual(self.asked, ["a/one:free"])

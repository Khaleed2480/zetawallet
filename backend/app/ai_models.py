"""Finds the fastest free OpenRouter model that works, and remembers it.

The user's own question is the speed test: several models get it at once and the
first good answer wins. No model name is stored in settings.
"""
import json
import logging
import re
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from django.conf import settings
from django.core.cache import cache

logger = logging.getLogger(__name__)
MODELS_URL = "https://openrouter.ai/api/v1/models"
CHAT_URL = "https://openrouter.ai/api/v1/chat/completions"
# OpenRouter's own pick of a free model, used when nothing else is left.
LAST_RESORT = "openrouter/free"

RACE_SIZE = 3
MAX_RACES = 2
TIMEOUT = 8
SLOW_AFTER = 5
KEEP_WINNER = 6 * 3600
KEEP_LIST = 3600
REST_AFTER_FAILURE = 600

WINNER_KEY = "ai-models:winner"
LIST_KEY = "ai-models:list"
OLD_LIST_KEY = "ai-models:old-list"

NOT_FOR_CHAT = re.compile(r"tool|guard|safety|moderat|embed|rerank|code|ocr", re.I)
SIZE = re.compile(r"(?<![\w.])(\d+(?:\.\d+)?)b(?![a-z])", re.I)
SMALLEST_SIZE = 8


class ModelError(Exception):
    def __init__(self, reason, retry_after=None):
        self.reason = reason
        self.retry_after = retry_after


class KeyProblem(ModelError):
    """The key itself was refused, so another model would fail too."""


def is_usable(model):
    name = model["id"]
    size = SIZE.search(name)
    return (
        name.endswith(":free")
        and not name.startswith("~")
        and all(float(model["pricing"].get(part) or 0) == 0 for part in ("prompt", "completion"))
        and model["architecture"]["output_modalities"] == ["text"]
        # Models that always think first are too slow for a chat.
        and not (model.get("reasoning") or {}).get("mandatory")
        and not NOT_FOR_CHAT.search(name)
        and not (size and float(size[1]) < SMALLEST_SIZE)
    )


def mix_vendors(names):
    """Takes turns between vendors, so one vendor's outage cannot fail a whole race."""
    by_vendor = {}
    for name in names:
        by_vendor.setdefault(name.split("/")[0], []).append(name)
    return [
        group[turn]
        for turn in range(max(map(len, by_vendor.values()), default=0))
        for group in by_vendor.values()
        if turn < len(group)
    ]


def free_models():
    saved = cache.get(LIST_KEY)
    if saved:
        return saved
    try:
        with urlopen(Request(MODELS_URL), timeout=TIMEOUT) as reply:
            rows = json.loads(reply.read(8_000_000))["data"]
        usable = []
        for row in sorted(rows, key=lambda item: item.get("created") or 0, reverse=True):
            try:
                if is_usable(row):
                    usable.append(row["id"])
            except (KeyError, TypeError, ValueError, AttributeError):
                continue
        names = mix_vendors(usable)
    except (OSError, ValueError, KeyError, TypeError, AttributeError):
        logger.warning("The OpenRouter model list could not be read")
        names = []
    if not names:
        return cache.get(OLD_LIST_KEY) or []
    cache.set(LIST_KEY, names, KEEP_LIST)
    cache.set(OLD_LIST_KEY, names, None)
    return names


def call(model, messages, accept):
    body = {
        "model": model,
        "messages": messages,
        "max_tokens": 400,
        "stream": False,
        "provider": {"sort": "latency"},
    }
    if model != LAST_RESORT:
        body["reasoning"] = {"enabled": False}
    request = Request(CHAT_URL, data=json.dumps(body).encode(), headers={
        "Authorization": f"Bearer {settings.OPENROUTER_API_KEY}",
        "Content-Type": "application/json",
    })
    try:
        with urlopen(request, timeout=TIMEOUT) as reply:
            result = json.loads(reply.read(64_000))
        return accept(result["choices"][0]["message"]["content"])
    except HTTPError as exc:
        if exc.code == 401:
            raise KeyProblem("provider_authentication_failed") from None
        if exc.code == 402:
            raise KeyProblem("provider_credits_required") from None
        if exc.code == 429:
            raise ModelError("provider_busy", retry_after=60) from None
        raise ModelError(f"provider_http_{exc.code}") from None
    except OSError:
        raise ModelError("provider_connection_failed") from None
    except (ValueError, TypeError, KeyError, IndexError):
        raise ModelError("empty_or_invalid_answer") from None


def rest(model, error):
    logger.warning("Model %s failed (%s)", model, error.reason)
    cache.set(f"ai-models:rest:{model}", True, REST_AFTER_FAILURE)


def race(models, messages, accept):
    """Asks every model at once and returns the first good answer with its model."""
    pool = ThreadPoolExecutor(max_workers=len(models))
    error = ModelError("no_model_available")
    try:
        pending = {pool.submit(call, model, messages, accept): model for model in models}
        for done in as_completed(pending):
            try:
                return pending[done], done.result()
            except KeyProblem:
                raise
            except ModelError as exc:
                rest(pending[done], exc)
                error = exc
        raise error
    finally:
        pool.shutdown(wait=False, cancel_futures=True)


def ask(messages, accept):
    """Answers with the saved model, or finds a new one. accept checks and returns the text."""
    winner = cache.get(WINNER_KEY)
    if winner:
        started = time.monotonic()
        try:
            text = call(winner, messages, accept)
            if time.monotonic() - started > SLOW_AFTER:
                cache.delete(WINNER_KEY)
            return text
        except KeyProblem:
            raise
        except ModelError as exc:
            rest(winner, exc)
            cache.delete(WINNER_KEY)

    ready = [name for name in free_models() if not cache.get(f"ai-models:rest:{name}")]
    for start in range(0, min(len(ready), RACE_SIZE * MAX_RACES), RACE_SIZE):
        try:
            winner, text = race(ready[start:start + RACE_SIZE], messages, accept)
        except KeyProblem:
            raise
        except ModelError:
            continue
        logger.info("Now using %s", winner)
        cache.set(WINNER_KEY, winner, KEEP_WINNER)
        return text
    return call(LAST_RESORT, messages, accept)

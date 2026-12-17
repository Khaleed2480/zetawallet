import { test } from "node:test";
import assert from "node:assert/strict";
import { answerOffline } from "./offline.js";

test("common questions still get an answer, and it says where it came from", () => {
  for (const [question, title] of [["What is a gas fee?", "Gas fees"], ["Explain token allowances", "Token allowances"], ["Explain Smart contracts in simple terms", "Smart contracts"]]) {
    const { text } = answerOffline(question);
    assert.ok(text.startsWith(`**${title}**`), question);
    assert.match(text, /online AI is not answering/);
  }
});

test("an unknown question is not given a made up answer", () => {
  const reply = answerOffline("Who won the match?");
  assert.match(reply.text, /not answering/);
  assert.ok(reply.followUps.length > 0);
});

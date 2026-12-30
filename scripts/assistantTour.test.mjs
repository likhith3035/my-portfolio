import test from 'node:test';
import assert from 'node:assert/strict';
import { tourStart, tourReply } from '../src/utils/assistantTour.js';
import { restoreChat, tidyReply } from '../src/utils/chatHistory.js';

test('the tour can resume from session history and ends with contact options', () => {
  let question = tourStart;
  for (const [i, id] of ['auramusic', 'owndocs', 'svcare'].entries()) {
    const reply = tourReply(question);
    const [, restored] = restoreChat([{from:'user', text:question}, {from:'bot', ...reply}]);
    assert.equal(restored.tourStep, i+1);
    assert.deepEqual(restored.projects, [id]);
    question = restored.followUps[0].q;
    if (i === 2) assert.deepEqual(restored.actions.map(a => a.type), ['contact','resume']);
  }
  assert.equal(tourReply(question), null);
});

test('distinct Hindi and Telugu suggestions remain available', () => {
  const followUps = ['अनुभव','शिक्षा','నైపుణ్యాలు'].map(label => ({ label,q:label }));
  assert.deepEqual(tidyReply({text:'Hello',followUps}).followUps,followUps);
});

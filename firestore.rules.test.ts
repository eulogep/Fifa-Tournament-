import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const blueprintPath = path.resolve(process.cwd(), 'firebase-blueprint.json');
const rulesText = fs.readFileSync(rulesPath, 'utf8');
const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf8')) as {
  entities: Record<string, { required?: string[]; properties: Record<string, { maxLength?: number; pattern?: string }> }>;
  firestore: Record<string, { schema: { $ref: string } }>;
};

describe('Firestore Security Rules & Blueprint Synchronicity (Dirty Dozen Guards)', () => {
  it('enforces global default-deny catch-all as the first match block', () => {
    const firstMatchIdx = rulesText.indexOf('match /{document=**}');
    const usersMatchIdx = rulesText.indexOf('match /users/{userId}');
    assert.ok(firstMatchIdx > 0 && firstMatchIdx < usersMatchIdx);
    assert.match(rulesText, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);
  });

  it('covers every collection declared in firebase-blueprint.json', () => {
    const expectedMatches = [
      'match /users/{userId}',
      'match /registrations/{registrationId}',
      'match /tournamentSnapshots/{snapshotId}',
      'match /sheetExports/{exportId}',
      'match /surveyFeedback/{feedbackId}',
      'match /admins/{userId}',
    ];
    for (const block of expectedMatches) {
      assert.ok(rulesText.includes(block), `Missing match block: ${block}`);
    }
    assert.equal(Object.keys(blueprint.firestore).length, expectedMatches.length);
  });

  it('blocks email spoofing (requires email_verified == true) and RBAC escalation on /admins', () => {
    assert.ok(rulesText.includes('request.auth.token.email_verified == true'));
    assert.match(rulesText, /match \/admins\/\{userId\}[\s\S]*allow list, create, update, delete: if false;/);
  });

  it('blocks PII blanket reads on /users and forbids blanket signed-in list queries', () => {
    assert.ok(!rulesText.includes('allow read: if isSignedIn();'));
    assert.ok(!rulesText.includes('allow list: if isSignedIn();'));
    assert.match(rulesText, /match \/users\/\{userId\}[\s\S]*allow list: if isAdmin\(\);/);
  });

  it('enforces validation blueprints, strict keys, affectedKeys, terminal locks, and Master Gate on subcollections', () => {
    assert.ok(rulesText.includes('isValidUserProfile(incoming())'));
    assert.ok(rulesText.includes('isValidPlayerRegistration(incoming())'));
    assert.ok(rulesText.includes('isValidTournamentSnapshot(incoming())'));
    assert.ok(rulesText.includes('isValidSheetExportLog(incoming(), snapshotId)'));
    assert.ok(rulesText.includes('isValidSurveyFeedback(incoming())'));
    assert.ok(rulesText.includes("existing().status != 'finalized'"));
    assert.ok(rulesText.includes("existing().status != 'archived'"));
    assert.ok(rulesText.includes("existing().status != 'adopted'"));
    assert.ok(rulesText.includes('incoming().createdAt == request.time'));
    assert.ok(rulesText.includes('incoming().updatedAt == request.time'));
    assert.ok(rulesText.includes('isParentOwner()'));
    assert.ok(rulesText.includes('affectedKeys().hasOnly('));
  });

  it('synchronizes key maxLength bounds verbatim between firebase-blueprint.json and firestore.rules', () => {
    const pseudoMax = blueprint.entities.PlayerRegistration.properties.pseudo.maxLength;
    const roomMax = blueprint.entities.PlayerRegistration.properties.room.maxLength;
    const commentMax = blueprint.entities.SurveyFeedback.properties.comment.maxLength;
    assert.ok(rulesText.includes(`data.pseudo.size() <= ${pseudoMax}`));
    assert.ok(rulesText.includes(`data.room.size() <= ${roomMax}`));
    assert.ok(rulesText.includes(`data.comment.size() <= ${commentMax}`));
  });
});

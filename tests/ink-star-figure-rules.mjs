import {test} from 'node:test';
import assert from 'node:assert/strict';
import {course, newStarPath} from '../raven/late-night/stars/rules.js';
import {
  templates, templateIds, newStarFigure, directionEffects, projectPathToFigure, validStarFigure
} from '../raven/late-night/stars/figure-rules.js';

const winningArc = ['NE', 'NE', 'E', 'E', 'E', 'NE', 'NE', 'SE', 'SE'];
const westClimb = ['NW', 'N', 'N', 'W'];

test('declares three original local harbour figure templates with bilingual metadata and anchors', () => {
  assert.deepEqual(templateIds, ['keeper', 'projectionist', 'ferryman']);
  assert.equal(templates.length, 3);
  for (const tpl of templates) {
    assert.equal(tpl.name.length, 2);
    assert.equal(tpl.role.length, 2);
    assert.equal(tpl.templateNote.length, 2);
    assert.ok(tpl.name[0].length > 0 && tpl.name[1].length > 0);
    assert.deepEqual(Object.keys(tpl.anchors), ['crest', 'shoulder', 'lantern', 'hem']);
    assert.ok(tpl.silhouette.length >= 10);
  }
});

test('projects Task 29 path headings onto each figure with distinct directional transforms', () => {
  const eastProj = projectPathToFigure(winningArc, 'keeper');
  const westProj = projectPathToFigure(westClimb, 'keeper');
  assert.ok(eastProj && westProj);
  assert.deepEqual(eastProj.run, course(winningArc));
  assert.equal(eastProj.run.current.status, 'complete');
  assert.equal(eastProj.bindings.filter(b => b.lit).length, 4);
  assert.ok(eastProj.effects.leanDeg > 0, 'eastward path leans figure right');
  assert.ok(westProj.effects.leanDeg < 0, 'westward path leans figure left');
  assert.notEqual(eastProj.transformedAnchors.crest.x, westProj.transformedAnchors.crest.x);
  assert.equal(directionEffects(winningArc).turns, 3);
  assert.equal(directionEffects(winningArc).diagonals, 6);
  assert.equal(directionEffects(winningArc).straights, 3);
});

test('validates saved star-figure selections strictly and rejects empty or malformed records', () => {
  const path = {...newStarPath(), name: 'رصيف النجوم', moves: winningArc};
  const valid = {...newStarFigure(path, 'رصيف النجوم'), figure: 'projectionist', name: 'حارسة العرض'};
  assert.equal(validStarFigure(valid), true);

  const emptyPath = newStarFigure(newStarPath(), '');
  assert.equal(validStarFigure(emptyPath), false);

  for (const bad of [
    null,
    [],
    {...valid, version: 2},
    {...valid, figure: 'unknown'},
    {...valid, name: 'x'.repeat(61)},
    {...valid, sourceTitle: 'x'.repeat(81)},
    {...valid, extra: true},
    {...valid, path: {...path, moves: [...winningArc, 'N']}}
  ]) {
    assert.equal(validStarFigure(bad), false);
  }
});

test('binding visibility survives saving while the original v1 figure remains readable', () => {
  const current = newStarFigure({...newStarPath(), moves: winningArc});
  assert.equal(current.showBindings, true);
  const {showBindings, ...original} = current;
  assert.equal(validStarFigure(original), true);
  const hidden = {...original, showBindings: false};
  assert.equal(validStarFigure(JSON.parse(JSON.stringify(hidden))), true);
  assert.equal(validStarFigure({...original, showBindings: 'false'}), false);
});

test('an attempted step that never moves the star does not change the figure', () => {
  const successful = projectPathToFigure(['W'], 'keeper');
  const edgeAttempt = projectPathToFigure(['W', 'W'], 'keeper');
  assert.equal(edgeAttempt.run.current.status, 'edge');
  assert.deepEqual(edgeAttempt.trailPoints, successful.trailPoints);
  assert.deepEqual(edgeAttempt.effects, successful.effects);

  const shuttle = Array.from({length: 12}, (_, step) => step % 2 ? 'W' : 'E');
  const lowFuel = projectPathToFigure(shuttle, 'projectionist');
  const fuelAttempt = projectPathToFigure([...shuttle, 'E'], 'projectionist');
  assert.equal(lowFuel.run.current.fuel, 1);
  assert.equal(fuelAttempt.run.current.status, 'empty');
  assert.deepEqual(fuelAttempt.trailPoints, lowFuel.trailPoints);
  assert.deepEqual(fuelAttempt.effects, lowFuel.effects);
});

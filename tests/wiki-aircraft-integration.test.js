const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

test('aircraft assembly recipes reference existing Engineer skills', () => {
    const context = vm.createContext({ window: {} });
    for (const file of [
        'wiki/jobs-skills/data/jobs-data.js',
        'wiki/immersive-aircraft/data/ia-catalog.js',
    ]) {
        vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context);
    }

    const engineer = context.window.JS_DATA.jobs.find((job) => job.id === 'engineer');
    assert.ok(engineer, 'Engineer profession is available');
    const skills = new Set(engineer.skills.map((skill) => skill.id));
    const aircraft = context.window.IA_CATALOG.aircraft;
    assert.ok(aircraft.length > 0, 'aircraft catalog is available');
    for (const entry of aircraft) {
        assert.ok(entry.engineerRecipe, `${entry.id} has an assembly recipe`);
        assert.ok(skills.has(entry.engineerRecipe.reqSkill), `${entry.id} requires an existing Engineer skill`);
    }
});

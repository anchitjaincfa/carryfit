import test from "node:test";
import assert from "node:assert/strict";
import { adaptWorkout, demoClient, demoWorkout, exercises, gyms, validateAdaptations } from "../src/engine.js";

test("Harbor Hotel preserves available work and discloses substitutions", () => {
  const result = adaptWorkout(demoWorkout, gyms.harbor.equipment, demoClient);
  assert.equal(result[0].exercise.id, "goblet_squat");
  assert.equal(result[1].exercise.id, "neutral_db_bench");
  assert.equal(result[2].exercise.id, "dumbbell_rdl");
  assert.equal(result[3].status, "unchanged");
  assert.equal(result[3].exercise.id, "cable_row");
  assert.equal(result[4].exercise.id, "farmer_march");
  assert.equal(result[4].exercise.laterality, "bilateral");
  assert.equal(result[0].prescription.loadKg, undefined);
  assert.match(result[0].prescription.loadGuidance, /25 kg/);
});

test("full gym keeps the original workout byte-for-byte at the prescription boundary", () => {
  const result = adaptWorkout(demoWorkout, gyms.full.equipment, demoClient);
  assert.ok(result.every(item => item.status === "unchanged"));
  assert.deepEqual(result.map(item => item.prescription), demoWorkout.items);
});

test("minimal gym exposes a no-match instead of inventing a carry", () => {
  const result = adaptWorkout(demoWorkout, gyms.minimal.equipment, demoClient);
  const carry = result.find(item => item.originalExercise.id === "farmer_carry");
  assert.equal(carry.status, "no_match");
  assert.equal(carry.exercise, null);
  assert.match(carry.reason, /Ask your coach/);
});

test("same input yields identical ordered output", () => {
  const one = adaptWorkout(demoWorkout, gyms.harbor.equipment, demoClient);
  const two = adaptWorkout(demoWorkout, gyms.harbor.equipment, demoClient);
  assert.equal(JSON.stringify(one), JSON.stringify(two));
});

test("all equipment subsets satisfy core safety invariants", () => {
  const equipment = ["dumbbells","bench","cable","bands","treadmill","open_floor","barbell","rack"];
  for (let mask = 0; mask < 2 ** equipment.length; mask++) {
    const available = equipment.filter((_, index) => mask & (1 << index));
    const result = adaptWorkout(demoWorkout, available, demoClient);
    assert.equal(validateAdaptations(result, available), true, `mask ${mask} failed validation`);
    for (const item of result) {
      if (!item.exercise) continue;
      assert.ok(item.exercise.equipment.every(id => available.includes(id)));
      assert.ok(item.prescription.rpe <= item.originalPrescription.rpe);
      if (item.exercise.id !== item.originalExercise.id) assert.equal(item.prescription.loadKg, undefined);
    }
  }
});

test("higher-complexity candidates remain coach-only alternatives", () => {
  const result = adaptWorkout(demoWorkout, gyms.harbor.equipment, demoClient);
  const squat = result.find(item => item.originalExercise.id === "back_squat");
  const elevated = squat.alternatives.find(item => item.exercise.id === "rfe_split_squat");
  assert.equal(elevated.coachOnly, true);
  assert.equal(squat.exercise.id, "goblet_squat");
});

test("client preference justifies neutral grip; removing it selects standard grip", () => {
  const withoutPreference = { ...demoClient, flags: [] };
  const result = adaptWorkout(demoWorkout, gyms.harbor.equipment, withoutPreference);
  assert.equal(result[1].exercise.id, "dumbbell_bench");
});

test("exercise identifiers are unique", () => {
  assert.equal(new Set(exercises.map(item => item.id)).size, exercises.length);
});

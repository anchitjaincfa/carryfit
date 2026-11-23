export const RULESET_VERSION = "carryfit-rules/1.0.0";

export const equipmentCatalog = {
  dumbbells: { label: "Adjustable dumbbells", detail: "up to 25 kg each" },
  bench: { label: "Flat / incline bench" },
  cable: { label: "Single cable stack", detail: "up to 45 kg" },
  bands: { label: "Resistance bands" },
  treadmill: { label: "Treadmill" },
  open_floor: { label: "Open carry lane", detail: "12 m clear" },
  barbell: { label: "Barbell" },
  rack: { label: "Squat rack" }
};

export const gyms = {
  harbor: {
    id: "harbor",
    name: "Harbor Hotel",
    city: "Seattle",
    note: "A capable hotel gym, but no barbell, rack, or clear carry lane.",
    equipment: ["dumbbells", "bench", "cable", "bands", "treadmill"]
  },
  minimal: {
    id: "minimal",
    name: "Terminal Inn",
    city: "Chicago",
    note: "A small cardio room with bands at the front desk.",
    equipment: ["bands", "treadmill"]
  },
  full: {
    id: "full",
    name: "Atlas Club Hotel",
    city: "Austin",
    note: "A full training floor with everything in the assigned session.",
    equipment: ["dumbbells", "bench", "cable", "bands", "treadmill", "open_floor", "barbell", "rack"]
  }
};

export const exercises = [
  { id:"back_squat", name:"Back squat", family:"squat", muscles:["quads","glutes"], intents:["strength"], equipment:["barbell","rack"], complexity:3, impact:1, laterality:"bilateral" },
  { id:"goblet_squat", name:"Goblet squat", family:"squat", muscles:["quads","glutes"], intents:["strength","hypertrophy"], equipment:["dumbbells"], complexity:2, impact:1, laterality:"bilateral", loadCeiling:true },
  { id:"band_squat", name:"Banded squat", family:"squat", muscles:["quads","glutes"], intents:["hypertrophy"], equipment:["bands"], complexity:1, impact:1, laterality:"bilateral", loadCeiling:true },
  { id:"rfe_split_squat", name:"Rear-foot-elevated split squat", family:"squat", muscles:["quads","glutes"], intents:["strength","hypertrophy"], equipment:["dumbbells","bench"], complexity:4, impact:1, laterality:"unilateral", coachOnly:true },

  { id:"barbell_bench", name:"Barbell bench press", family:"horizontal_push", muscles:["chest","triceps"], intents:["strength"], equipment:["barbell","bench"], complexity:3, impact:1, laterality:"bilateral" },
  { id:"dumbbell_bench", name:"Dumbbell bench press", family:"horizontal_push", muscles:["chest","triceps"], intents:["strength","hypertrophy"], equipment:["dumbbells","bench"], complexity:2, impact:1, laterality:"bilateral", loadCeiling:true },
  { id:"neutral_db_bench", name:"Neutral-grip dumbbell bench press", family:"horizontal_push", muscles:["chest","triceps"], intents:["strength","hypertrophy"], equipment:["dumbbells","bench"], complexity:2, impact:1, laterality:"bilateral", loadCeiling:true, requiredFlag:"prefer_neutral_press" },
  { id:"push_up", name:"Push-up", family:"horizontal_push", muscles:["chest","triceps"], intents:["hypertrophy"], equipment:[], complexity:2, impact:1, laterality:"bilateral" },

  { id:"barbell_rdl", name:"Barbell Romanian deadlift", family:"hinge", muscles:["hamstrings","glutes"], intents:["strength"], equipment:["barbell"], complexity:3, impact:1, laterality:"bilateral" },
  { id:"dumbbell_rdl", name:"Dumbbell Romanian deadlift", family:"hinge", muscles:["hamstrings","glutes"], intents:["strength","hypertrophy"], equipment:["dumbbells"], complexity:2, impact:1, laterality:"bilateral", loadCeiling:true },
  { id:"band_good_morning", name:"Banded good morning", family:"hinge", muscles:["hamstrings","glutes"], intents:["hypertrophy"], equipment:["bands"], complexity:2, impact:1, laterality:"bilateral", loadCeiling:true },

  { id:"cable_row", name:"Seated cable row", family:"horizontal_pull", muscles:["upper_back","biceps"], intents:["hypertrophy"], equipment:["cable"], complexity:2, impact:1, laterality:"bilateral" },
  { id:"one_arm_cable_row", name:"One-arm cable row", family:"horizontal_pull", muscles:["upper_back","biceps"], intents:["hypertrophy"], equipment:["cable"], complexity:2, impact:1, laterality:"unilateral" },
  { id:"one_arm_db_row", name:"One-arm dumbbell row", family:"horizontal_pull", muscles:["upper_back","biceps"], intents:["hypertrophy"], equipment:["dumbbells","bench"], complexity:2, impact:1, laterality:"unilateral" },
  { id:"band_row", name:"Resistance-band row", family:"horizontal_pull", muscles:["upper_back","biceps"], intents:["hypertrophy"], equipment:["bands"], complexity:1, impact:1, laterality:"bilateral", loadCeiling:true },

  { id:"farmer_carry", name:"Farmer carry", family:"carry", muscles:["grip","core"], intents:["strength","conditioning"], equipment:["dumbbells","open_floor"], complexity:2, impact:1, laterality:"bilateral" },
  { id:"farmer_march", name:"Dumbbell farmer march", family:"carry", muscles:["grip","core"], intents:["strength","conditioning"], equipment:["dumbbells"], complexity:2, impact:1, laterality:"bilateral", loadCeiling:true },
  { id:"suitcase_march", name:"Suitcase march", family:"carry", muscles:["grip","core"], intents:["conditioning"], equipment:["dumbbells"], complexity:3, impact:1, laterality:"unilateral", coachOnly:true }
];

export const demoClient = {
  id: "alex",
  name: "Alex Rivera",
  coach: "Maya Chen",
  location: "Seattle",
  flags: ["prefer_neutral_press"],
  constraints: ["avoid_painful_overhead"],
  fictional: true
};

export const demoWorkout = {
  id: "strength-a",
  title: "Thursday - Strength A",
  focus: "Full-body strength",
  items: [
    { exerciseId:"back_squat", sets:4, reps:"5", rpe:8, loadKg:100, tempo:"2-1-1", restSec:150 },
    { exerciseId:"barbell_bench", sets:4, reps:"6", rpe:8, loadKg:70, tempo:"2-1-1", restSec:120 },
    { exerciseId:"barbell_rdl", sets:3, reps:"8", rpe:7, loadKg:90, tempo:"3-1-1", restSec:120 },
    { exerciseId:"cable_row", sets:3, reps:"10", rpe:7, loadKg:45, tempo:"2-1-2", restSec:75 },
    { exerciseId:"farmer_carry", sets:3, reps:"40 m", rpe:7, loadKg:24, tempo:"steady", restSec:75 }
  ]
};

const byId = id => exercises.find(exercise => exercise.id === id);
const overlap = (a, b) => a.filter(value => b.includes(value)).length;
const hasEquipment = (exercise, available) => exercise.equipment.every(id => available.includes(id));
const violatesConstraint = (exercise, constraints) =>
  (exercise.contraindications || []).some(tag => constraints.includes(tag));

function prescriptionFor(original, candidate) {
  const next = { ...original, exerciseId: candidate.id };
  delete next.loadKg;

  if (candidate.id === "goblet_squat") return { ...next, reps:"8-10", rpe:Math.min(8, original.rpe), tempo:"3-1-1", loadGuidance:"Heaviest dumbbell up to 25 kg that stays at or below target RPE" };
  if (candidate.id === "band_squat") return { ...next, reps:"12-15", rpe:Math.min(7, original.rpe), tempo:"3-1-1", loadGuidance:"Band tension that stays at or below target RPE" };
  if (candidate.id === "dumbbell_bench" || candidate.id === "neutral_db_bench") return { ...next, reps:"8", rpe:Math.min(8, original.rpe), loadGuidance:"Dumbbells up to 25 kg each; stop at target RPE" };
  if (candidate.id === "push_up") return { ...next, reps:"8-15", rpe:Math.min(7, original.rpe), loadGuidance:"Leave at least 3 reps in reserve" };
  if (candidate.id === "dumbbell_rdl") return { ...next, reps:"10", rpe:Math.min(7, original.rpe), loadGuidance:"Dumbbells up to 25 kg each; stop at target RPE" };
  if (candidate.id === "band_good_morning") return { ...next, reps:"12-15", rpe:Math.min(7, original.rpe), loadGuidance:"Controlled band tension; no barbell load carries over" };
  if (candidate.id === "one_arm_db_row" || candidate.id === "one_arm_cable_row") return { ...next, reps:"10 / side", rpe:Math.min(original.rpe, 7), loadGuidance:"Each side; use the prescribed RPE, not the original total load" };
  if (candidate.id === "band_row") return { ...next, reps:"12-15", rpe:Math.min(original.rpe, 7), loadGuidance:"Band tension that reaches target RPE" };
  if (candidate.id === "farmer_march") return { ...next, reps:"40 sec", rpe:Math.min(original.rpe, 7), loadGuidance:"Two dumbbells; march in place with a stable trunk" };
  return next;
}

function scoreCandidate(originalExercise, candidate) {
  let score = 100;
  score += overlap(originalExercise.muscles, candidate.muscles) * 20;
  score += overlap(originalExercise.intents, candidate.intents) * 12;
  if (originalExercise.laterality === candidate.laterality) score += 14;
  score -= Math.abs(originalExercise.complexity - candidate.complexity) * 5;
  if (candidate.loadCeiling) score -= 2;
  return score;
}

function rationale(originalExercise, candidate, prescription) {
  const rules = ["R1_MOVEMENT_FAMILY", "R2_EQUIPMENT_PRESENT", "R3_CONSTRAINT_CLEAR", "R4_RPE_NOT_INCREASED"];
  if (candidate.loadCeiling) rules.push("R5_LOAD_CEILING_DISCLOSED");
  if (candidate.requiredFlag) rules.push("R8_CLIENT_PREFERENCE");
  if (originalExercise.laterality !== candidate.laterality) rules.push("R6_LATERALITY_DISCLOSED");
  const reasons = [
    `${originalExercise.name} needs equipment this gym does not have.`,
    `${candidate.name} keeps the ${originalExercise.family.replaceAll("_", " ")} pattern and the main training focus.`
  ];
  if (candidate.loadCeiling) reasons.push("The available load is lower, so the prescription changes and the ceiling is shown.");
  if (prescription.reps.includes("side")) reasons.push("The prescription is written per side.");
  return { text: reasons.join(" "), rules };
}

export function adaptWorkout(workout, availableEquipment, client = demoClient) {
  return workout.items.map((item, index) => {
    const originalExercise = byId(item.exerciseId);

    if (hasEquipment(originalExercise, availableEquipment)) {
      return {
        id: `adapt-${index}`,
        status: "unchanged",
        originalExercise,
        exercise: originalExercise,
        originalPrescription: item,
        prescription: { ...item },
        reason: "This gym has the required equipment. No change needed.",
        rules: ["R0_KEEP_WHEN_AVAILABLE"],
        alternatives: []
      };
    }

    const ranked = exercises
      .filter(candidate => candidate.family === originalExercise.family)
      .filter(candidate => candidate.id !== originalExercise.id)
      .filter(candidate => hasEquipment(candidate, availableEquipment))
      .filter(candidate => !violatesConstraint(candidate, client.constraints))
      .filter(candidate => !candidate.requiredFlag || client.flags.includes(candidate.requiredFlag))
      .filter(candidate => candidate.impact <= originalExercise.impact)
      .map(candidate => ({
        candidate,
        score: scoreCandidate(originalExercise, candidate) + (candidate.requiredFlag && client.flags.includes(candidate.requiredFlag) ? 30 : 0),
        coachOnly: candidate.coachOnly || candidate.complexity > originalExercise.complexity
      }))
      .sort((a, b) => b.score - a.score || a.candidate.id.localeCompare(b.candidate.id));

    const automatic = ranked.find(option => !option.coachOnly);
    const alternatives = ranked.slice(0, 3).map(option => ({
      exercise: option.candidate,
      score: option.score,
      coachOnly: option.coachOnly,
      reason: option.coachOnly ? "Coach only: complexity or balance demand is higher." : "Eligible under the current rules."
    }));

    if (!automatic) {
      return {
        id: `adapt-${index}`,
        status: "no_match",
        originalExercise,
        exercise: null,
        originalPrescription: item,
        prescription: null,
        reason: "No suitable substitute with the confirmed equipment and current constraints. Ask your coach.",
        rules: ["R7_NO_SUITABLE_MATCH"],
        alternatives
      };
    }

    const prescription = prescriptionFor(item, automatic.candidate);
    const explanation = rationale(originalExercise, automatic.candidate, prescription);
    return {
      id: `adapt-${index}`,
      status: "substituted",
      originalExercise,
      exercise: automatic.candidate,
      originalPrescription: item,
      prescription,
      reason: explanation.text,
      rules: explanation.rules,
      alternatives
    };
  });
}

export function applyAlternative(adaptation, exerciseId, availableEquipment, client = demoClient) {
  const option = adaptation.alternatives.find(item => item.exercise.id === exerciseId);
  if (!option || option.coachOnly || !hasEquipment(option.exercise, availableEquipment)) throw new Error("Alternative is not rules-eligible");
  const prescription = prescriptionFor(adaptation.originalPrescription, option.exercise);
  const explanation = rationale(adaptation.originalExercise, option.exercise, prescription);
  return { ...adaptation, status:"substituted", exercise:option.exercise, prescription, reason:explanation.text, rules:explanation.rules };
}

export function formatPrescription(rx) {
  if (!rx) return "Coach decision needed";
  const load = rx.loadKg ? ` · ${rx.loadKg} kg` : "";
  const tempo = rx.tempo ? ` · ${rx.tempo} tempo` : "";
  return `${rx.sets} sets x ${rx.reps} · RPE ≤ ${rx.rpe} · ${rx.restSec}s rest${tempo}${load}`;
}

export function validateAdaptations(adaptations, availableEquipment) {
  return adaptations.every(item => {
    if (!item.exercise) return true;
    if (!hasEquipment(item.exercise, availableEquipment)) return false;
    if (hasEquipment(item.originalExercise, availableEquipment) && item.exercise.id !== item.originalExercise.id) return false;
    if (item.exercise.id !== item.originalExercise.id && (item.exercise.complexity > item.originalExercise.complexity || item.exercise.impact > item.originalExercise.impact)) return false;
    if (item.prescription?.rpe > item.originalPrescription.rpe) return false;
    if (item.exercise.id !== item.originalExercise.id && item.prescription?.loadKg) return false;
    return true;
  });
}

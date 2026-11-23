import {
  adaptWorkout, demoClient, demoWorkout, equipmentCatalog, exercises,
  formatPrescription, gyms, RULESET_VERSION, validateAdaptations
} from "./engine.js";

const app = document.querySelector("#app");
const initialState = {
  stage:"readiness", role:"client", readiness:null, gymId:"harbor",
  equipment:[...gyms.harbor.equipment], adaptations:[], decisions:{}, approvedAt:null
};

let state = loadState();

function loadState() {
  try {
    return { ...initialState, ...JSON.parse(sessionStorage.getItem("carryfit-demo") || "{}") };
  } catch {
    return { ...initialState };
  }
}
function saveState() {
  sessionStorage.setItem("carryfit-demo", JSON.stringify(state));
}
function setState(patch) {
  const focusId = document.activeElement?.id;
  const stageChanged = patch.stage !== undefined && patch.stage !== state.stage;
  state = { ...state, ...patch };
  saveState();
  render({ focusId, stageChanged });
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[char]));
}
function exerciseById(id) { return exercises.find(item => item.id === id); }

const stages = [
  ["readiness","Readiness"],["equipment","Equipment"],["review","Review"],
  ["pending","Coach review"],["approved","Ready"]
];
function stageIndex(stage) {
  if (stage === "blocked") return 0;
  if (stage === "coach") return 3;
  if (stage === "rejected") return 3;
  return Math.max(0, stages.findIndex(([id]) => id === stage));
}
function sidebar() {
  const current = stageIndex(state.stage);
  return `
    <aside class="app-sidebar" aria-label="Demo progress">
      <div class="sidebar-profile"><strong>${state.role === "client" ? "Alex Rivera" : "Maya Chen"}</strong><span>${state.role === "client" ? "Travelling · Seattle" : "Coach · 18 active clients"}</span></div>
      <ol class="progress-list">
        ${stages.map(([id,label], index) => `<li class="${index < current ? "done" : index === current ? "current" : ""}"><span class="step-dot">${index < current ? "✓" : index+1}</span>${label}</li>`).join("")}
      </ol>
    </aside>`;
}
function shell(content) {
  return `<div class="app-layout">${sidebar()}<section class="app-main">${content}</section></div>`;
}
function screenHeader(kicker, title, lede) {
  return `<p class="screen-kicker">${kicker}</p><h3 class="screen-title" tabindex="-1">${title}</h3><p class="screen-lede">${lede}</p>`;
}

function readinessScreen() {
  if (state.stage === "blocked") {
    return shell(`${screenHeader("Readiness check","Pause and check in with Maya.","Travel can change how you feel. CarryFit will not generate a plan after a new pain, injury, or illness is reported.")}
      <div class="notice error"><strong>No workout generated.</strong><br>Contact your coach before training. If you have chest pain, severe shortness of breath, dizziness, or another urgent symptom, stop and contact local emergency services.</div>
      <div class="action-row"><button class="secondary-button" data-action="back-readiness">Change answer</button><button class="ghost-button" data-action="reset">Reset demo</button></div>`);
  }
  return shell(`${screenHeader("Step 1 of 5","Quick check before we adapt.","Your latest coach notes may not include something that changed today.")}
    <div class="readiness-box">
      <p class="question">Any new pain, injury, or illness since your last session?</p>
      <div class="choice-row" role="radiogroup" aria-label="Readiness answer">
        <div class="choice"><input type="radio" name="readiness" id="ready-no" value="no" ${state.readiness==="no"?"checked":""}><label for="ready-no"><span aria-hidden="true">✓</span> No, nothing new</label></div>
        <div class="choice"><input type="radio" name="readiness" id="ready-yes" value="yes" ${state.readiness==="yes"?"checked":""}><label for="ready-yes"><span aria-hidden="true">!</span> Yes, something changed</label></div>
      </div>
    </div>
    <p class="microcopy">Suggestions for your coach to review. Not medical advice.</p>
    <div class="action-row"><span></span><button class="primary-button" data-action="readiness-next" ${!state.readiness?"disabled":""}>Continue <span aria-hidden="true">→</span></button></div>`);
}

function equipmentScreen() {
  const selectedGym = gyms[state.gymId];
  return shell(`${screenHeader("Step 2 of 5","What's available today?","Choose a sample hotel, then correct its preloaded equipment list. Nothing is detected from a photo.")}
    <div class="notice"><strong>Demo equipment list.</strong> This sample is preloaded. Confirm every item before continuing.</div>
    <div class="gym-presets" role="group" aria-label="Sample hotel gyms">
      ${Object.values(gyms).map(gym => `<button class="gym-card ${state.gymId===gym.id?"selected":""}" data-gym="${gym.id}" aria-pressed="${state.gymId===gym.id}"><strong>${gym.name}</strong><span>${gym.city}</span><span>${gym.note}</span></button>`).join("")}
    </div>
    <fieldset class="equipment-fieldset">
      <legend>Confirmed equipment at ${selectedGym.name}</legend>
      <div class="equipment-grid">
        ${Object.entries(equipmentCatalog).map(([id,item]) => `<label class="equipment-check"><input id="eq-${id}" type="checkbox" value="${id}" ${state.equipment.includes(id)?"checked":""}><span>${item.label}<small>${item.detail || "available"}</small></span></label>`).join("")}
      </div>
    </fieldset>
    <div class="action-row"><button class="secondary-button" data-action="back-readiness">Back</button><button class="primary-button" data-action="build-plan" ${state.equipment.length===0?"disabled":""}>Build proposed plan <span aria-hidden="true">→</span></button></div>`);
}

function diffCard(item, coach = false) {
  const originalRx = formatPrescription(item.originalPrescription);
  const nextRx = formatPrescription(item.prescription);
  const statusLabel = item.status === "unchanged" ? "No change" : item.status === "substituted" ? "Changed" : "Coach needed";
  const alternativeOptions = item.alternatives.filter(option => !option.coachOnly && option.exercise.id !== item.exercise?.id);
  const coachControls = coach ? `
    ${alternativeOptions.length ? `<label class="microcopy coach-label" for="alt-${item.id}">Eligible alternative</label><select class="coach-select" id="alt-${item.id}" data-alt="${item.id}"><option value="">Keep current recommendation</option>${alternativeOptions.map(option => `<option value="${option.exercise.id}">${option.exercise.name}</option>`).join("")}</select>` : ""}
    <div class="coach-decision">
      <button id="approve-${item.id}" class="secondary-button" data-decision="approve" data-item="${item.id}" ${item.status==="no_match"?"disabled":""}>Approve</button>
      <button id="skip-${item.id}" class="secondary-button" data-decision="skip" data-item="${item.id}">Skip today</button>
      <span class="status-chip ${state.decisions[item.id] ? "unchanged" : "substituted"}">${state.decisions[item.id] || "Needs decision"}</span>
    </div>` : "";
  return `<article class="${coach?"coach-card":"adapt-card"}">
    <div class="adapt-head"><strong>${escapeHtml(item.originalExercise.family.replaceAll("_"," "))}</strong><span class="status-chip ${item.status}">${statusLabel}</span></div>
    <div class="adapt-body">
      <div class="exercise-block"><small>Original</small><strong>${escapeHtml(item.originalExercise.name)}</strong><p>${escapeHtml(originalRx)}</p></div>
      <div class="swap-arrow" aria-hidden="true">${item.status==="unchanged"?"=":"→"}</div>
      <div class="exercise-block"><small>${item.status==="unchanged"?"Kept":"Proposed"}</small><strong>${escapeHtml(item.exercise?.name || "No suitable substitute")}</strong><p>${escapeHtml(nextRx)}</p>${item.prescription?.loadGuidance?`<p><strong>Load:</strong> ${escapeHtml(item.prescription.loadGuidance)}</p>`:""}</div>
    </div>
    <div class="reason">${escapeHtml(item.reason)}<div class="rule-tags">${item.rules.map(rule => `<span class="rule-tag">${rule}</span>`).join("")}</div></div>
    ${coachControls}
  </article>`;
}

function reviewScreen() {
  const changes = state.adaptations.filter(item => item.status === "substituted").length;
  const unchanged = state.adaptations.filter(item => item.status === "unchanged").length;
  const noMatches = state.adaptations.filter(item => item.status === "no_match").length;
  return shell(`${screenHeader("Step 3 of 5","Review every proposed change.",`${gyms[state.gymId].name} · ${state.equipment.length} confirmed equipment items · ${RULESET_VERSION}`)}
    <div class="summary-row"><div><strong>${changes} changed · ${unchanged} unchanged</strong><span>${noMatches ? `${noMatches} need a coach decision` : "Every slot has a rules-eligible option"}</span></div><span class="status-chip substituted">Not approved</span></div>
    <div class="adaptation-list">${state.adaptations.map(item => diffCard(item)).join("")}</div>
    <div class="action-row"><button class="secondary-button" data-action="back-equipment">Edit equipment</button><button class="primary-button" data-action="send-coach">Send to Maya for review <span aria-hidden="true">→</span></button></div>
    <p class="microcopy">Demo only: no message is actually sent.</p>`);
}

function pendingScreen() {
  return shell(`${screenHeader("Step 4 of 5","Waiting for Maya.","The proposed plan is read-only. Alex cannot start until the coach reviews every item.")}
    <div class="pending-panel"><div class="pending-icon" aria-hidden="true">⌛</div><strong>Coach review pending</strong><p>Maya can compare the original and proposed plan, choose eligible alternatives, or skip a slot.</p><button class="primary-button" data-action="view-coach">Switch to Maya's review</button></div>
    <div class="adaptation-list">${state.adaptations.map(item => diffCard(item)).join("")}</div>`);
}

function coachScreen() {
  const decided = Object.keys(state.decisions).length;
  const allDecided = decided === state.adaptations.length;
  return shell(`${screenHeader("Coach queue · 1 request","Alex is waiting at ${gyms[state.gymId].name}.","Review the proposed prescription, not just the exercise name. Higher-complexity options are never auto-applied.")}
    <div class="coach-toolbar"><strong>${decided} / ${state.adaptations.length} decided</strong><span>Rules rerun after every equipment change</span></div>
    <div class="coach-list">${state.adaptations.map(item => diffCard(item, true)).join("")}</div>
    <div class="action-row"><button class="danger-button" data-action="reject-plan">Reject plan</button><button class="primary-button" data-action="approve-plan" ${!allDecided?"disabled":""}>Approve for Alex <span aria-hidden="true">→</span></button></div>`);
}

function approvedScreen() {
  const skipped = Object.values(state.decisions).filter(value => value === "Skip today").length;
  return shell(`${screenHeader("Step 5 of 5","Maya approved your plan.","The approved prescription is ready. Re-check the room before each movement.")}
    <div class="approved-panel"><div class="approved-icon" aria-hidden="true">✓</div><strong>Coach approved</strong><p>${skipped ? `${skipped} slot was skipped today. ` : ""}All other items are cleared for this demo session.</p></div>
    <div class="warning-bar"><strong>Stop training</strong> for sharp pain, chest pain, dizziness, or unusual shortness of breath. Contact local emergency services for urgent symptoms.</div>
    <div class="adaptation-list">${state.adaptations.map(item => {
      if (state.decisions[item.id] === "Skip today") {
        return `<article class="adapt-card"><div class="adapt-head"><strong>${item.originalExercise.name}</strong><span class="status-chip no_match">Skip today</span></div><div class="reason">Maya removed this slot from today's workout.</div></article>`;
      }
      return diffCard(item);
    }).join("")}</div>
    <div class="action-row"><button class="secondary-button" data-action="reset">Start over</button><button class="primary-button" data-action="complete">Mark demo workout complete</button></div>`);
}

function rejectedScreen() {
  return shell(`${screenHeader("Coach review","Maya asked Alex to pause.","The proposed plan was not approved. Check in with your coach before training.")}
    <div class="notice error"><strong>Plan rejected.</strong> No exercises are cleared in this demo.</div>
    <div class="action-row"><button class="secondary-button" data-action="view-coach">Return to review</button><button class="ghost-button" data-action="reset">Reset demo</button></div>`);
}

function render(options = {}) {
  document.querySelectorAll("[data-role]").forEach(button => button.classList.toggle("active", button.dataset.role === state.role));
  if (state.role === "coach" && ["pending","coach"].includes(state.stage)) state.stage = "coach";
  if (state.role === "client" && state.stage === "coach") state.stage = "pending";

  const views = {
    readiness:readinessScreen, blocked:readinessScreen, equipment:equipmentScreen,
    review:reviewScreen, pending:pendingScreen, coach:coachScreen,
    approved:approvedScreen, rejected:rejectedScreen
  };
  app.innerHTML = (views[state.stage] || readinessScreen)();
  requestAnimationFrame(() => {
    if (options.stageChanged) app.querySelector(".screen-title")?.focus({preventScroll:true});
    else if (options.focusId) document.getElementById(options.focusId)?.focus({preventScroll:true});
  });
}

document.addEventListener("change", event => {
  if (event.target.name === "readiness") setState({readiness:event.target.value});
  if (event.target.closest(".equipment-check")) {
    const checked = [...document.querySelectorAll(".equipment-check input:checked")].map(input => input.value);
    setState({equipment:checked});
  }
  if (event.target.matches("[data-alt]") && event.target.value) {
    const itemId = event.target.dataset.alt;
    const selected = exerciseById(event.target.value);
    const adaptations = state.adaptations.map(item => item.id === itemId ? {
      ...item, exercise:selected, status:"substituted",
      prescription:{...item.originalPrescription, exerciseId:selected.id, loadKg:undefined, rpe:Math.min(item.originalPrescription.rpe,7), loadGuidance:"Coach-edited option; use only the displayed RPE ceiling."},
      reason:"Maya selected another rules-eligible option. Equipment and constraint filters still pass."
    } : item);
    setState({adaptations, decisions:{...state.decisions,[itemId]:"Edited"}});
  }
});

document.addEventListener("click", event => {
  const actionTarget = event.target.closest("[data-action]");
  const gymTarget = event.target.closest("[data-gym]");
  const roleTarget = event.target.closest("[data-role]");
  const decisionTarget = event.target.closest("[data-decision]");

  if (roleTarget) {
    const role = roleTarget.dataset.role;
    let stage = state.stage;
    if (role === "coach" && ["pending","coach"].includes(stage)) stage = "coach";
    if (role === "client" && stage === "coach") stage = "pending";
    setState({role,stage});
    return;
  }
  if (gymTarget) {
    const gymId = gymTarget.dataset.gym;
    setState({gymId,equipment:[...gyms[gymId].equipment],adaptations:[],decisions:{}});
    return;
  }
  if (decisionTarget) {
    const itemId = decisionTarget.dataset.item;
    const label = decisionTarget.dataset.decision === "approve" ? "Approved" : "Skip today";
    setState({decisions:{...state.decisions,[itemId]:label}});
    return;
  }
  if (!actionTarget) return;
  const action = actionTarget.dataset.action;
  if (action === "start") { setState({stage:"readiness",role:"client"}); document.querySelector("#demo").scrollIntoView({behavior:"smooth"}); }
  if (action === "readiness-next") setState({stage:state.readiness==="yes"?"blocked":"equipment"});
  if (action === "back-readiness") setState({stage:"readiness"});
  if (action === "back-equipment") setState({stage:"equipment"});
  if (action === "build-plan") {
    const adaptations = adaptWorkout(demoWorkout,state.equipment,demoClient);
    if (!validateAdaptations(adaptations,state.equipment)) {
      app.innerHTML = shell('<div class="notice error"><strong>Plan validation failed.</strong> Reset the demo and try again.</div>');
      return;
    }
    setState({stage:"review",adaptations,decisions:{}});
  }
  if (action === "send-coach") setState({stage:"pending",role:"client"});
  if (action === "view-coach") setState({stage:"coach",role:"coach"});
  if (action === "reject-plan") setState({stage:"rejected",role:"client"});
  if (action === "approve-plan") {
    const unresolved = state.adaptations.some(item => !state.decisions[item.id] || (item.status === "no_match" && state.decisions[item.id] !== "Skip today"));
    if (unresolved) { document.querySelector("#app-status").textContent = "Resolve every item before approval."; return; }
    setState({stage:"approved",role:"client",approvedAt:new Date().toISOString()});
  }
  if (action === "complete") {
    actionTarget.textContent = "Demo workout complete ✓";
    actionTarget.disabled = true;
  }
  if (action === "reset") resetDemo();
});

function resetDemo() {
  state = {...initialState,equipment:[...gyms.harbor.equipment],decisions:{}};
  sessionStorage.removeItem("carryfit-demo");
  render();
}
document.querySelector("#reset-demo").addEventListener("click", resetDemo);
render();

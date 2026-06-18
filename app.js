const FIELDS = {
  id: "序号",
  taskId: "Task ID",
  predecessors: "Predecessors",
  stage: "阶段",
  wbs1: "一级WBS",
  wbs2: "二级WBS",
  task: "任务节点",
  r: "R（执行）",
  a: "A（拍板）",
  c: "C（协同）",
  people: "当前具体人员",
  planStart: "计划开始时间",
  planEnd: "计划完成时间",
  actualStart: "实际开始时间",
  actualEnd: "实际完成时间",
  actualDuration: "实际工期（天）",
  status: "当前状态",
  impact: "项目影响等级（P0-P3）",
  blocker: "当前卡点 / Blocker",
  blockerStatus: "Blocker状态",
  nextAction: "下一动作",
  nextOwner: "下一动作Owner",
  nextDue: "下一动作Due",
  decisionRequired: "是否需要决策",
  decisionOwner: "决策人",
  decisionDue: "决策截止时间",
  escalation: "是否需要升级",
  dod: "Definition of Done / 完成标准",
  version: "当前版本",
  input: "输入物",
  output: "输出物",
  notes: "备注",
};

const RISK_FIELDS = {
  id: "Risk / Blocker ID",
  module: "模块",
  source: "来源任务",
  status: "当前状态",
  impact: "项目影响等级（P0-P3）",
  effect: "影响",
  desc: "当前卡点 / 风险描述",
  action: "当前处理方式",
  owner: "当前处理Owner",
  blockerStatus: "Blocker状态",
  blockerStart: "卡点开始日期",
  blockerDue: "卡点截止时间",
  age: "已卡天数",
  escalation: "是否需要升级",
  trigger: "升级机制",
  decision: "Decision Required?",
  decisionOwner: "决策人",
  decisionDue: "决策截止时间",
  baseline: "原计划完成时间",
  latest: "最新预计完成时间",
  drift: "偏差天数",
  dod: "解决标准（DoD）",
  notes: "备注",
};

const DECISION_FIELDS = {
  id: "决策ID",
  date: "决策日期",
  content: "决策内容",
  owner: "决策人",
  scope: "影响范围",
  synced: "是否已同步",
  status: "当前状态",
  notes: "备注",
};

const ASSET_FIELDS = {
  category: "资产类别",
  linkedTask: "关联任务",
  version: "当前版本",
  lockDate: "Final Lock Date",
  owner: "版本Owner",
  fileLink: "文件链接",
  status: "当前状态",
  dod: "完成标准",
  notes: "备注",
};

const GROUP_OPTIONS = [
  [FIELDS.stage, "按阶段/端口"],
  [FIELDS.wbs1, "按一级WBS"],
  [FIELDS.r, "按R执行方"],
  [FIELDS.a, "按A拍板方"],
  [FIELDS.status, "按状态"],
  [FIELDS.impact, "按影响等级"],
];

const PRESETS = [
  { id: "all", label: "全部任务", groupBy: FIELDS.stage },
  { id: "exec", label: "管理层视图", groupBy: FIELDS.stage },
  { id: "pm", label: "PM视图", groupBy: FIELDS.stage },
  { id: "owner", label: "执行人视图", groupBy: FIELDS.r },
  { id: "logistics", label: "发货落地视图", groupBy: FIELDS.wbs1 },
  { id: "approval", label: "审核视图", groupBy: FIELDS.wbs1 },
];

const state = {
  data: null,
  program: null,
  activeProjectId: "",
  changeLog: [],
  hasUnsavedChanges: false,
  miniEditingId: null,
  projectImportOpen: false,
  reimportProjectId: null,
  addTaskOpen: false,
  riskEditingId: null,
  selectedRiskIds: new Set(),
  decisionEditingId: null,
  assetEditingId: null,
  programLevelFilter: "all",
  view: "program",
  selectedTask: null,
  filters: { search: "", stage: "全部阶段", status: "全部状态" },
  preset: "all",
  groupBy: FIELDS.stage,
  ganttScale: "week",
  collapsed: new Set(),
};

const icons = {
  kanban: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16"/><path d="M6 8h.01M12 12h.01M18 9h.01"/></svg>',
  "layout-dashboard": '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="3" width="7" height="8" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="15" width="7" height="6" rx="1"/></svg>',
  table: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 5h18v14H3z"/><path d="M3 10h18M3 15h18M9 5v14M15 5v14"/></svg>',
  "git-branch": '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="6" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><circle cx="6" cy="19" r="3"/><path d="M6 8v8"/><path d="M9 19h3a6 6 0 0 0 6-6V8"/></svg>',
  "calendar-range": '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M7 14h5M7 18h10"/></svg>',
  route: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="6" cy="19" r="3"/><circle cx="18" cy="5" r="3"/><path d="M8.7 17.1 15.3 6.9"/><path d="M6 5h4a4 4 0 0 1 4 4v1"/></svg>',
  "clipboard-list": '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M9 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-3"/><path d="M8 12h8M8 16h6"/></svg>',
  history: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 3v6h6"/><path d="M12 7v5l3 2"/></svg>',
  "shield-alert": '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M20 13c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V5l8-3 8 3v8Z"/><path d="M12 8v4M12 16h.01"/></svg>',
  "badge-check": '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="m15 7 2 2 4-4"/><path d="M20 12v6a2 2 0 0 1-2 2H6l-4 4V6a2 2 0 0 1 2-2h9"/></svg>',
  layers: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/></svg>',
  search: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
  "refresh-cw": '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/></svg>',
  x: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  chevron: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="m9 18 6-6-6-6"/></svg>',
};

const $ = (selector) => document.querySelector(selector);
const $all = (selector) => [...document.querySelectorAll(selector)];

function iconize() {
  $all("[data-icon]").forEach((node) => {
    node.innerHTML = icons[node.dataset.icon] || "";
  });
}

function cleanStatus(value) {
  return String(value || "Not Started").replaceAll(" ", "");
}

function fmtDate(value) {
  return value || "未填";
}

function shortDate(value) {
  const d = toDate(value);
  return d ? `${d.getMonth() + 1}/${d.getDate()}` : "未填";
}

function fmtDateTime(value) {
  return value ? String(value).replace("T", " ") : "未记录";
}

function toDate(value) {
  if (!value) return null;
  const d = new Date(`${value}T00:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function iso(date) {
  return date.toISOString().slice(0, 10);
}

function daysBetween(a, b) {
  const left = typeof a === "string" ? toDate(a) : a;
  const right = typeof b === "string" ? toDate(b) : b;
  return Math.round((right - left) / 86400000);
}

function dateDeltaFromToday(value) {
  const d = toDate(value);
  const today = toDate(state.data?.today);
  if (!d || !today) return null;
  return daysBetween(today, d);
}

function sortByPlan(tasks) {
  return [...tasks].sort((a, b) => {
    const ad = toDate(a[FIELDS.planStart]) || toDate(a[FIELDS.planEnd]) || new Date(8640000000000000);
    const bd = toDate(b[FIELDS.planStart]) || toDate(b[FIELDS.planEnd]) || new Date(8640000000000000);
    return ad - bd || Number(a._row) - Number(b._row);
  });
}

function safeText(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  })[char]);
}

function taskMatches(task) {
  const search = state.filters.search.trim().toLowerCase();
  const haystack = [
    task[FIELDS.task],
    task[FIELDS.stage],
    task[FIELDS.wbs1],
    task[FIELDS.r],
    task[FIELDS.a],
    task[FIELDS.people],
    task[FIELDS.blocker],
  ].join(" ").toLowerCase();
  return (!search || haystack.includes(search))
    && (state.filters.stage === "全部阶段" || task[FIELDS.stage] === state.filters.stage)
    && (state.filters.status === "全部状态" || task[FIELDS.status] === state.filters.status)
    && presetMatches(task);
}

function filteredTasks() {
  return (state.data?.tasks || []).filter(taskMatches);
}

function presetMatches(task) {
  if (state.preset === "exec") {
    return task[FIELDS.status] === "Blocked"
      || task[FIELDS.status] === "Waiting"
      || task[FIELDS.impact] === "P0"
      || task[FIELDS.impact] === "P1"
      || task[FIELDS.escalation] === "Yes"
      || task[FIELDS.decisionRequired] === "Yes";
  }
  if (state.preset === "owner") {
    return !["Completed", "Cancelled"].includes(task[FIELDS.status]);
  }
  if (state.preset === "logistics") {
    return `${task[FIELDS.stage]} ${task[FIELDS.wbs1]} ${task[FIELDS.wbs2]} ${task[FIELDS.task]}`.includes("发货")
      || `${task[FIELDS.stage]} ${task[FIELDS.wbs1]} ${task[FIELDS.wbs2]} ${task[FIELDS.task]}`.includes("物流")
      || `${task[FIELDS.stage]} ${task[FIELDS.wbs1]} ${task[FIELDS.wbs2]} ${task[FIELDS.task]}`.includes("安装")
      || `${task[FIELDS.stage]} ${task[FIELDS.wbs1]} ${task[FIELDS.wbs2]} ${task[FIELDS.task]}`.includes("尾程");
  }
  if (state.preset === "approval") {
    return `${task[FIELDS.stage]} ${task[FIELDS.wbs1]} ${task[FIELDS.wbs2]} ${task[FIELDS.task]}`.includes("审核")
      || `${task[FIELDS.stage]} ${task[FIELDS.wbs1]} ${task[FIELDS.wbs2]} ${task[FIELDS.task]}`.includes("签样")
      || `${task[FIELDS.stage]} ${task[FIELDS.wbs1]} ${task[FIELDS.wbs2]} ${task[FIELDS.task]}`.includes("Approval");
  }
  return true;
}

function groupTasks(tasks, field = state.groupBy) {
  return tasks.reduce((acc, task) => {
    const key = task[field] || "未分组";
    acc[key] ||= [];
    acc[key].push(task);
    return acc;
  }, {});
}

function isOpenTask(task) {
  return !["Completed", "Cancelled"].includes(task[FIELDS.status]);
}

function isCriticalTask(task) {
  return isOpenTask(task)
    && (
      ["P0", "P1"].includes(task[FIELDS.impact])
      || ["Blocked", "Waiting"].includes(task[FIELDS.status])
      || task[FIELDS.escalation] === "Yes"
      || task[FIELDS.decisionRequired] === "Yes"
      || Boolean(task[FIELDS.blocker])
      || Math.abs(Number(task._baselineDriftDays) || 0) >= 2
      || `${task[FIELDS.task]} ${task[FIELDS.wbs1]} ${task[FIELDS.wbs2]}`.includes("MKD")
      || `${task[FIELDS.task]} ${task[FIELDS.wbs1]} ${task[FIELDS.wbs2]}`.includes("Final Approval")
    );
}

function criticalReason(task) {
  const reasons = [];
  if (task[FIELDS.impact] === "P0") reasons.push("P0 影响MKD");
  else if (task[FIELDS.impact] === "P1") reasons.push("P1 关键路径");
  if (task[FIELDS.status] === "Blocked") reasons.push("Blocked");
  if (task[FIELDS.status] === "Waiting") reasons.push("Waiting");
  if (task[FIELDS.escalation] === "Yes") reasons.push("需升级");
  if (task[FIELDS.decisionRequired] === "Yes") reasons.push("需决策");
  if (task[FIELDS.blocker]) reasons.push("有卡点");
  const drift = Number(task._baselineDriftDays) || 0;
  if (drift > 0) reasons.push(`偏差 +${drift}d`);
  return reasons.length ? reasons : ["关键节点"];
}

function predecessorTasks(task, allTasks = state.data.tasks) {
  const byId = new Map(allTasks.map((item) => [String(item[FIELDS.taskId] || "").trim(), item]));
  const explicit = String(task[FIELDS.predecessors] || "")
    .split(/[,;，；\s]+/)
    .map((item) => item.trim())
    .filter(Boolean)
    .map((id) => byId.get(id))
    .filter(Boolean);
  if (explicit.length) return explicit;
  const sameLane = sortByPlan(allTasks.filter((item) => item !== task && item[FIELDS.stage] === task[FIELDS.stage]));
  const taskStart = toDate(task[FIELDS.planStart]) || toDate(task[FIELDS.planEnd]);
  if (!taskStart) return [];
  const previous = sameLane
    .filter((item) => {
      const end = toDate(item[FIELDS.planEnd]) || toDate(item[FIELDS.planStart]);
      return end && end <= taskStart;
    })
    .at(-1);
  return previous ? [previous] : [];
}

function dependencyHint(task, allTasks = state.data.tasks) {
  const previous = predecessorTasks(task, allTasks)[0];
  if (!previous) return "";
  return `<div class="dependency-hint">← ${safeText(previous[FIELDS.task])}</div>`;
}

function taskDueInfo(task) {
  const candidates = [
    { value: task[FIELDS.nextDue], label: "下一动作Due" },
    { value: task[FIELDS.planEnd], label: "计划完成" },
    { value: task[FIELDS.decisionDue], label: "决策截止" },
  ]
    .map((item) => ({ ...item, date: toDate(item.value) }))
    .filter((item) => item.date);
  if (!candidates.length) return { value: "", label: "未排期", date: null };
  candidates.sort((a, b) => a.date - b.date);
  return candidates[0];
}

function taskDueDate(task) {
  return taskDueInfo(task).date;
}

function daysFromToday(task) {
  const due = taskDueDate(task);
  if (!due) return null;
  return daysBetween(toDate(state.data.today), due);
}

function pmTodayBuckets() {
  const tasks = state.data.tasks;
  const dueToday = tasks
    .filter((task) => isOpenTask(task))
    .filter((task) => daysFromToday(task) === 0)
    .sort((a, b) => taskDueDate(a) - taskDueDate(b));
  const dueSoon = tasks
    .filter((task) => isOpenTask(task))
    .filter((task) => {
      const delta = daysFromToday(task);
      return delta !== null && delta > 0 && delta <= 7;
    })
    .sort((a, b) => taskDueDate(a) - taskDueDate(b));
  const overdue = tasks
    .filter((task) => isOpenTask(task))
    .filter((task) => {
      const delta = daysFromToday(task);
      return delta !== null && delta < 0;
    })
    .sort((a, b) => taskDueDate(a) - taskDueDate(b));
  const blockers = tasks
    .filter((task) => isOpenTask(task))
    .filter((task) => task[FIELDS.status] === "Blocked" || task[FIELDS.blocker])
    .sort((a, b) => (Number(b["已卡天数"]) || 0) - (Number(a["已卡天数"]) || 0));
  const escalations = tasks
    .filter((task) => isOpenTask(task))
    .filter((task) => task[FIELDS.escalation] === "Yes" || task[FIELDS.decisionRequired] === "Yes");
  return { todayMustPush: dueToday, dueSoon, overdue, blockers, escalations };
}

function compactAssociationText(value) {
  return String(value || "").toLowerCase().replace(/\s+/g, "").replace(/[，,。./\\|｜、:：;；（）()【】\[\]<>《》-]/g, "");
}

function isAssociatedText(source, target) {
  const left = compactAssociationText(source);
  const right = compactAssociationText(target);
  if (!left || !right) return false;
  return left === right || left.includes(right) || right.includes(left);
}

function taskBlockerAsRisk(task) {
  const blocker = task[FIELDS.blocker] || "";
  if (!blocker) return null;
  return {
    _virtualRisk: true,
    _row: `task:${task._row}`,
    [RISK_FIELDS.id]: `TASK-BLOCKER-${task._row}`,
    [RISK_FIELDS.module]: task[FIELDS.stage] || task[FIELDS.wbs1] || "",
    [RISK_FIELDS.source]: task[FIELDS.task] || "",
    [RISK_FIELDS.status]: task[FIELDS.status] || "Open",
    [RISK_FIELDS.impact]: task[FIELDS.impact] || "P3",
    [RISK_FIELDS.desc]: blocker,
    [RISK_FIELDS.action]: task[FIELDS.nextAction] || "",
    [RISK_FIELDS.owner]: task[FIELDS.nextOwner] || task[FIELDS.r] || "",
    [RISK_FIELDS.blockerStatus]: task[FIELDS.blockerStatus] || task[FIELDS.status] || "Open",
    [RISK_FIELDS.blockerStart]: task[FIELDS.planStart] || "",
    [RISK_FIELDS.blockerDue]: task[FIELDS.nextDue] || task[FIELDS.planEnd] || "",
    [RISK_FIELDS.notes]: "来自 Master Timeline 的当前卡点字段，可在任务详情上方“当前卡点 / Blocker”处编辑。",
  };
}

function taskAssociations(task) {
  const name = task[FIELDS.task] || "";
  const taskId = task[FIELDS.taskId] || "";
  const decisionId = task["关联决策ID"] || "";
  const risks = (state.data.risks || []).filter((risk) => {
    const source = risk["来源任务"] || "";
    if (!source || !name) return false;
    return isAssociatedText(source, name) || (taskId && isAssociatedText(source, taskId));
  });
  const decisions = (state.data.decisions || []).filter((decision) => {
    const id = decision["决策ID"] || "";
    const scope = decision["影响范围"] || "";
    const wbs2 = task[FIELDS.wbs2] || "";
    const wbs1 = task[FIELDS.wbs1] || "";
    return (decisionId && id && decisionId.includes(id)) || (wbs2 && scope.includes(wbs2)) || (wbs1 && scope.includes(wbs1)) || isAssociatedText(scope, name);
  });
  const assets = (state.data.assets || []).filter((asset) => {
    const linked = asset["关联任务"] || "";
    if (!linked || !name) return false;
    return isAssociatedText(linked, name) || (taskId && isAssociatedText(linked, taskId));
  });
  return { risks, decisions, assets };
}

function toast(message) {
  const node = $("#toast");
  node.textContent = message;
  node.classList.add("show");
  clearTimeout(node._timer);
  node._timer = setTimeout(() => node.classList.remove("show"), message.length > 40 ? 5200 : 2400);
}

function setProjectTitle() {
  const node = $("#projectTitle");
  const isProgram = state.view === "program";
  node.textContent = isProgram ? "Program Dashboard" : state.data?.projectName || "PMO 项目管理控制台";
  node.contentEditable = isProgram ? "false" : "true";
  node.classList.toggle("editable-title", !isProgram);
  node.title = isProgram ? "项目组合总览" : "点击可编辑项目标题，回车或失焦保存";
}

async function saveProjectTitle() {
  if (state.view === "program" || !state.data) return;
  const node = $("#projectTitle");
  const nextName = node.textContent.trim();
  if (!nextName || nextName === state.data.projectName) {
    setProjectTitle();
    return;
  }
  const response = await fetch("/api/config", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ projectName: nextName }),
  });
  const payload = await response.json();
  if (!response.ok || !payload.ok) {
    toast(payload.error || "标题保存失败");
    setProjectTitle();
    return;
  }
  state.data.projectName = payload.projectName;
  await loadProgram();
  setProjectTitle();
  toast("项目标题已保存");
}

async function loadChangeLog(limit = 12) {
  try {
    const response = await fetch(`/api/change-log?limit=${limit}`);
    const payload = await response.json();
    state.changeLog = payload.items || [];
  } catch {
    state.changeLog = [];
  }
}

async function loadProgram() {
  try {
    const response = await fetch(`/api/projects?_=${Date.now()}`);
    const payload = await response.json();
    if (!response.ok || !payload.ok) throw new Error(payload.error || "读取项目总览失败");
    state.program = payload;
  } catch (error) {
    state.program = { projects: [], counts: { total: 0, red: 0, yellow: 0, green: 0, needIntervention: 0 }, error: error.message };
  }
}

function renderSyncStatus() {
  const node = $("#syncStatus");
  if (!node || !state.data) return;
  const sync = state.data.sync || {};
  const isLocked = Boolean(sync.locked);
  node.innerHTML = `
    <div class="sync-card ${isLocked ? "locked" : "ready"}">
      <div class="sync-main">
        <span class="sync-dot"></span>
        <strong>${isLocked ? "Excel 文件被占用" : "Excel 已连接"}</strong>
        <span title="${safeText(sync.workbookPath || "")}">${safeText(sync.workbookPath || "未绑定工作簿")}</span>
      </div>
      <div class="sync-pills">
        <span class="sync-pill">最近读取：${fmtDateTime(sync.lastReadAt)}</span>
        <span class="sync-pill">最近保存：${fmtDateTime(sync.lastSaveAt)}</span>
        <span class="sync-pill">文件修改：${fmtDateTime(sync.workbookModifiedAt)}</span>
        <span class="sync-pill">冲突保护：ON</span>
        ${state.hasUnsavedChanges ? `<span class="sync-pill dirty">有未保存修改</span>` : ""}
        ${isLocked ? `<span class="sync-pill danger">${safeText(sync.lockReason || "保存前请关闭 Excel")}</span>` : ""}
      </div>
    </div>`;
}

async function loadData(projectId = state.activeProjectId || "") {
  const query = projectId ? `projectId=${encodeURIComponent(projectId)}&` : "";
  const [dataResponse] = await Promise.all([
    fetch(`/api/data?${query}_=${Date.now()}`),
    loadProgram(),
  ]);
  const payload = await dataResponse.json();
  if (!dataResponse.ok) throw new Error(payload.error || "读取 Excel 失败");
  state.data = payload;
  state.activeProjectId = payload.projectId || projectId || "";
  state.hasUnsavedChanges = false;
  state.riskEditingId = null;
  state.selectedRiskIds.clear();
  state.decisionEditingId = null;
  state.assetEditingId = null;
  setProjectTitle();
  await loadChangeLog();
  hydrateFilters();
  render();
}

function hydrateFilters() {
  const stages = ["全部阶段", ...new Set(state.data.tasks.map((t) => t[FIELDS.stage]).filter(Boolean))];
  const statuses = ["全部状态", ...state.data.options.statuses];
  $("#stageFilter").innerHTML = stages.map((s) => `<option ${s === state.filters.stage ? "selected" : ""}>${safeText(s)}</option>`).join("");
  $("#statusFilter").innerHTML = statuses.map((s) => `<option ${s === state.filters.status ? "selected" : ""}>${safeText(s)}</option>`).join("");
  $("#groupBySelect").innerHTML = GROUP_OPTIONS.map(([field, label]) => `<option value="${safeText(field)}" ${field === state.groupBy ? "selected" : ""}>${safeText(label)}</option>`).join("");
}

function metric(label, value) {
  return `<div class="metric"><small>${safeText(label)}</small><strong>${safeText(value)}</strong></div>`;
}

function renderPresetBar() {
  if (state.view === "program") {
    $("#presetBar").innerHTML = "";
    return;
  }
  $("#presetBar").innerHTML = `
    <div class="preset-chips">
      ${PRESETS.map((preset) => `<button class="preset-chip ${state.preset === preset.id ? "active" : ""}" data-preset="${preset.id}">${preset.label}</button>`).join("")}
    </div>`;
}

function renderProgram() {
  const program = state.program || { projects: [], counts: {} };
  const counts = program.counts || {};
  const projects = program.projects || [];
  const miniProjects = program.miniProjects || [];
  const miniCounts = program.miniCounts || {};
  const activeMini = state.miniEditingId === "new" ? null : miniProjects.find((item) => item["Mini Project ID"] === state.miniEditingId);
  const level3Projects = projects.filter((item) => (item.level || "Level 3") === "Level 3");
  const level4Projects = projects.filter((item) => (item.level || "Level 3") === "Level 4");
  const level2Progress = levelProgressFromMini(miniCounts);
  const level3Progress = levelProgressFromProjects(level3Projects);
  const level4Progress = levelProgressFromProjects(level4Projects);
  const portfolioProgress = combineProgress([level2Progress, level3Progress, level4Progress]);
  $("#programView").innerHTML = `
    <section class="program-hero">
      <div>
        <p class="eyebrow">Program Portfolio</p>
        <h2>项目分级管理总览</h2>
        <p>Level 2 管小项目池，Level 3 管标准项目，Level 4 管大型项目组合。先分级，再决定用多重的管理方式。</p>
        <div class="portfolio-progress-hero">
          <div class="portfolio-progress-number">${portfolioProgress.percent}%</div>
          <div>
            <strong>整体当前进度</strong>
            <span>${portfolioProgress.done}/${portfolioProgress.total} 个任务/事项已完成；Blocked ${portfolioProgress.blocked}，Waiting ${portfolioProgress.waiting}。</span>
          </div>
        </div>
      </div>
      <div class="program-scoreboard">
        ${metric("项目总数", counts.total || 0)}
        ${metric("Level 2", counts.level2 || 0)}
        ${metric("Level 3", counts.level3 || 0)}
        ${metric("Level 4", counts.level4 || 0)}
        ${metric("High", miniCounts.highPriority || 0)}
        ${metric("需介入", counts.needIntervention || 0)}
      </div>
    </section>
    <section class="portfolio-progress-grid">
      ${portfolioProgressCard("Level 2 小项目池", level2Progress, "green", "Mini Project Tracker")}
      ${portfolioProgressCard("Level 3 标准项目", level3Progress, "blue", "Project Timeline + RACI")}
      ${portfolioProgressCard("Level 4 大型项目", level4Progress, "red", "Program Dashboard")}
    </section>
    <section class="level-system">
      ${levelCard("Level 2", "小项目 / Mini Project", "有起点终点、需要推动，但节点不多。", "Mini Project Tracker", ["Priority", "Next Action", "Blocker", "SLA", "Decision"])}
      ${levelCard("Level 3", "标准项目 / Project", "多个节点、多方协作，需要排期、RACI 与风险管理。", "Project Timeline + RACI", ["Timeline", "RACI", "Risk/Blocker", "Decision Log"])}
      ${levelCard("Level 4", "大型项目 / Program", "跨多个项目、客户或团队，需要组合管理和资源决策。", "Program Dashboard", ["Resource", "ROI", "Decision Log", "Portfolio View"])}
    </section>
    <section class="panel import-project-panel">
      <div class="panel-head">
        <div>
          <p class="eyebrow">Import</p>
          <h2>导入 Excel 项目</h2>
        </div>
        <button class="primary-btn" id="toggleImportProjectBtn">${state.projectImportOpen ? "收起导入" : "导入新项目"}</button>
      </div>
      ${state.projectImportOpen ? projectImportForm() : `<p class="subtle">粘贴 PMO Excel 文件路径，系统会读取 Master Timeline，并自动识别为 Level 3 或 Level 4。</p>`}
    </section>
    <section class="panel mini-panel">
      <div class="panel-head">
        <div>
          <p class="eyebrow">Level 2</p>
          <h2>Mini Project Tracker / 小项目池</h2>
        </div>
        <div class="meta">
          <span>Open: ${miniCounts.open || 0}</span>
          <span>Blocked: ${miniCounts.blocked || 0}</span>
          <span>Decision: ${miniCounts.decisionNeeded || 0}</span>
          <button class="primary-btn" id="newMiniProjectBtn">新建 Level 2</button>
        </div>
      </div>
      <p class="subtle">同步文件：${safeText(program.miniTrackerPath || "mini_projects.xlsx")}</p>
      ${state.miniEditingId ? miniProjectForm(activeMini) : ""}
      <div class="mini-pool-table">
        <div class="mini-pool-head">
          <span>项目事项</span><span>当前进度</span><span>状态</span><span>优先级</span><span>当前卡点</span><span>上次跟进</span><span>下次跟进</span><span>同步</span><span>决策</span>
        </div>
        ${miniProjects.map(miniProjectRow).join("") || `<p class="subtle">暂无 Level 2 小项目。点击“新建 Level 2”开始记录。</p>`}
      </div>
      <div class="mini-grid">
        ${miniProjects.map(miniProjectCard).join("")}
      </div>
    </section>
    <section class="panel level-project-panel level-3-panel">
      <div class="panel-head">
        <div>
          <p class="eyebrow">Level 3</p>
          <h2>标准项目 / Project</h2>
        </div>
        <span>多节点、多方协作：Timeline + RACI + Risk/Blocker</span>
      </div>
      <div class="program-grid">
        ${level3Projects.map(projectCard).join("") || `<p class="subtle">${safeText(program.error || "暂无 Level 3 标准项目。可在 projects.json 中设置 level：Level 3。")}</p>`}
      </div>
    </section>
    <section class="panel level-project-panel level-4-panel">
      <div class="panel-head">
        <div>
          <p class="eyebrow">Level 4</p>
          <h2>大型项目 / Program</h2>
        </div>
        <span>跨项目/跨团队：Program Dashboard + Resource + ROI + Decision Log</span>
      </div>
      <div class="program-grid">
        ${level4Projects.map(projectCard).join("") || `<p class="subtle">暂无 Level 4 大型项目。后续可在 projects.json 中设置 level：Level 4。</p>`}
      </div>
    </section>
    <section class="panel program-table-panel">
      <div class="panel-head"><h2>管理层一页表</h2><span>Portfolio View</span></div>
      <table class="table">
        <thead><tr><th>Level</th><th>项目</th><th>当前状态</th><th>最大风险 / Blocker</th><th>下个关键节点 / Next Action</th><th>最终节点 / 预计结束</th></tr></thead>
        <tbody>
        ${miniProjects.map((project) => `
          <tr class="mini-row" data-mini-id="${safeText(project["Mini Project ID"])}">
            <td>Level 2</td>
            <td><strong>${safeText(project["项目事项"])}</strong><div class="subtle">${safeText(project.Owner || "")}</div></td>
            <td><span class="status ${cleanStatus(project["当前状态"])}">${safeText(project["当前状态"] || "Not Started")}</span></td>
            <td>${safeText(project["当前卡点"] || "暂无")}</td>
            <td>${safeText(project["下次跟进时间"] || "")} ${safeText(project["下一步动作"] || "")}</td>
            <td><strong>${fmtDate(project["Due Date"])} ${safeText(project["完成标准"] || project["最终结果"] || "未填最终节点")}</strong></td>
          </tr>`).join("")}
        ${projects.map((project) => `
          <tr class="program-row" data-project-id="${safeText(project.id)}">
            <td>${safeText(project.level || "Level 3")}</td>
            <td><strong>${safeText(project.name)}</strong><div class="subtle">${safeText(project.channel || "")} · ${safeText(project.type || "")}</div></td>
            <td><span class="health-light ${healthClass(project.health)}">${safeText(project.health || project.statusText || "灰灯")}</span></td>
            <td>${safeText(project.maxRisk || "暂无")}</td>
            <td>${safeText(project.nextKeyDate || "")} ${safeText(project.nextKeyNode || "")}</td>
            <td><strong>${fmtDate(project.expectedEndDate)} ${safeText(project.finalNode || "未识别最终节点")}</strong></td>
          </tr>`).join("")}</tbody>
      </table>
    </section>`;
}


function projectImportForm() {
  return `
    <form id="projectImportForm" class="project-import-form">
      <label class="wide"><span>Excel 文件路径 *</span><input name="workbookPath" required placeholder="D:\\Users\\...\\项目管理.xlsx" /></label>
      <label><span>项目名称</span><input name="projectName" placeholder="留空则使用文件名" /></label>
      <label><span>Level</span><select name="level"><option value="Auto">自动识别</option><option value="Level 3">Level 3</option><option value="Level 4">Level 4</option></select></label>
      <label><span>渠道</span><input name="channel" placeholder="例如：BBY" /></label>
      <label><span>类型</span><input name="type" placeholder="例如：POP / Launch" /></label>
      <div class="mini-form-actions">
        <button class="primary-btn" type="submit">导入项目</button>
        <button class="secondary-btn" type="button" id="cancelImportProjectBtn">取消</button>
      </div>
    </form>`;
}

function levelFilterButton(level, label) {
  return `<button class="level-filter ${state.programLevelFilter === level ? "active" : ""}" data-program-level="${safeText(level)}">${safeText(label)}</button>`;
}

function levelCard(level, title, desc, method, tags) {
  return `
    <article class="level-card ${level.replace(" ", "-").toLowerCase()}">
      <span>${safeText(level)}</span>
      <h3>${safeText(title)}</h3>
      <p>${safeText(desc)}</p>
      <strong>${safeText(method)}</strong>
      <div>${tags.map((tag) => `<em>${safeText(tag)}</em>`).join("")}</div>
    </article>`;
}

function levelProgressFromMini(miniCounts) {
  const total = Number(miniCounts.total || 0);
  const done = Number(miniCounts.completed || 0);
  return {
    total,
    done,
    percent: total ? Math.round((done / Math.max(total - Number(miniCounts.cancelled || 0), 1)) * 100) : 0,
    blocked: Number(miniCounts.blocked || 0),
    waiting: Number(miniCounts.waiting || 0),
    open: Number(miniCounts.open || 0),
    projects: total,
  };
}

function levelProgressFromProjects(projects) {
  const total = projects.reduce((sum, project) => sum + Number(project.taskCount || 0), 0);
  const done = projects.reduce((sum, project) => sum + Number(project.completed || 0), 0);
  const cancelled = projects.reduce((sum, project) => sum + Number(project.cancelled || 0), 0);
  return {
    total,
    done,
    percent: total ? Math.round((done / Math.max(total - cancelled, 1)) * 100) : 0,
    blocked: projects.reduce((sum, project) => sum + Number(project.blocked || 0), 0),
    waiting: projects.reduce((sum, project) => sum + Number(project.waiting || 0), 0),
    open: Math.max(total - done - cancelled, 0),
    projects: projects.length,
  };
}

function combineProgress(items) {
  const total = items.reduce((sum, item) => sum + item.total, 0);
  const done = items.reduce((sum, item) => sum + item.done, 0);
  const blocked = items.reduce((sum, item) => sum + item.blocked, 0);
  const waiting = items.reduce((sum, item) => sum + item.waiting, 0);
  return { total, done, blocked, waiting, percent: total ? Math.round((done / total) * 100) : 0 };
}

function portfolioProgressCard(title, progress, tone, subtitle) {
  return `
    <article class="portfolio-progress-card ${tone}">
      <div class="portfolio-progress-card-head">
        <div>
          <small>${safeText(subtitle)}</small>
          <h3>${safeText(title)}</h3>
        </div>
        <strong>${progress.percent}%</strong>
      </div>
      <div class="progress-track"><span style="width:${Math.min(progress.percent, 100)}%"></span></div>
      <div class="progress-stats">
        <span>${progress.projects} 项</span>
        <span>${progress.done}/${progress.total} 完成</span>
        <span>${progress.open} 未完成</span>
        <span>${progress.blocked} Blocked</span>
        <span>${progress.waiting} Waiting</span>
      </div>
    </article>`;
}

const MINI_STATUS_OPTIONS = ["Not Started", "In Progress", "Waiting", "Blocked", "Completed", "Cancelled"];
const MINI_PRIORITY_OPTIONS = ["High", "Medium", "Low"];
const MINI_RISK_OPTIONS = ["P0：影响合同/付款/上线/客户关系", "P1：影响关键路径", "P2：影响局部事项", "P3：普通事项"];
const YES_NO_OPTIONS = ["No", "Yes"];
const CLOSE_TYPE_OPTIONS = ["", "Completed", "Cancelled", "Merged into larger project", "Transferred to another owner", "No longer needed"];

function optionList(options, selected) {
  return options.map((value) => `<option value="${safeText(value)}" ${selected === value ? "selected" : ""}>${safeText(value || "未选择")}</option>`).join("");
}

function inputField(label, name, value = "", type = "text", extra = "") {
  return `<label><span>${safeText(label)}</span><input type="${type}" name="${safeText(name)}" value="${safeText(value || "")}" ${extra} /></label>`;
}

function textField(label, name, value = "", extra = "") {
  return `<label class="wide"><span>${safeText(label)}</span><textarea name="${safeText(name)}" ${extra}>${safeText(value || "")}</textarea></label>`;
}

function selectField(label, name, options, value = "") {
  return `<label><span>${safeText(label)}</span><select name="${safeText(name)}">${optionList(options, value)}</select></label>`;
}

function miniProjectForm(project = null) {
  const item = project || {};
  const editing = Boolean(item["Mini Project ID"]);
  return `
    <form id="miniProjectForm" class="mini-form expanded">
      <input type="hidden" name="Mini Project ID" value="${safeText(item["Mini Project ID"] || "")}" />
      <div class="mini-form-title">
        <div><strong>${editing ? "编辑 Level 2 小项目" : "创建 Level 2 小项目"}</strong><span>核心是：状态、卡点、下一步、决策、升级。</span></div>
        <button class="secondary-btn" type="button" id="cancelMiniProjectBtn">收起</button>
      </div>
      <h4>1. 基础定义</h4>
      ${inputField("项目事项 *", "项目事项", item["项目事项"], "text", "required placeholder='例如：GMA补充协议 / Shopify权限开通'")}
      ${inputField("项目类型", "项目类型", item["项目类型"], "text", "placeholder='合同 / 权限 / PO / 客户确认 / 付款'")}
      ${textField("项目目标 *", "项目目标", item["项目目标"], "required placeholder='这件小项目最终要达成什么'")}
      ${inputField("Owner *", "Owner", item.Owner, "text", "required placeholder='职位：人名'")}
      ${inputField("相关方 *", "相关方", item["相关方"], "text", "required placeholder='客户 / 法务 / 财务 / 供应商 / 内部团队'")}
      <h4>2. 推进状态</h4>
      ${selectField("当前状态 *", "当前状态", MINI_STATUS_OPTIONS, item["当前状态"] || "Not Started")}
      ${selectField("优先级 *", "优先级", MINI_PRIORITY_OPTIONS, item["优先级"] || "Medium")}
      ${selectField("风险等级 *", "风险等级", MINI_RISK_OPTIONS, item["风险等级"] || "P3：普通事项")}
      ${inputField("当前卡点 *", "当前卡点", item["当前卡点"], "text", "required placeholder='无卡点可写：无'")}
      ${inputField("卡点开始日期", "卡点开始日期", item["卡点开始日期"], "date")}
      ${inputField("已卡天数", "已卡天数", item["已卡天数"], "number", "min='0' placeholder='可自动计算，也可手填'")}
      <h4>3. 下一步动作</h4>
      ${inputField("下一步动作 *", "下一步动作", item["下一步动作"], "text", "required placeholder='下一步具体要做什么'")}
      ${inputField("下一步Owner *", "下一步Owner", item["下一步Owner"], "text", "required placeholder='谁来推进下一步'")}
      ${inputField("上一次跟进时间", "上一次跟进时间", item["上一次跟进时间"], "date")}
      ${inputField("下次跟进时间", "下次跟进时间", item["下次跟进时间"], "date")}
      ${inputField("Due Date *", "Due Date", item["Due Date"], "date", "required")}
      ${inputField("SLA / 回复时限", "SLA / 回复时限", item["SLA / 回复时限"], "text", "placeholder='例如：外部客户2个工作日无回复则follow up'")}
      <h4>4. 决策 / 影响 / 升级</h4>
      ${selectField("是否需要决策 *", "是否需要决策", YES_NO_OPTIONS, item["是否需要决策"] || "No")}
      ${inputField("决策人 *", "决策人", item["决策人"], "text", "required placeholder='不需要决策可写：无'")}
      ${inputField("影响范围", "影响范围", item["影响范围"], "text", "placeholder='合同 / 付款 / 上线 / 客户关系 / 出货'")}
      ${inputField("依赖事项", "依赖事项", item["依赖事项"], "text", "placeholder='依赖谁或哪个前置事项'")}
      ${selectField("是否影响其他项目", "是否影响其他项目", YES_NO_OPTIONS, item["是否影响其他项目"] || "No")}
      ${inputField("影响项目", "影响项目", item["影响项目"], "text", "placeholder='GMA Flash Sale / BBY Launch / NATM POP'")}
      ${inputField("升级条件", "升级条件", item["升级条件"], "text", "placeholder='超过3个工作日未回复 / 影响上线则升级'")}
      ${inputField("备选方案", "备选方案", item["备选方案"], "text", "placeholder='Plan B / 备用owner / 备用供应商'")}
      <h4>5. 同步 / 归档 / 关闭</h4>
      ${inputField("需同步人", "需同步人", item["需同步人"], "text", "placeholder='需要同步给谁，例如：销售/Finance/Legal/客户'")}
      ${selectField("是否已同步", "是否已同步", YES_NO_OPTIONS, item["是否已同步"] || "No")}
      ${inputField("应该同步时间", "应该同步时间", item["应该同步时间"], "date")}
      ${inputField("实际同步时间", "实际同步时间", item["实际同步时间"], "date")}
      ${textField("沟通记录摘要", "沟通记录摘要", item["沟通记录摘要"], "placeholder='一句话记录最新关键进展'")}
      ${textField("完成标准", "完成标准", item["完成标准"], "placeholder='什么才算真正完成'")}
      ${textField("最终结果 *", "最终结果", item["最终结果"], "required placeholder='最终交付或处理结果'")}
      ${inputField("证据/归档链接", "证据/归档链接", item["证据/归档链接"], "text", "placeholder='邮件 / 文件 / Smartsheet / Teams链接'")}
      ${selectField("关闭类型", "关闭类型", CLOSE_TYPE_OPTIONS, item["关闭类型"] || "")}
      ${selectField("是否已交接", "是否已交接", YES_NO_OPTIONS, item["是否已交接"] || "No")}
      ${inputField("接收人", "接收人", item["接收人"], "text", "placeholder='交接给谁'")}
      ${inputField("交接内容", "交接内容", item["交接内容"], "text", "placeholder='交接了什么后续动作'")}
      ${selectField("是否需要复盘", "是否需要复盘", YES_NO_OPTIONS, item["是否需要复盘"] || "No")}
      <div class="mini-form-actions">
        <button class="primary-btn" type="submit">${editing ? "保存 Level 2" : "创建 Level 2"}</button>
        <button class="secondary-btn" type="button" id="cancelMiniProjectBtnBottom">取消</button>
      </div>
    </form>`;
}

function miniProjectRow(item) {
  const progressText = item["沟通记录摘要"] || item["下一步动作"] || item["当前状态"] || "未填写当前进度";
  return `
    <button class="mini-pool-row mini-row" data-mini-id="${safeText(item["Mini Project ID"])}">
      <span><strong>${safeText(item["项目事项"])}</strong><small>${safeText(item.Owner || "未填Owner")}</small></span>
      <span class="progress-desc"><strong>${safeText(progressText)}</strong><small>${item["下次跟进时间"] ? `下次跟进：${fmtDate(item["下次跟进时间"])}` : "建议补充沟通记录摘要"}</small></span>
      <span class="status ${cleanStatus(item["当前状态"])}">${safeText(item["当前状态"] || "Not Started")}</span>
      <span class="priority-pill ${cleanStatus(item["优先级"])}">${safeText(item["优先级"] || "Medium")}</span>
      <span>${safeText(item["当前卡点"] || "无")}${item["已卡天数"] ? `<small>已卡 ${safeText(item["已卡天数"])} 天</small>` : ""}</span>
      <span>${fmtDate(item["上一次跟进时间"])}</span>
      <span>${fmtDate(item["下次跟进时间"] || item["Due Date"])}</span>
      <span class="sync-cell ${item["是否已同步"] === "Yes" ? "synced" : "pending"}">
        <b>${item["是否已同步"] === "Yes" ? "已同步" : "待同步"}</b>
        ${safeText(item["需同步人"] || "未填")}
        <small>应: ${fmtDate(item["应该同步时间"])} / 实: ${fmtDate(item["实际同步时间"])}</small>
      </span>
      <span>${safeText(item["是否需要决策"] || "No")}</span>
    </button>`;
}

function miniProjectCard(item) {
  const needsHelp = item["当前卡点"] && item["当前卡点"] !== "无" || item["是否需要决策"] === "Yes" || item["优先级"] === "High";
  return `
    <article class="mini-card ${needsHelp ? "needs-help" : ""}" data-mini-id="${safeText(item["Mini Project ID"])}">
      <div class="mini-top">
        <span class="chain-id">${safeText(item["Mini Project ID"])}</span>
        <span class="status ${cleanStatus(item["当前状态"])}">${safeText(item["当前状态"] || "Not Started")}</span>
      </div>
      <h3>${safeText(item["项目事项"])}</h3>
      <div class="mini-meta">
        <span>Owner: ${safeText(item.Owner || "未填")}</span>
        <span>Priority: ${safeText(item["优先级"] || "Medium")}</span>
        <span>Last Follow: ${fmtDate(item["上一次跟进时间"])}</span>
        <span>Due: ${fmtDate(item["Due Date"])}</span>
      </div>
      <p><strong>Next:</strong> ${safeText(item["下一步动作"] || "暂无")}</p>
      <p><strong>Blocker:</strong> ${safeText(item["当前卡点"] || "暂无")}</p>
      <p><strong>Impact:</strong> ${safeText(item["影响范围"] || "未填")}</p>
      <p><strong>Sync:</strong> ${item["是否已同步"] === "Yes" ? "已同步" : "待同步"} · ${safeText(item["需同步人"] || "未填")} · 应 ${fmtDate(item["应该同步时间"])} / 实 ${fmtDate(item["实际同步时间"])}</p>
      <p><strong>Update:</strong> ${safeText(item["沟通记录摘要"] || "暂无")}</p>
      <div class="program-final compact">
        <small>最终节点 / Due</small>
        <strong>${fmtDate(item["Due Date"])} ${safeText(item["完成标准"] || item["最终结果"] || "未填完成标准")}</strong>
      </div>
      <button class="secondary-btn edit-mini-btn" data-mini-id="${safeText(item["Mini Project ID"])}">编辑</button>
    </article>`;
}

function openMiniProjectForm(projectId = null) {
  state.miniEditingId = projectId || "new";
  render();
  setTimeout(() => {
    $("#miniProjectForm")?.scrollIntoView({ behavior: "smooth", block: "center" });
    $("#miniProjectForm input[name='项目事项']")?.focus();
  }, 0);
}

function closeMiniProjectForm() {
  state.miniEditingId = null;
  render();
}

function bindMiniProjectForm() {
  const form = $("#miniProjectForm");
  if (!form) return;
  form.addEventListener("submit", saveMiniProject);
  $("#cancelMiniProjectBtn")?.addEventListener("click", closeMiniProjectForm);
  $("#cancelMiniProjectBtnBottom")?.addEventListener("click", closeMiniProjectForm);
}

async function saveMiniProject(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const payload = Object.fromEntries(new FormData(form).entries());
  const response = await fetch("/api/mini-project", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const result = await response.json();
  if (!response.ok || !result.ok) {
    toast(result.error || "Level 2 保存失败");
    return;
  }
  toast("Level 2 已同步到 Excel");
  state.miniEditingId = null;
  await loadProgram();
  render();
}

function healthClass(value) {
  if (value === "红灯") return "red";
  if (value === "黄灯") return "yellow";
  if (value === "绿灯") return "green";
  return "gray";
}

function projectCard(project) {
  const hasProjectError = project.exists === false || project.statusText === "读取失败" || project.health === "灰灯";
  const reimportOpen = state.reimportProjectId === project.id;
  return `
    <article class="program-card ${healthClass(project.health)} ${hasProjectError ? "needs-reimport" : ""}" data-project-id="${safeText(project.id)}">
      <div class="program-card-top">
        <span class="health-light ${healthClass(project.health)}">${safeText(project.health || "灰灯")}</span>
        <span>${safeText(project.channel || "未填渠道")}</span>
        <label class="project-level-editor" title="修改项目级别">
          <span>Level</span>
          <select data-project-level-select="${safeText(project.id)}">
            <option value="Level 3" ${(project.level || "Level 3") === "Level 3" ? "selected" : ""}>Level 3</option>
            <option value="Level 4" ${project.level === "Level 4" ? "selected" : ""}>Level 4</option>
          </select>
        </label>
      </div>
      <h3>${safeText(project.name)}</h3>
      <p>${safeText(project.note || project.type || "")}</p>
      <div class="program-meta">
        <span>MKD: ${fmtDate(project.mkd)}</span>
        <span>进度: ${safeText(project.progressPercent || 0)}%</span>
        <span>完成: ${safeText(project.completed || 0)}/${safeText(project.taskCount || 0)}</span>
        <span>Blocked: ${safeText(project.blocked || 0)}</span>
        <span>P0: ${safeText(project.p0 || 0)}</span>
      </div>
      <div class="program-card-progress">
        <div class="progress-track"><span style="width:${Math.min(Number(project.progressPercent || 0), 100)}%"></span></div>
        <small>${safeText(project.completed || 0)} completed / ${safeText(project.taskCount || 0)} total</small>
      </div>
      <div class="program-current-progress">
        <small>当前进度 / 当前节点</small>
        <strong>${safeText(project.currentProgress || project.nextKeyNode || "未识别当前节点")}</strong>
        <span>${safeText(project.currentProgressStatus || "未填状态")} ${project.currentProgressDate ? `· ${fmtDate(project.currentProgressDate)}` : ""}</span>
      </div>
      <div class="program-risk">
        <small>最大风险</small>
        <strong>${safeText(project.maxRisk || "暂无")}</strong>
      </div>
      <div class="program-next">
        <small>下个关键节点</small>
        <strong>${safeText(project.nextKeyDate || "")} ${safeText(project.nextKeyNode || "未识别")}</strong>
      </div>
      <div class="program-final">
        <small>最终节点 / 预计结束</small>
        <strong>${fmtDate(project.expectedEndDate)} ${safeText(project.finalNode || "未识别最终节点")}</strong>
      </div>
      ${hasProjectError ? `<div class="project-error-hint">项目文件连接异常，建议重新绑定 Excel。</div>` : ""}
      ${reimportOpen ? projectReimportForm(project) : ""}
      <div class="project-card-actions">
        <button class="primary-btn enter-project" data-project-id="${safeText(project.id)}" ${hasProjectError ? "disabled" : ""}>进入项目</button>
        <button class="${hasProjectError ? "danger-btn" : "secondary-btn"} reimport-project-btn" data-reimport-project="${safeText(project.id)}">${reimportOpen ? "收起" : "重新导入"}</button>
      </div>
    </article>`;
}

function projectReimportForm(project) {
  return `
    <form class="project-reimport-form" data-reimport-form="${safeText(project.id)}">
      <input type="hidden" name="projectId" value="${safeText(project.id)}" />
      <label class="wide">
        <span>新的 Excel 文件路径 *</span>
        <input name="workbookPath" required value="${safeText(project.workbookPath || "")}" placeholder="D:\\Users\\...\\项目管理.xlsx" />
      </label>
      <label>
        <span>项目名称</span>
        <input name="projectName" value="${safeText(project.name || "")}" />
      </label>
      <label>
        <span>Level</span>
        <select name="level">
          <option value="Auto">自动识别</option>
          <option value="Level 3" ${(project.level || "Level 3") === "Level 3" ? "selected" : ""}>Level 3</option>
          <option value="Level 4" ${project.level === "Level 4" ? "selected" : ""}>Level 4</option>
        </select>
      </label>
      <div class="project-reimport-actions">
        <button class="primary-btn compact" type="submit">确认重新导入</button>
        <button class="secondary-btn compact cancel-reimport-btn" type="button">取消</button>
      </div>
    </form>`;
}

function renderDashboard() {
  const { overview } = state.data;
  const buckets = pmTodayBuckets();
  $("#dashboardView").innerHTML = `
    <div class="metric-grid">
      ${metric("整体健康度", overview.health)}
      ${metric("总任务", overview.total)}
      ${metric("Blocked", overview.blocked)}
      ${metric("Waiting", overview.waiting)}
      ${metric("待决策", overview.decisions)}
      ${metric("待升级", overview.escalations)}
    </div>
    <section class="panel today-panel">
      <div class="panel-head">
        <div>
          <p class="eyebrow">PM Today</p>
          <h2>今天最该推进的事</h2>
        </div>
        <span>${state.data.today}</span>
      </div>
      <div class="today-grid">
        ${todayColumn("今天必须推进", buckets.todayMustPush.slice(0, 6))}
        ${todayColumn("本周必须关闭", buckets.dueSoon.slice(0, 6))}
        ${todayColumn("已延期", buckets.overdue.slice(0, 6))}
        ${todayColumn("卡点/升级/决策", buckets.escalations.slice(0, 6))}
      </div>
    </section>
    <div class="split dashboard-lower">
      <section class="panel">
        <div class="panel-head"><h2>Blocker Aging</h2><span class="impact P0">超过 3 天优先</span></div>
        <div class="task-list">${buckets.blockers.slice(0, 8).map(taskCard).join("") || "<p>当前没有高优先级阻塞。</p>"}</div>
      </section>
      <section class="panel">
        <div class="panel-head"><h2>一键视图建议</h2><span>Presets</span></div>
        <table class="table">
          <tbody>
            <tr><td>管理层视图</td><td>红黄灯、P0/P1、卡点、升级</td></tr>
            <tr><td>PM视图</td><td>全部任务、下一动作、Due、负责人</td></tr>
            <tr><td>执行人视图</td><td>按 R 执行方分组，只看未完成任务</td></tr>
            <tr><td>发货落地视图</td><td>物流、发货、尾程、安装</td></tr>
            <tr><td>审核视图</td><td>渠道审核、实物审核、签样、Approval</td></tr>
          </tbody>
        </table>
      </section>
    </div>
    <section class="panel change-log-panel">
      <div class="panel-head">
        <div>
          <p class="eyebrow">Excel Sync</p>
          <h2>最近网页保存记录</h2>
        </div>
        <span>${state.changeLog.length} 条</span>
      </div>
      <div class="change-log-list">
        ${state.changeLog.length ? state.changeLog.map(changeLogItem).join("") : `<p class="subtle">暂无网页保存记录。第一次保存后会自动生成 change-log.jsonl。</p>`}
      </div>
    </section>`;
}

function changeLogItem(item) {
  return `
    <button class="change-log-item" data-row="${safeText(item.row || "")}">
      <span class="log-time">${fmtDateTime(item.timestamp)}</span>
      <strong>${safeText(item.task || `Row ${item.row || ""}`)}</strong>
      <span>${safeText(item.field || "")}</span>
      <em>${safeText(item.oldValue || "空")} → ${safeText(item.newValue || "空")}</em>
    </button>`;
}

function todayColumn(title, tasks) {
  return `
    <div class="today-column">
      <h3>${title}</h3>
      ${tasks.length ? tasks.map((task) => `
        <button class="today-item" data-row="${task._row}">
          <strong>${safeText(task[FIELDS.task])}</strong>
          <span>${fmtDate(taskDueInfo(task).value)} · ${safeText(taskDueInfo(task).label)} · ${safeText(task[FIELDS.r] || "未填")}</span>
        </button>`).join("") : `<p class="subtle">暂无</p>`}
    </div>`;
}

function taskCard(task) {
  const links = taskAssociations(task);
  return `
    <article class="task-card" data-row="${task._row}">
      <div class="task-main-cell">
        <p class="task-title">${safeText(task[FIELDS.task])}</p>
        <div class="meta">
          <span>${safeText(task[FIELDS.stage])}</span>
          <span>${safeText(task[FIELDS.wbs1])}</span>
          <span>${fmtDate(task[FIELDS.planStart])} -> ${fmtDate(task[FIELDS.planEnd])}</span>
        </div>
        ${raciPreview(task)}
      </div>
      ${riskPreview(task, links.risks)}
      <div class="task-side-panel">
        <div class="meta task-pills">
          <span class="status ${cleanStatus(task[FIELDS.status])}">${safeText(task[FIELDS.status] || "Not Started")}</span>
          <span class="impact ${safeText(task[FIELDS.impact] || "P3")}">${safeText(task[FIELDS.impact] || "P3")}</span>
          ${links.decisions.length ? `<span class="link-pill">${links.decisions.length} Decision</span>` : ""}
        </div>
        ${ioPreview(task, false, links.assets)}
      </div>
    </article>`;
}

function riskStateFromText(value) {
  const text = String(value || "").toLowerCase();
  if (!text) return "";
  if (text.includes("resolved") || text.includes("completed") || text.includes("closed") || text.includes("done") || text.includes("已解决") || text.includes("完成")) return "resolved";
  if (text.includes("in progress") || text.includes("progress") || text.includes("waiting") || text.includes("active") || text.includes("进行") || text.includes("等待")) return "inprogress";
  if (text.includes("open") || text.includes("blocked") || text.includes("escalated") || text.includes("not started") || text.includes("风险") || text.includes("阻塞")) return "open";
  return "";
}

function riskVisualState(task, risks = [], hasRisk = false) {
  if (!hasRisk) return { className: "empty", label: "No Risk" };
  const states = risks
    .flatMap((risk) => [risk[RISK_FIELDS.blockerStatus], risk[RISK_FIELDS.status]])
    .map(riskStateFromText)
    .filter(Boolean);
  if (!states.length) {
    states.push(riskStateFromText(task[FIELDS.blockerStatus] || task[FIELDS.status]) || "open");
  }
  if (states.includes("open")) return { className: "risk-open", label: "Open" };
  if (states.includes("inprogress")) return { className: "risk-inprogress", label: "In Progress" };
  if (states.every((stateName) => stateName === "resolved")) return { className: "risk-resolved", label: "Resolved" };
  return { className: "risk-open", label: "Open" };
}

function riskPreview(task, risks = []) {
  const riskItems = risks
    .map((risk) => ({
      title: risk[RISK_FIELDS.desc] || risk[RISK_FIELDS.source] || "",
      meta: [risk[RISK_FIELDS.impact], risk[RISK_FIELDS.blockerStatus], risk[RISK_FIELDS.owner]].filter(Boolean).join(" · "),
    }))
    .filter((item) => item.title)
    .slice(0, 2);
  const hasRisk = riskItems.length > 0;
  const visual = riskVisualState(task, risks, hasRisk);
  return `
    <div class="task-risk-preview ${hasRisk ? `has-risk ${visual.className}` : "empty"}">
      <div class="risk-preview-head">
        <small>Risk</small>
        <span>${hasRisk ? `${risks.length || 1} Risk · ${visual.label}` : "No Risk"}</span>
      </div>
      ${hasRisk
        ? riskItems.map((item) => `<p>${safeText(item.title)}</p>${item.meta ? `<em>${safeText(item.meta)}</em>` : ""}`).join("")
        : `<p>暂无关键风险</p>`}
    </div>`;
}

function raciPreview(task) {
  return `
    <div class="raci-preview">
      <span title="Responsible">R: ${safeText(task[FIELDS.r] || "未填")}</span>
      <span title="Accountable">A: ${safeText(task[FIELDS.a] || "未填")}</span>
      <span title="Consulted">C: ${safeText(task[FIELDS.c] || "未填")}</span>
      <span title="Informed">I: ${safeText(task["I（知会）"] || "未填")}</span>
    </div>`;
}

function ioPreview(task, compact = false, assets = null) {
  const input = task[FIELDS.input] || "";
  const output = task[FIELDS.output] || "";
  const linkedAssets = assets || taskAssociations(task).assets || [];
  if (!input && !output && !linkedAssets.length) return "";
  const assetSummary = linkedAssets
    .slice(0, 3)
    .map((asset) => [asset[ASSET_FIELDS.category], asset[ASSET_FIELDS.version]].filter(Boolean).join(" · "))
    .filter(Boolean);
  return `
    <div class="io-preview ${compact ? "compact" : ""} ${linkedAssets.length ? "has-assets" : ""}">
      <div class="io-input"><small>输入物</small><span>${safeText(input || "未填")}</span></div>
      <div class="io-output">
        <small>输出物${linkedAssets.length ? ` · ${linkedAssets.length} Asset` : ""}</small>
        <span>${safeText(output || "未填")}</span>
        ${assetSummary.length ? `<div class="asset-output-list">${assetSummary.map((item) => `<b>${safeText(item)}</b>`).join("")}</div>` : ""}
      </div>
    </div>`;
}

function groupHeader(name, tasks, kind = "group") {
  const key = `${kind}:${name}`;
  const collapsed = state.collapsed.has(key);
  const blocked = tasks.filter((t) => t[FIELDS.status] === "Blocked").length;
  const p0 = tasks.filter((t) => t[FIELDS.impact] === "P0").length;
  return `
    <button class="group-header ${collapsed ? "collapsed" : ""}" data-collapse-key="${safeText(key)}">
      <span class="chevron" data-icon="chevron"></span>
      <strong>${safeText(name)}</strong>
      <span>${tasks.length} 项</span>
      ${blocked ? `<span class="status Blocked">${blocked} Blocked</span>` : ""}
      ${p0 ? `<span class="impact P0">${p0} P0</span>` : ""}
    </button>`;
}

function renderGrid() {
  const groups = groupTasks(filteredTasks());
  $("#gridView").innerHTML = `
    <section class="panel flush-panel">
      <div class="panel-head">
        <h2>Grid</h2>
        <div class="grid-toolbar">
          <span>当前分组：${safeText(GROUP_OPTIONS.find(([f]) => f === state.groupBy)?.[1] || state.groupBy)}</span>
          <button id="toggleAddTaskBtn" class="primary-btn compact">${state.addTaskOpen ? "收起新增" : "+ 新增节点"}</button>
        </div>
      </div>
      ${state.addTaskOpen ? addTaskForm() : ""}
      <div class="grid-sheet">
        ${Object.entries(groups).map(([name, tasks]) => {
          const key = `grid:${name}`;
          const collapsed = state.collapsed.has(key);
          return `
            ${groupHeader(name, tasks, "grid")}
            <div class="group-body ${collapsed ? "hidden" : ""}">
              <table class="table smartsheet-table">
                <thead><tr><th>任务</th><th>R</th><th>A</th><th>C</th><th>I</th><th>计划开始</th><th>计划完成</th><th>状态</th><th>影响</th><th>输入物</th><th>输出物</th><th>下一动作</th><th>Due</th><th>操作</th></tr></thead>
                <tbody>${tasks.map((t) => `
                  <tr class="task-drop-target" data-row="${t._row}" data-task-id="${safeText(t[FIELDS.taskId] || "")}">
                    <td><button class="task-drag-handle" draggable="true" data-drag-row="${t._row}" data-task-id="${safeText(t[FIELDS.taskId] || "")}" title="????????">?</button></td>
                    <td><strong>${safeText(t[FIELDS.task])}</strong><div class="subtle">${safeText(t[FIELDS.taskId] || "")} · ${safeText(t[FIELDS.wbs1])} / ${safeText(t[FIELDS.wbs2])}</div></td>
                    <td><input class="grid-edit" data-row="${t._row}" data-field="${FIELDS.r}" value="${safeText(t[FIELDS.r])}" /></td>
                    <td><input class="grid-edit" data-row="${t._row}" data-field="${FIELDS.a}" value="${safeText(t[FIELDS.a])}" /></td>
                    <td><input class="grid-edit raci-field" data-row="${t._row}" data-field="${FIELDS.c}" value="${safeText(t[FIELDS.c])}" /></td>
                    <td><input class="grid-edit raci-field" data-row="${t._row}" data-field="I（知会）" value="${safeText(t["I（知会）"])}" /></td>
                    <td><input class="grid-edit" type="date" data-row="${t._row}" data-field="${FIELDS.planStart}" value="${safeText(t[FIELDS.planStart])}" /></td>
                    <td><input class="grid-edit" type="date" data-row="${t._row}" data-field="${FIELDS.planEnd}" value="${safeText(t[FIELDS.planEnd])}" /></td>
                    <td>${inlineSelect(t, FIELDS.status, state.data.options.statuses)}</td>
                    <td>${inlineSelect(t, FIELDS.impact, state.data.options.impacts)}</td>
                    <td><textarea class="grid-edit io-field" data-row="${t._row}" data-field="${FIELDS.input}">${safeText(t[FIELDS.input])}</textarea></td>
                    <td><textarea class="grid-edit io-field" data-row="${t._row}" data-field="${FIELDS.output}">${safeText(t[FIELDS.output])}</textarea></td>
                    <td><input class="grid-edit wide" data-row="${t._row}" data-field="${FIELDS.nextAction}" value="${safeText(t[FIELDS.nextAction])}" /></td>
                    <td><input class="grid-edit" type="date" data-row="${t._row}" data-field="${FIELDS.nextDue}" value="${safeText(t[FIELDS.nextDue])}" /></td>
                    <td><button class="danger-btn row-delete-btn" data-delete-row="${t._row}" data-task-id="${safeText(t[FIELDS.taskId] || "")}" data-task-name="${safeText(t[FIELDS.task] || "")}">删除</button></td>
                  </tr>`).join("")}</tbody>
              </table>
            </div>`;
        }).join("")}
      </div>
    </section>`;
}

function addTaskForm() {
  const stageOptions = [...new Set(state.data.tasks.map((task) => task[FIELDS.stage]).filter(Boolean))];
  const wbsOptions = [...new Set(state.data.tasks.map((task) => task[FIELDS.wbs1]).filter(Boolean))];
  return `
    <form id="addTaskForm" class="add-task-form">
      <div class="add-task-form-title">
        <div>
          <strong>新增项目节点</strong>
          <span>保存后会直接写入当前项目 Excel 的 Master Timeline。</span>
        </div>
        <button type="button" id="cancelAddTaskBtn" class="secondary-btn compact">取消</button>
      </div>
      <label class="wide"><span>任务节点 *</span><input name="${FIELDS.task}" required placeholder="例如：确认渠道实物审核反馈并关闭问题点" /></label>
      <label><span>阶段/端口</span><input name="${FIELDS.stage}" list="stageOptions" placeholder="例如：渠道端 / 项目端" /></label>
      <label><span>一级WBS</span><input name="${FIELDS.wbs1}" list="wbsOptions" placeholder="例如：发货/落地" /></label>
      <label><span>二级WBS</span><input name="${FIELDS.wbs2}" placeholder="可留空，默认同任务节点" /></label>
      <label><span>R（执行）</span><input name="${FIELDS.r}" placeholder="职位：人名" /></label>
      <label><span>A（拍板）</span><input name="${FIELDS.a}" placeholder="职位：人名" /></label>
      <label><span>计划开始</span><input type="date" name="${FIELDS.planStart}" /></label>
      <label><span>计划完成</span><input type="date" name="${FIELDS.planEnd}" /></label>
      <label><span>状态</span><select name="${FIELDS.status}">${state.data.options.statuses.map((value) => `<option value="${safeText(value)}">${safeText(value)}</option>`).join("")}</select></label>
      <label><span>影响等级</span><select name="${FIELDS.impact}">${state.data.options.impacts.map((value) => `<option value="${safeText(value)}" ${value === "P3" ? "selected" : ""}>${safeText(value)}</option>`).join("")}</select></label>
      <label class="wide"><span>输入物</span><textarea name="${FIELDS.input}" placeholder="这个节点开始前需要什么资料/确认/物料"></textarea></label>
      <label class="wide"><span>输出物</span><textarea name="${FIELDS.output}" placeholder="这个节点完成后交付什么"></textarea></label>
      <div class="add-task-actions">
        <button type="submit" class="primary-btn">保存新增节点到 Excel</button>
        <span class="subtle">建议新增后再点开详情补充 RACI、Blocker、完成标准等字段。</span>
      </div>
      <datalist id="stageOptions">${stageOptions.map((value) => `<option value="${safeText(value)}"></option>`).join("")}</datalist>
      <datalist id="wbsOptions">${wbsOptions.map((value) => `<option value="${safeText(value)}"></option>`).join("")}</datalist>
    </form>`;
}

function inlineSelect(task, field, options) {
  return `<select class="grid-edit" data-row="${task._row}" data-field="${field}">
    ${options.map((value) => `<option value="${safeText(value)}" ${task[field] === value ? "selected" : ""}>${safeText(value)}</option>`).join("")}
  </select>`;
}

function renderTimeline() {
  const groups = groupTasks(filteredTasks());
  $("#timelineView").innerHTML = `
    <section class="panel">
      <div class="panel-head"><h2>Timeline</h2><span>${filteredTasks().length} 个节点</span></div>
      <div class="timeline-board">
        ${Object.entries(groups).map(([name, tasks]) => {
          const key = `timeline:${name}`;
          const collapsed = state.collapsed.has(key);
          return `
            <section class="timeline-group">
              ${groupHeader(name, tasks, "timeline")}
              <div class="timeline-line group-body ${collapsed ? "hidden" : ""}">
                ${tasks.map((t) => `
                  <article class="timeline-node task-drop-target" data-row="${t._row}" data-task-id="${safeText(t[FIELDS.taskId] || "")}">
                    <div class="node-date"><button class="task-drag-handle timeline-handle" draggable="true" data-drag-row="${t._row}" data-task-id="${safeText(t[FIELDS.taskId] || "")}" title="????????">?</button>${fmtDate(t[FIELDS.planStart])}<br>${fmtDate(t[FIELDS.planEnd])}</div>
                    <div>${dependencyHint(t, tasks)}${taskCard(t)}</div>
                  </article>`).join("")}
              </div>
            </section>`;
        }).join("")}
      </div>
    </section>`;
}

function ganttRange(tasks) {
  const dates = [];
  tasks.forEach((task) => {
    const start = toDate(task[FIELDS.planStart]);
    const end = toDate(task[FIELDS.planEnd]);
    const baseStart = toDate(task._baselineStart);
    const baseEnd = toDate(task._baselineEnd);
    if (start) dates.push(start);
    if (end) dates.push(end);
    if (baseStart) dates.push(baseStart);
    if (baseEnd) dates.push(baseEnd);
  });
  const min = dates.length ? new Date(Math.min(...dates)) : new Date();
  const max = dates.length ? new Date(Math.max(...dates)) : addDays(new Date(), 60);
  min.setDate(min.getDate() - 5);
  max.setDate(max.getDate() + 5);
  return { min, max, totalDays: Math.max(daysBetween(min, max) + 1, 1) };
}

function renderGantt() {
  const tasks = filteredTasks();
  const groups = groupTasks(tasks);
  const { min, totalDays } = ganttRange(tasks);
  const dayWidth = state.ganttScale === "month" ? 6 : state.ganttScale === "day" ? 24 : 12;
  const todayOffset = daysBetween(min, new Date()) * dayWidth;
  $("#ganttView").innerHTML = `
    <section class="panel flush-panel">
      <div class="panel-head">
        <h2>Gantt</h2>
        <div class="meta">
          <button class="secondary-btn" data-scale="day">Day</button>
          <button class="secondary-btn" data-scale="week">Week</button>
          <button class="secondary-btn" data-scale="month">Month</button>
        </div>
      </div>
      <div class="gantt-wrap">
        <div class="gantt" style="--day-width:${dayWidth}px">
          <div class="gantt-header">
            <div class="gantt-cell">任务</div>
            <div class="gantt-cell">时间</div>
            <div class="gantt-cell">RACI / 输入输出</div>
            <div class="gantt-lane">${dateTicks(min, totalDays, dayWidth)}</div>
          </div>
          ${Object.entries(groups).map(([name, groupTasksForName]) => {
            const key = `gantt:${name}`;
            const collapsed = state.collapsed.has(key);
            return `
              <div class="gantt-group">${groupHeader(name, groupTasksForName, "gantt")}</div>
              <div class="group-body ${collapsed ? "hidden" : ""}">
                ${groupTasksForName.map((task) => ganttRow(task, min, dayWidth, totalDays, todayOffset)).join("")}
              </div>`;
          }).join("")}
        </div>
      </div>
    </section>`;
}

function dateTicks(min, totalDays, dayWidth) {
  const labels = [];
  for (let i = 0; i < totalDays; i += Math.max(Math.round(76 / dayWidth), 1)) {
    const d = addDays(min, i);
    labels.push(`<span style="position:absolute;left:${i * dayWidth + 4}px;top:14px;font-size:12px;color:#687684">${d.getMonth() + 1}/${d.getDate()}</span>`);
  }
  return labels.join("");
}

function ganttRow(task, min, dayWidth, totalDays, todayOffset) {
  const start = toDate(task[FIELDS.planStart]) || new Date(min);
  const end = toDate(task[FIELDS.planEnd]) || start;
  const baseStart = toDate(task._baselineStart);
  const baseEnd = toDate(task._baselineEnd) || baseStart;
  const left = Math.max(daysBetween(min, start) * dayWidth, 0);
  const width = Math.max((daysBetween(start, end) + 1) * dayWidth, 10);
  const baseLeft = baseStart ? Math.max(daysBetween(min, baseStart) * dayWidth, 0) : 0;
  const baseWidth = baseStart && baseEnd ? Math.max((daysBetween(baseStart, baseEnd) + 1) * dayWidth, 10) : 0;
  const laneWidth = totalDays * dayWidth;
  const status = cleanStatus(task[FIELDS.status]);
  const drift = Number(task._baselineDriftDays) || 0;
  return `
    <div class="gantt-row task-drop-target" data-row="${task._row}" data-task-id="${safeText(task[FIELDS.taskId] || "")}">
      <div class="gantt-cell"><button class="task-drag-handle gantt-handle" draggable="true" data-drag-row="${task._row}" data-task-id="${safeText(task[FIELDS.taskId] || "")}" title="????????">?</button><strong>${safeText(task[FIELDS.task])}</strong><div class="meta">${safeText(task[FIELDS.stage])}</div><div class="gantt-status-row"><span class="status ${status}">${safeText(task[FIELDS.status] || "Not Started")}</span><span class="impact ${safeText(task[FIELDS.impact] || "P3")}">${safeText(task[FIELDS.impact] || "P3")}</span></div>${dependencyHint(task)}</div>
      <div class="gantt-cell gantt-date-cell"><strong>${shortDate(task[FIELDS.planStart])}</strong><span>→</span><strong>${shortDate(task[FIELDS.planEnd])}</strong></div>
      <div class="gantt-cell gantt-info-cell">${raciPreview(task)}${ioPreview(task)}</div>
      <div class="gantt-lane" style="min-width:${laneWidth}px">
        <div class="today-line" style="left:${todayOffset}px"></div>
        ${baseWidth ? `<div class="baseline-bar" style="left:${baseLeft}px;width:${baseWidth}px" title="Baseline: ${fmtDate(task._baselineStart)} -> ${fmtDate(task._baselineEnd)}"></div>` : ""}
        <div class="gantt-bar ${status}" data-row="${task._row}" style="left:${left}px;width:${width}px" title="${safeText(task[FIELDS.task])}">
          <span class="bar-handle left" data-edge="left"></span>
          <span class="bar-handle right" data-edge="right"></span>
          ${drift ? `<span class="drift-badge">${drift > 0 ? "+" : ""}${drift}d</span>` : ""}
        </div>
      </div>
    </div>`;
}

function renderCritical() {
  const critical = sortByPlan((state.data.tasks || []).filter(isCriticalTask));
  const p0p1 = critical.filter((task) => ["P0", "P1"].includes(task[FIELDS.impact])).length;
  const blocked = critical.filter((task) => task[FIELDS.status] === "Blocked").length;
  const decisions = critical.filter((task) => task[FIELDS.decisionRequired] === "Yes").length;
  $("#criticalView").innerHTML = `
    <div class="metric-grid compact">
      ${metric("关键链任务", critical.length)}
      ${metric("P0/P1", p0p1)}
      ${metric("Blocked", blocked)}
      ${metric("待决策", decisions)}
      ${metric("基线偏差任务", critical.filter((task) => Number(task._baselineDriftDays) > 0).length)}
      ${metric("需升级", critical.filter((task) => task[FIELDS.escalation] === "Yes").length)}
    </div>
    <section class="panel">
      <div class="panel-head">
        <div>
          <p class="eyebrow">Critical Chain</p>
          <h2>直接影响 MKD / 关键路径的任务</h2>
        </div>
        <span>按计划开始时间排序</span>
      </div>
      <div class="chain-grid">
        ${critical.map((task) => criticalCard(task)).join("") || `<p class="subtle">当前没有识别到关键链任务。</p>`}
      </div>
    </section>
    <section class="panel dependency-panel">
      <div class="panel-head">
        <div>
          <p class="eyebrow">Dependencies</p>
          <h2>关键前后置关系</h2>
        </div>
        <span>显式 Predecessors 优先，否则按同阶段时间推断</span>
      </div>
      <div class="dependency-map">
        ${critical.slice(0, 14).map((task) => dependencyFlow(task)).join("") || `<p class="subtle">暂无依赖关系。</p>`}
      </div>
    </section>`;
}

function criticalCard(task) {
  const reasons = criticalReason(task);
  return `
    <article class="chain-card" data-row="${task._row}">
      <div class="chain-top">
        <span class="chain-id">${safeText(task[FIELDS.taskId] || `Row ${task._row}`)}</span>
        <span class="status ${cleanStatus(task[FIELDS.status])}">${safeText(task[FIELDS.status])}</span>
        <span class="impact ${safeText(task[FIELDS.impact] || "P3")}">${safeText(task[FIELDS.impact] || "P3")}</span>
      </div>
      <h3>${safeText(task[FIELDS.task])}</h3>
      <div class="meta"><span>${safeText(task[FIELDS.stage])}</span><span>${fmtDate(task[FIELDS.planStart])} -> ${fmtDate(task[FIELDS.planEnd])}</span><span>R: ${safeText(task[FIELDS.r] || "未填")}</span></div>
      <div class="reason-row">${reasons.map((reason) => `<span>${safeText(reason)}</span>`).join("")}</div>
      <p>${safeText(task[FIELDS.nextAction] || task[FIELDS.blocker] || "暂无下一动作")}</p>
    </article>`;
}

function dependencyFlow(task) {
  const previous = predecessorTasks(task)[0];
  return `
    <div class="dependency-flow" data-row="${task._row}">
      <span>${previous ? safeText(previous[FIELDS.task]) : "Start"}</span>
      <b>→</b>
      <strong>${safeText(task[FIELDS.task])}</strong>
      <em>${fmtDate(task[FIELDS.planStart])} - ${fmtDate(task[FIELDS.planEnd])}</em>
    </div>`;
}

function renderWeekly() {
  const tasks = state.data.tasks || [];
  const today = toDate(state.data.today);
  const lastWeek = tasks.filter((task) => {
    const done = toDate(task[FIELDS.actualEnd]) || (task[FIELDS.status] === "Completed" ? toDate(task[FIELDS.planEnd]) : null);
    return done && daysBetween(done, today) >= 0 && daysBetween(done, today) <= 7;
  });
  const nextWeek = tasks.filter((task) => {
    const delta = daysFromToday(task);
    return isOpenTask(task) && delta !== null && delta >= 0 && delta <= 7;
  }).sort((a, b) => taskDueDate(a) - taskDueDate(b));
  const blockers = tasks.filter((task) => isOpenTask(task) && (task[FIELDS.status] === "Blocked" || task[FIELDS.blocker]));
  const escalations = tasks.filter((task) => isOpenTask(task) && (task[FIELDS.escalation] === "Yes" || task[FIELDS.decisionRequired] === "Yes"));
  $("#weeklyView").innerHTML = `
    <section class="panel weekly-hero">
      <div>
        <p class="eyebrow">Weekly Project Review</p>
        <h2>每周只追 5 件事</h2>
      </div>
      <div class="weekly-rules">
        <span>本周完成</span>
        <span>下周必须完成</span>
        <span>最大卡点</span>
        <span>是否影响 MKD</span>
        <span>是否需要升级</span>
      </div>
    </section>
    <div class="weekly-board">
      <div class="weekly-row weekly-row-top">
        ${weeklyColumn("本周完成了什么", lastWeek.slice(0, 8), "已完成任务会优先按实际完成时间识别")}
        ${weeklyColumn("下周必须完成什么", nextWeek.slice(0, 8), "未来 7 天到期或下一动作 Due")}
      </div>
      <div class="weekly-row weekly-row-bottom">
        ${weeklyColumn("当前最大 Blocker", blockers.sort((a, b) => (Number(b["已卡天数"]) || 0) - (Number(a["已卡天数"]) || 0)).slice(0, 8), "超过 3 天建议升级")}
        ${weeklyColumn("是否影响 MKD / 上线", tasks.filter((task) => isCriticalTask(task) && ["P0", "P1"].includes(task[FIELDS.impact])).slice(0, 8), "P0/P1 自动进入本区")}
        ${weeklyColumn("是否需要升级", escalations.slice(0, 8), "决策和升级事项集中处理")}
      </div>
    </div>`;
}

function weeklyColumn(title, tasks, caption) {
  return `
    <section class="panel weekly-column">
      <div class="panel-head">
        <h2>${safeText(title)}</h2>
        <span>${tasks.length}</span>
      </div>
      <p class="subtle">${safeText(caption)}</p>
      <div class="task-list">${tasks.length ? tasks.map(taskCard).join("") : `<p class="subtle">暂无</p>`}</div>
    </section>`;
}

function renderHistory() {
  const driftTasks = sortByPlan((state.data.tasks || []).filter((task) => Number(task._baselineDriftDays) !== 0));
  const delayed = driftTasks.filter((task) => Number(task._baselineDriftDays) > 0);
  $("#historyView").innerHTML = `
    <div class="history-grid">
      <section class="panel">
        <div class="panel-head">
          <div>
            <p class="eyebrow">Baseline vs Latest</p>
            <h2>计划偏差对比</h2>
          </div>
          <span>${driftTasks.length} 项变化</span>
        </div>
        <table class="table">
          <thead><tr><th>任务</th><th>Baseline</th><th>Latest</th><th>偏差</th></tr></thead>
          <tbody>${driftTasks.slice(0, 18).map((task) => `
            <tr data-row="${task._row}">
              <td><strong>${safeText(task[FIELDS.task])}</strong><div class="subtle">${safeText(task[FIELDS.taskId] || "")}</div></td>
              <td>${fmtDate(task._baselineEnd)}</td>
              <td>${fmtDate(task[FIELDS.planEnd])}</td>
              <td><span class="drift-pill ${Number(task._baselineDriftDays) > 0 ? "late" : "early"}">${Number(task._baselineDriftDays) > 0 ? "+" : ""}${safeText(task._baselineDriftDays)}d</span></td>
            </tr>`).join("") || `<tr><td colspan="4">暂无偏差</td></tr>`}</tbody>
        </table>
      </section>
      <section class="panel">
        <div class="panel-head">
          <div>
            <p class="eyebrow">Save History</p>
            <h2>保存历史与风险变化</h2>
          </div>
          <span>${state.changeLog.length} 条</span>
        </div>
        <div class="sync-compare">
          <div><small>Excel 最近修改</small><strong>${fmtDateTime(state.data.sync?.workbookModifiedAt)}</strong></div>
          <div><small>网页最近读取</small><strong>${fmtDateTime(state.data.sync?.lastReadAt)}</strong></div>
          <div><small>网页最近保存</small><strong>${fmtDateTime(state.data.sync?.lastSaveAt)}</strong></div>
          <div><small>延期任务</small><strong>${delayed.length}</strong></div>
        </div>
        <div class="change-log-list vertical">
          ${state.changeLog.length ? state.changeLog.map(changeLogItem).join("") : `<p class="subtle">暂无网页保存记录。</p>`}
        </div>
      </section>
    </div>`;
}

function renderRiskField(risk, field, label, type = "text", className = "") {
  const value = risk?.[field] || "";
  if (type === "textarea") {
    return `<label class="${className}"><span>${safeText(label)}</span><textarea name="${safeText(field)}">${safeText(value)}</textarea></label>`;
  }
  if (type === "status") {
    const options = state.data.options.statuses || ["Not Started", "In Progress", "Waiting", "Blocked", "Completed", "Cancelled"];
    return `<label class="${className}"><span>${safeText(label)}</span><select name="${safeText(field)}">${options.map((item) => `<option value="${safeText(item)}" ${value === item ? "selected" : ""}>${safeText(item)}</option>`).join("")}</select></label>`;
  }
  if (type === "impact") {
    const options = state.data.options.impacts || ["P0", "P1", "P2", "P3"];
    return `<label class="${className}"><span>${safeText(label)}</span><select name="${safeText(field)}">${options.map((item) => `<option value="${safeText(item)}" ${value === item ? "selected" : ""}>${safeText(item)}</option>`).join("")}</select></label>`;
  }
  if (type === "blocker") {
    const options = state.data.options.blockerStatuses || ["Open", "In Progress", "Escalated", "Resolved"];
    return `<label class="${className}"><span>${safeText(label)}</span><select name="${safeText(field)}">${options.map((item) => `<option value="${safeText(item)}" ${value === item ? "selected" : ""}>${safeText(item)}</option>`).join("")}</select></label>`;
  }
  if (type === "yesNo") {
    const options = state.data.options.yesNo || ["Yes", "No"];
    return `<label class="${className}"><span>${safeText(label)}</span><select name="${safeText(field)}">${options.map((item) => `<option value="${safeText(item)}" ${value === item ? "selected" : ""}>${safeText(item)}</option>`).join("")}</select></label>`;
  }
  return `<label class="${className}"><span>${safeText(label)}</span><input type="${type}" name="${safeText(field)}" value="${safeText(value)}" /></label>`;
}

function riskForm(risk = {}) {
  const isNew = state.riskEditingId === "new";
  return `
    <form id="riskForm" class="risk-form" data-risk-row="${safeText(risk._row || "")}" data-risk-id="${safeText(risk[RISK_FIELDS.id] || "")}">
      <div class="risk-form-title">
        <div>
          <h3>${isNew ? "新增 Risk / Blocker" : "编辑 Risk / Blocker"}</h3>
          <span>保存后会直接写回当前项目 Excel 的 Risk & Blocker Log sheet，并保留冲突保护。</span>
        </div>
        <button type="button" id="cancelRiskBtn" class="secondary-btn compact">取消</button>
      </div>
      ${renderRiskField(risk, RISK_FIELDS.source, "来源任务", "text", "wide")}
      ${renderRiskField(risk, RISK_FIELDS.module, "模块 / 阶段")}
      ${renderRiskField(risk, RISK_FIELDS.status, "当前状态", "status")}
      ${renderRiskField(risk, RISK_FIELDS.impact, "影响等级", "impact")}
      ${renderRiskField(risk, RISK_FIELDS.desc, "当前卡点 / 风险描述", "textarea", "wide")}
      ${renderRiskField(risk, RISK_FIELDS.action, "当前处理方式 / Next Action", "textarea", "wide")}
      ${renderRiskField(risk, RISK_FIELDS.owner, "当前处理 Owner")}
      ${renderRiskField(risk, RISK_FIELDS.blockerStatus, "Blocker 状态", "blocker")}
      ${renderRiskField(risk, RISK_FIELDS.blockerStart, "卡点开始日期", "date")}
      ${renderRiskField(risk, RISK_FIELDS.blockerDue, "卡点截止时间", "date")}
      ${renderRiskField(risk, RISK_FIELDS.escalation, "是否需要升级", "yesNo")}
      ${renderRiskField(risk, RISK_FIELDS.trigger, "升级机制", "textarea", "wide")}
      ${renderRiskField(risk, RISK_FIELDS.decision, "Decision Required?", "yesNo")}
      ${renderRiskField(risk, RISK_FIELDS.decisionOwner, "决策人")}
      ${renderRiskField(risk, RISK_FIELDS.decisionDue, "决策截止时间", "date")}
      ${renderRiskField(risk, RISK_FIELDS.dod, "解决标准（DoD）", "textarea", "wide")}
      ${renderRiskField(risk, RISK_FIELDS.notes, "备注", "textarea", "wide")}
      <div class="risk-form-actions">
        <button type="submit" class="primary-btn">${isNew ? "新增并同步 Excel" : "保存到 Excel"}</button>
        <button type="button" id="cancelRiskBtnBottom" class="secondary-btn">取消</button>
      </div>
    </form>`;
}

function riskSelectionKey(risk) {
  return risk?.[RISK_FIELDS.id] || `row:${risk?._row || ""}`;
}

function selectedRiskItems() {
  const risks = state.data?.risks || [];
  return risks
    .filter((risk) => state.selectedRiskIds.has(riskSelectionKey(risk)))
    .map((risk) => ({
      row: risk._row,
      riskId: risk[RISK_FIELDS.id] || "",
      title: risk[RISK_FIELDS.source] || risk[RISK_FIELDS.desc] || risk[RISK_FIELDS.id] || `Row ${risk._row}`,
    }));
}

function renderRisks() {
  const risks = state.data.risks || [];
  const validRiskKeys = new Set(risks.map(riskSelectionKey));
  state.selectedRiskIds = new Set([...state.selectedRiskIds].filter((key) => validRiskKeys.has(key)));
  const selectedCount = state.selectedRiskIds.size;
  const allSelected = risks.length > 0 && selectedCount === risks.length;
  const editingRisk = state.riskEditingId === "new"
    ? {}
    : risks.find((risk) => String(risk[RISK_FIELDS.id] || risk._row) === String(state.riskEditingId));
  $("#risksView").innerHTML = `
    <section class="panel">
      <div class="panel-head">
        <div>
          <h2>Risk & Blocker Log</h2>
          <p class="subtle">这里可以新增、编辑、删除风险；所有动作都会同步回 Excel。</p>
        </div>
        <div class="risk-toolbar">
          <span>${risks.length} 条</span>
          ${risks.length ? `<button id="selectAllRisksBtn" class="secondary-btn compact">${allSelected ? "取消全选" : "全选"}</button>` : ""}
          ${selectedCount ? `
            <span class="selection-pill">已选 ${selectedCount}</span>
            <button id="clearRiskSelectionBtn" class="secondary-btn compact">取消选择</button>
            <button id="deleteSelectedRisksBtn" class="danger-btn compact">删除已选</button>
          ` : ""}
          <button id="newRiskBtn" class="primary-btn compact">+ 新增风险</button>
        </div>
      </div>
      ${state.riskEditingId ? riskForm(editingRisk || {}) : ""}
      <div class="risk-board">
        ${risks.map((r) => {
          const riskId = r[RISK_FIELDS.id] || "";
          const riskKey = riskSelectionKey(r);
          const selected = state.selectedRiskIds.has(riskKey);
          const title = r[RISK_FIELDS.source] || r[RISK_FIELDS.desc] || "未命名风险";
          return `
          <article class="risk-card ${selected ? "selected" : ""}">
            <div class="risk-card-actions">
              <div class="risk-badges">
                <label class="risk-select">
                  <input class="risk-select-checkbox" type="checkbox" data-risk-key="${safeText(riskKey)}" data-risk-row="${safeText(r._row)}" data-risk-id="${safeText(riskId)}" ${selected ? "checked" : ""} />
                  <span>选择</span>
                </label>
                <span class="impact ${safeText(r[RISK_FIELDS.impact])}">${safeText(r[RISK_FIELDS.impact] || "P3")}</span>
              </div>
              <div class="risk-card-right">
                <span class="status ${cleanStatus(r[RISK_FIELDS.status])}">${safeText(r[RISK_FIELDS.status] || "")}</span>
                <button class="secondary-btn compact edit-risk-btn" data-risk-edit="${safeText(riskId || r._row)}">编辑</button>
                <button class="danger-btn compact delete-risk-btn" data-risk-row="${safeText(r._row)}" data-risk-id="${safeText(riskId)}" data-risk-title="${safeText(title)}">删除</button>
              </div>
            </div>
            <h3>${safeText(title)}</h3>
            <p>${safeText(r[RISK_FIELDS.desc] || "暂无卡点描述")}</p>
            <div class="risk-detail-grid">
              <div><small>处理方式</small><span>${safeText(r[RISK_FIELDS.action] || "未填写")}</span></div>
              <div><small>Owner</small><span>${safeText(r[RISK_FIELDS.owner] || r["Owner"] || r["责任人"] || "未指定")}</span></div>
              <div><small>Blocker状态</small><span>${safeText(r[RISK_FIELDS.blockerStatus] || "Open")}</span></div>
              <div><small>卡点开始</small><span>${safeText(r[RISK_FIELDS.blockerStart] || "未填写")}</span></div>
              <div><small>卡点截止</small><span>${safeText(r[RISK_FIELDS.blockerDue] || "未填写")}</span></div>
            </div>
            <div class="meta"><span>${safeText(r[RISK_FIELDS.module] || "")}</span><span>${safeText(riskId)}</span></div>
          </article>`;
        }).join("")}
      </div>
    </section>`;
}

function renderDecisions() {
  const rows = state.data.decisions || [];
  const editingDecision = state.decisionEditingId === "new"
    ? {}
    : rows.find((row) => String(row[DECISION_FIELDS.id] || row._row) === String(state.decisionEditingId));
  $("#decisionsView").innerHTML = `
    <section class="panel">
      <div class="panel-head">
        <div>
          <h2>Decision Log</h2>
          <p class="subtle">这里可以新增、编辑、删除决策；所有动作都会同步回 Excel。</p>
        </div>
        <div class="risk-toolbar">
          <span>${rows.length} 条</span>
          <button id="newDecisionBtn" class="primary-btn compact">+ 新增决策</button>
        </div>
      </div>
      ${state.decisionEditingId ? decisionForm(editingDecision || {}) : ""}
      <table class="table">
        <thead><tr><th>ID</th><th>日期</th><th>决策</th><th>决策人</th><th>影响范围</th><th>同步</th><th>状态</th><th>操作</th></tr></thead>
        <tbody>${rows.map((r) => {
          const decisionId = r[DECISION_FIELDS.id] || "";
          const title = r[DECISION_FIELDS.content] || "未命名决策";
          return `<tr>
            <td>${safeText(decisionId)}</td>
            <td>${safeText(r[DECISION_FIELDS.date])}</td>
            <td><strong>${safeText(title)}</strong><div class="subtle">${safeText(r[DECISION_FIELDS.notes] || "")}</div></td>
            <td>${safeText(r[DECISION_FIELDS.owner])}</td>
            <td>${safeText(r[DECISION_FIELDS.scope])}</td>
            <td>${safeText(r[DECISION_FIELDS.synced])}</td>
            <td><span class="status ${cleanStatus(r[DECISION_FIELDS.status])}">${safeText(r[DECISION_FIELDS.status])}</span></td>
            <td class="table-actions">
              <button class="secondary-btn compact edit-decision-btn" data-decision-edit="${safeText(decisionId || r._row)}">编辑</button>
              <button class="danger-btn compact delete-decision-btn" data-decision-row="${safeText(r._row)}" data-decision-id="${safeText(decisionId)}" data-decision-title="${safeText(title)}">删除</button>
            </td>
          </tr>`;
        }).join("")}</tbody>
      </table>
    </section>`;
}

function renderDecisionField(decision, field, label, type = "text", className = "") {
  const value = decision?.[field] || "";
  if (type === "textarea") {
    return `<label class="${className}"><span>${safeText(label)}</span><textarea name="${safeText(field)}">${safeText(value)}</textarea></label>`;
  }
  if (type === "status") {
    const options = ["Open", "Active", "In Progress", "Waiting", "Resolved", "Completed", "Cancelled"];
    return `<label class="${className}"><span>${safeText(label)}</span><select name="${safeText(field)}">${options.map((item) => `<option value="${safeText(item)}" ${value === item ? "selected" : ""}>${safeText(item)}</option>`).join("")}</select></label>`;
  }
  if (type === "yesNo") {
    const options = ["Yes", "No"];
    return `<label class="${className}"><span>${safeText(label)}</span><select name="${safeText(field)}">${options.map((item) => `<option value="${safeText(item)}" ${value === item ? "selected" : ""}>${safeText(item)}</option>`).join("")}</select></label>`;
  }
  return `<label class="${className}"><span>${safeText(label)}</span><input type="${type}" name="${safeText(field)}" value="${safeText(value)}" /></label>`;
}

function decisionForm(decision = {}) {
  const isNew = state.decisionEditingId === "new";
  return `
    <form id="decisionForm" class="risk-form decision-form" data-decision-row="${safeText(decision._row || "")}" data-decision-id="${safeText(decision[DECISION_FIELDS.id] || "")}">
      <div class="risk-form-title">
        <div>
          <h3>${isNew ? "新增 Decision" : "编辑 Decision"}</h3>
          <span>保存后会直接写回当前项目 Excel 的 Decision Log sheet。</span>
        </div>
        <button type="button" id="cancelDecisionBtn" class="secondary-btn compact">取消</button>
      </div>
      ${renderDecisionField(decision, DECISION_FIELDS.date, "决策日期", "date")}
      ${renderDecisionField(decision, DECISION_FIELDS.status, "当前状态", "status")}
      ${renderDecisionField(decision, DECISION_FIELDS.synced, "是否已同步", "yesNo")}
      ${renderDecisionField(decision, DECISION_FIELDS.owner, "决策人")}
      ${renderDecisionField(decision, DECISION_FIELDS.content, "决策内容", "textarea", "wide")}
      ${renderDecisionField(decision, DECISION_FIELDS.scope, "影响范围", "textarea", "wide")}
      ${renderDecisionField(decision, DECISION_FIELDS.notes, "备注", "textarea", "wide")}
      <div class="risk-form-actions">
        <button type="submit" class="primary-btn">${isNew ? "新增并同步 Excel" : "保存到 Excel"}</button>
        <button type="button" id="cancelDecisionBtnBottom" class="secondary-btn">取消</button>
      </div>
    </form>`;
}

function renderAssetField(asset, field, label, type = "text", className = "") {
  const value = asset?.[field] || "";
  if (type === "textarea") {
    return `<label class="${className}"><span>${safeText(label)}</span><textarea name="${safeText(field)}">${safeText(value)}</textarea></label>`;
  }
  if (type === "status") {
    const options = state.data?.options?.statuses || ["Not Started", "In Progress", "Waiting", "Blocked", "Completed"];
    return `<label class="${className}"><span>${safeText(label)}</span><select name="${safeText(field)}">${options.map((item) => `<option value="${safeText(item)}" ${value === item ? "selected" : ""}>${safeText(item)}</option>`).join("")}</select></label>`;
  }
  return `<label class="${className}"><span>${safeText(label)}</span><input type="${type}" name="${safeText(field)}" value="${safeText(value)}" /></label>`;
}

function assetForm(asset = {}) {
  const isNew = state.assetEditingId === "new";
  return `
    <form id="assetForm" class="risk-form asset-form" data-asset-row="${safeText(asset._row || "")}">
      <div class="risk-form-title">
        <div>
          <h3>${isNew ? "新增 Asset" : "编辑 Asset"}</h3>
          <span>保存后会直接写回当前项目 Excel 的 Version & Asset Tracker sheet。</span>
        </div>
        <button type="button" id="cancelAssetBtn" class="secondary-btn compact">取消</button>
      </div>
      ${renderAssetField(asset, ASSET_FIELDS.category, "资产类别")}
      ${renderAssetField(asset, ASSET_FIELDS.version, "当前版本")}
      ${renderAssetField(asset, ASSET_FIELDS.status, "当前状态", "status")}
      ${renderAssetField(asset, ASSET_FIELDS.lockDate, "Final Lock Date", "date")}
      ${renderAssetField(asset, ASSET_FIELDS.owner, "版本Owner")}
      ${renderAssetField(asset, ASSET_FIELDS.fileLink, "文件链接")}
      ${renderAssetField(asset, ASSET_FIELDS.linkedTask, "关联任务", "textarea", "wide")}
      ${renderAssetField(asset, ASSET_FIELDS.dod, "完成标准", "textarea", "wide")}
      ${renderAssetField(asset, ASSET_FIELDS.notes, "备注", "textarea", "wide")}
      <div class="risk-form-actions">
        <button type="submit" class="primary-btn">${isNew ? "新增并同步 Excel" : "保存到 Excel"}</button>
        <button type="button" id="cancelAssetBtnBottom" class="secondary-btn">取消</button>
      </div>
    </form>`;
}

function renderAssets() {
  const rows = state.data.assets || [];
  const editingAsset = state.assetEditingId === "new"
    ? {}
    : rows.find((row) => String(row._row) === String(state.assetEditingId));
  $("#assetsView").innerHTML = `
    <section class="panel">
      <div class="panel-head">
        <div>
          <h2>Version & Asset Tracker</h2>
          <p class="subtle">这里可以新增、编辑、删除素材资产；所有动作都会同步回 Excel。</p>
        </div>
        <div class="risk-toolbar">
          <span>${rows.length} 项</span>
          <button id="newAssetBtn" class="primary-btn compact">+ 新增 Asset</button>
        </div>
      </div>
      ${state.assetEditingId ? assetForm(editingAsset || {}) : ""}
      <div class="asset-grid">
        ${rows.map((r) => {
          const title = r[ASSET_FIELDS.category] || "未命名资产";
          return `
          <article class="asset-card">
            <div class="asset-card-head">
              <div>
                <h3>${safeText(title)}</h3>
                <p>${safeText(r[ASSET_FIELDS.linkedTask] || "")}</p>
              </div>
              <div class="asset-card-actions">
                <span class="status ${cleanStatus(r[ASSET_FIELDS.status])}">${safeText(r[ASSET_FIELDS.status] || "Not Started")}</span>
                <button class="secondary-btn compact edit-asset-btn" data-asset-edit="${safeText(r._row)}">编辑</button>
                <button class="danger-btn compact delete-asset-btn" data-asset-row="${safeText(r._row)}" data-asset-title="${safeText(title)}">删除</button>
              </div>
            </div>
            <div class="asset-detail-grid">
              <div><small>当前版本</small><span>${safeText(r[ASSET_FIELDS.version] || "无版本")}</span></div>
              <div><small>Owner</small><span>${safeText(r[ASSET_FIELDS.owner] || "未填写")}</span></div>
              <div><small>Final Lock Date</small><span>${safeText(r[ASSET_FIELDS.lockDate] || "未填写")}</span></div>
              <div><small>完成标准</small><span>${safeText(r[ASSET_FIELDS.dod] || "未填写")}</span></div>
            </div>
            ${r[ASSET_FIELDS.fileLink] ? `<a class="linked-file-open asset-file-open" href="${safeText(r[ASSET_FIELDS.fileLink])}" target="_blank" rel="noreferrer">打开文件 / 链接</a>` : ""}
          </article>`;
        }).join("")}
      </div>
    </section>`;
}

function render() {
  if (!state.data) return;
  setProjectTitle();
  if (state.view === "program") {
    $("#syncStatus").innerHTML = "";
  } else {
    renderSyncStatus();
  }
  renderPresetBar();
  renderProgram();
  renderDashboard();
  renderGrid();
  renderTimeline();
  renderGantt();
  renderCritical();
  renderWeekly();
  renderRisks();
  renderDecisions();
  renderAssets();
  renderHistory();
  bindDynamicEvents();
  iconize();
}

function bindDynamicEvents() {
  $all("[data-collapse-key]").forEach((node) => {
    node.addEventListener("click", () => {
      const key = node.dataset.collapseKey;
      if (state.collapsed.has(key)) state.collapsed.delete(key);
      else state.collapsed.add(key);
      render();
    });
  });
  $all("[data-row]").forEach((node) => {
    node.addEventListener("click", (event) => {
      if (event.target.closest("[data-collapse-key]") || event.target.closest(".task-drag-handle") || event.target.closest(".row-delete-btn") || event.target.classList.contains("bar-handle") || event.target.classList.contains("grid-edit")) return;
      const task = state.data.tasks.find((item) => String(item._row) === String(node.dataset.row));
      if (task) openDrawer(task);
    });
  });
  bindTaskReorder();
  $("#toggleAddTaskBtn")?.addEventListener("click", (event) => {
    event.stopPropagation();
    state.addTaskOpen = !state.addTaskOpen;
    render();
  });
  $("#cancelAddTaskBtn")?.addEventListener("click", (event) => {
    event.stopPropagation();
    state.addTaskOpen = false;
    render();
  });
  $("#addTaskForm")?.addEventListener("submit", addTaskFromGrid);
  $all(".row-delete-btn").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      deleteTaskFromGrid(btn.dataset.deleteRow, btn.dataset.taskId, btn.dataset.taskName);
    });
  });
  $("#newRiskBtn")?.addEventListener("click", (event) => {
    event.stopPropagation();
    state.riskEditingId = "new";
    render();
  });
  $("#cancelRiskBtn")?.addEventListener("click", (event) => {
    event.stopPropagation();
    state.riskEditingId = null;
    render();
  });
  $("#cancelRiskBtnBottom")?.addEventListener("click", (event) => {
    event.stopPropagation();
    state.riskEditingId = null;
    render();
  });
  $("#riskForm")?.addEventListener("submit", saveRisk);
  $("#selectAllRisksBtn")?.addEventListener("click", (event) => {
    event.stopPropagation();
    const risks = state.data?.risks || [];
    const allSelected = risks.length > 0 && state.selectedRiskIds.size === risks.length;
    state.selectedRiskIds = allSelected ? new Set() : new Set(risks.map(riskSelectionKey));
    render();
  });
  $("#clearRiskSelectionBtn")?.addEventListener("click", (event) => {
    event.stopPropagation();
    state.selectedRiskIds.clear();
    render();
  });
  $("#deleteSelectedRisksBtn")?.addEventListener("click", (event) => {
    event.stopPropagation();
    deleteSelectedRisks();
  });
  $all(".risk-select-checkbox").forEach((checkbox) => {
    checkbox.addEventListener("click", (event) => event.stopPropagation());
    checkbox.addEventListener("change", () => {
      if (checkbox.checked) state.selectedRiskIds.add(checkbox.dataset.riskKey);
      else state.selectedRiskIds.delete(checkbox.dataset.riskKey);
      render();
    });
  });
  $all(".edit-risk-btn").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      state.riskEditingId = btn.dataset.riskEdit;
      render();
    });
  });
  $all(".delete-risk-btn").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      deleteRisk(btn.dataset.riskRow, btn.dataset.riskId, btn.dataset.riskTitle);
    });
  });
  $("#newDecisionBtn")?.addEventListener("click", (event) => {
    event.stopPropagation();
    state.decisionEditingId = "new";
    render();
  });
  $("#cancelDecisionBtn")?.addEventListener("click", (event) => {
    event.stopPropagation();
    state.decisionEditingId = null;
    render();
  });
  $("#cancelDecisionBtnBottom")?.addEventListener("click", (event) => {
    event.stopPropagation();
    state.decisionEditingId = null;
    render();
  });
  $("#decisionForm")?.addEventListener("submit", saveDecision);
  $all(".edit-decision-btn").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      state.decisionEditingId = btn.dataset.decisionEdit;
      render();
    });
  });
  $all(".delete-decision-btn").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      deleteDecision(btn.dataset.decisionRow, btn.dataset.decisionId, btn.dataset.decisionTitle);
    });
  });
  $("#newAssetBtn")?.addEventListener("click", (event) => {
    event.stopPropagation();
    state.assetEditingId = "new";
    render();
  });
  $("#cancelAssetBtn")?.addEventListener("click", (event) => {
    event.stopPropagation();
    state.assetEditingId = null;
    render();
  });
  $("#cancelAssetBtnBottom")?.addEventListener("click", (event) => {
    event.stopPropagation();
    state.assetEditingId = null;
    render();
  });
  $("#assetForm")?.addEventListener("submit", saveAsset);
  $all(".edit-asset-btn").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      state.assetEditingId = btn.dataset.assetEdit;
      render();
    });
  });
  $all(".delete-asset-btn").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      deleteAsset(btn.dataset.assetRow, btn.dataset.assetTitle);
    });
  });
  $all("[data-project-id]").forEach((node) => {
    node.addEventListener("click", (event) => {
      if (event.target.closest("select") || event.target.closest(".project-level-editor") || event.target.closest(".project-reimport-form") || event.target.closest(".reimport-project-btn")) return;
      event.stopPropagation();
      enterProject(node.dataset.projectId);
    });
  });
  $all(".reimport-project-btn").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      state.reimportProjectId = state.reimportProjectId === btn.dataset.reimportProject ? null : btn.dataset.reimportProject;
      render();
    });
  });
  $all(".cancel-reimport-btn").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      state.reimportProjectId = null;
      render();
    });
  });
  $all(".project-reimport-form").forEach((form) => {
    form.addEventListener("click", (event) => event.stopPropagation());
    form.addEventListener("submit", reimportProjectFromForm);
  });
  $all("[data-project-level-select]").forEach((select) => {
    select.addEventListener("click", (event) => event.stopPropagation());
    select.addEventListener("change", () => saveProjectLevel(select.dataset.projectLevelSelect, select.value));
  });
  $("#newMiniProjectBtn")?.addEventListener("click", (event) => {
    event.stopPropagation();
    openMiniProjectForm();
  });
  $("#toggleImportProjectBtn")?.addEventListener("click", (event) => {
    event.stopPropagation();
    state.projectImportOpen = !state.projectImportOpen;
    render();
  });
  $("#cancelImportProjectBtn")?.addEventListener("click", (event) => {
    event.stopPropagation();
    state.projectImportOpen = false;
    render();
  });
  $("#projectImportForm")?.addEventListener("submit", importProjectFromForm);
  $all("[data-program-level]").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      state.programLevelFilter = btn.dataset.programLevel;
      render();
    });
  });
  $all(".edit-mini-btn").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      openMiniProjectForm(btn.dataset.miniId);
    });
  });
  $all(".mini-row").forEach((row) => {
    row.addEventListener("click", () => openMiniProjectForm(row.dataset.miniId));
  });
  bindMiniProjectForm();
  $all(".grid-edit").forEach((node) => {
    node.addEventListener("click", (event) => event.stopPropagation());
    const eventName = node.tagName === "SELECT" || node.type === "date" ? "change" : "blur";
    node.addEventListener(eventName, () => saveInlineEdit(node));
  });
  $all("[data-scale]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.ganttScale = btn.dataset.scale;
      renderGantt();
      bindDynamicEvents();
      iconize();
    });
  });
  $all("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyPreset(btn.dataset.preset);
    });
  });
  bindGanttDrag();
}

function bindTaskReorder() {
  let dragPayload = null;
  $all(".task-drag-handle").forEach((handle) => {
    handle.addEventListener("click", (event) => event.stopPropagation());
    handle.addEventListener("dragstart", (event) => {
      event.stopPropagation();
      dragPayload = {
        row: handle.dataset.dragRow,
        taskId: handle.dataset.taskId || "",
      };
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", JSON.stringify(dragPayload));
      handle.closest(".task-drop-target")?.classList.add("dragging");
    });
    handle.addEventListener("dragend", () => {
      $all(".task-drop-target").forEach((node) => node.classList.remove("drag-over", "drop-before", "drop-after", "dragging"));
      dragPayload = null;
    });
  });
  $all(".task-drop-target").forEach((target) => {
    target.addEventListener("dragover", (event) => {
      if (!dragPayload && event.dataTransfer.types.includes("text/plain")) {
        try {
          dragPayload = JSON.parse(event.dataTransfer.getData("text/plain"));
        } catch {
          dragPayload = null;
        }
      }
      if (!dragPayload || String(dragPayload.row) === String(target.dataset.row)) return;
      event.preventDefault();
      const rect = target.getBoundingClientRect();
      const position = event.clientY > rect.top + rect.height / 2 ? "after" : "before";
      target.classList.toggle("drop-before", position === "before");
      target.classList.toggle("drop-after", position === "after");
      target.classList.add("drag-over");
    });
    target.addEventListener("dragleave", () => {
      target.classList.remove("drag-over", "drop-before", "drop-after");
    });
    target.addEventListener("drop", async (event) => {
      event.preventDefault();
      event.stopPropagation();
      let payload = dragPayload;
      if (!payload) {
        try {
          payload = JSON.parse(event.dataTransfer.getData("text/plain"));
        } catch {
          payload = null;
        }
      }
      const rect = target.getBoundingClientRect();
      const position = event.clientY > rect.top + rect.height / 2 ? "after" : "before";
      $all(".task-drop-target").forEach((node) => node.classList.remove("drag-over", "drop-before", "drop-after", "dragging"));
      if (!payload || String(payload.row) === String(target.dataset.row)) return;
      await reorderTask(payload.row, payload.taskId, target.dataset.row, target.dataset.taskId || "", position);
      dragPayload = null;
    });
  });
}



async function importProjectFromForm(event) {
  event.preventDefault();
  const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
  const response = await fetch("/api/project-import", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const result = await response.json();
  if (!response.ok || !result.ok) {
    toast(result.error || "项目导入失败");
    return;
  }
  toast(`已导入：${result.project?.name || "项目"}（${result.level}）`);
  state.projectImportOpen = false;
  await loadProgram();
  render();
}

async function reimportProjectFromForm(event) {
  event.preventDefault();
  const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
  const response = await fetch("/api/project-reimport", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.ok) {
    toast(result.error || "项目重新导入失败，请检查 Excel 路径和表结构。");
    return;
  }
  toast(`已重新导入：${result.project?.name || "项目"}（${result.level}，${result.taskCount} 个节点）`);
  state.reimportProjectId = null;
  await loadProgram();
  render();
}

async function saveProjectLevel(projectId, level) {
  const response = await fetch("/api/project-level", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ projectId, level }),
  });
  const result = await response.json();
  if (!response.ok || !result.ok) {
    toast(result.error || "项目 Level 保存失败");
    return;
  }
  toast(`项目已调整为 ${level}`);
  await loadProgram();
  render();
}

async function addTaskFromGrid(event) {
  event.preventDefault();
  const fields = Object.fromEntries(new FormData(event.currentTarget).entries());
  const response = await fetch("/api/task-add", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      projectId: state.activeProjectId || state.data.projectId || "",
      workbookMtimeNs: state.data.sync?.workbookMtimeNs || "",
      fields,
    }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.ok) {
    if (result.sync && state.data) {
      state.data.sync = result.sync;
      renderSyncStatus();
    }
    toast(result.error || (response.status === 423 ? "Excel 文件正在打开，请关闭后再新增。" : response.status === 409 ? "Excel 已被外部修改，请先 Reload Excel。" : "新增节点失败"));
    return;
  }
  if (result.sync && state.data) state.data.sync = result.sync;
  state.addTaskOpen = false;
  toast(`已新增节点到 Excel：${fields[FIELDS.task]}`);
  await loadData();
}

async function deleteTaskFromGrid(row, taskId, taskName) {
  const label = taskName || taskId || `Row ${row}`;
  if (!confirm(`确认删除这个节点吗？\n\n${label}\n\n删除后会同步删除 Excel 中对应行。`)) return;
  const response = await fetch("/api/task-delete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      row,
      taskId,
      projectId: state.activeProjectId || state.data.projectId || "",
      workbookMtimeNs: state.data.sync?.workbookMtimeNs || "",
    }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.ok) {
    if (result.sync && state.data) {
      state.data.sync = result.sync;
      renderSyncStatus();
    }
    toast(result.error || (response.status === 423 ? "Excel 文件正在打开，请关闭后再删除。" : response.status === 409 ? "Excel 已被外部修改，请先 Reload Excel。" : "删除节点失败"));
    return;
  }
  if (result.sync && state.data) state.data.sync = result.sync;
  toast(`已删除节点：${label}`);
  await loadData();
}

async function reorderTask(sourceRow, sourceTaskId, targetRow, targetTaskId, position = "before") {
  const response = await fetch("/api/task-reorder", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sourceRow,
      sourceTaskId,
      targetRow,
      targetTaskId,
      position,
      projectId: state.activeProjectId || state.data.projectId || "",
      workbookMtimeNs: state.data.sync?.workbookMtimeNs || "",
    }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.ok) {
    if (result.sync && state.data) {
      state.data.sync = result.sync;
      renderSyncStatus();
    }
    const fallback = response.status === 423
      ? "Excel 文件正在打开，请关闭后再调整顺序。"
      : response.status === 409
        ? "Excel 已被外部修改，请先 Reload Excel 后再调整顺序。"
        : "节点排序失败";
    toast(result.error || fallback);
    return false;
  }
  if (result.sync && state.data) state.data.sync = result.sync;
  toast("节点顺序已同步回 Excel");
  await loadData();
  return true;
}

async function saveRisk(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const fields = Object.fromEntries(new FormData(form).entries());
  const response = await fetch("/api/risk", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      row: form.dataset.riskRow || "",
      riskId: form.dataset.riskId || "",
      projectId: state.activeProjectId || state.data.projectId || "",
      workbookMtimeNs: state.data.sync?.workbookMtimeNs || "",
      fields,
    }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.ok) {
    if (result.sync && state.data) {
      state.data.sync = result.sync;
      renderSyncStatus();
    }
    const fallback = response.status === 423
      ? "Excel 文件正在打开，请关闭后再保存风险。"
      : response.status === 409
        ? "Excel 已被外部修改，请先 Reload Excel 后再保存。"
        : "风险保存失败";
    toast(result.error || fallback);
    return;
  }
  if (result.sync && state.data) state.data.sync = result.sync;
  state.riskEditingId = null;
  toast("Risk & Blocker 已同步回 Excel");
  await loadData();
}

async function deleteRisk(row, riskId, riskTitle) {
  const label = riskTitle || riskId || `Row ${row}`;
  if (!confirm(`确认删除这个 Risk / Blocker 吗？\n\n${label}\n\n删除后会同步删除 Excel 中对应行。`)) return;
  const response = await fetch("/api/risk-delete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      row,
      riskId,
      projectId: state.activeProjectId || state.data.projectId || "",
      workbookMtimeNs: state.data.sync?.workbookMtimeNs || "",
    }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.ok) {
    if (result.sync && state.data) {
      state.data.sync = result.sync;
      renderSyncStatus();
    }
    const fallback = response.status === 423
      ? "Excel 文件正在打开，请关闭后再删除风险。"
      : response.status === 409
        ? "Excel 已被外部修改，请先 Reload Excel 后再删除。"
        : "风险删除失败";
    toast(result.error || fallback);
    return;
  }
  if (result.sync && state.data) state.data.sync = result.sync;
  state.riskEditingId = null;
  toast(`已删除 Risk / Blocker：${label}`);
  await loadData();
}

async function deleteSelectedRisks() {
  const items = selectedRiskItems();
  if (!items.length) {
    toast("请先选择要删除的 Risk / Blocker");
    return;
  }
  const preview = items.slice(0, 6).map((item) => `- ${item.title}`).join("\n");
  const more = items.length > 6 ? `\n...以及另外 ${items.length - 6} 条` : "";
  if (!confirm(`确认批量删除这 ${items.length} 条 Risk / Blocker 吗？\n\n${preview}${more}\n\n删除后会同步删除 Excel 中对应行。`)) return;
  const response = await fetch("/api/risk-batch-delete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      items: items.map((item) => ({ row: item.row, riskId: item.riskId })),
      projectId: state.activeProjectId || state.data.projectId || "",
      workbookMtimeNs: state.data.sync?.workbookMtimeNs || "",
    }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.ok) {
    if (result.sync && state.data) {
      state.data.sync = result.sync;
      renderSyncStatus();
    }
    const fallback = response.status === 423
      ? "Excel 文件正在打开，请关闭后再批量删除风险。"
      : response.status === 409
        ? "Excel 已被外部修改，请先 Reload Excel 后再批量删除。"
        : "批量删除风险失败";
    toast(result.error || fallback);
    return;
  }
  if (result.sync && state.data) state.data.sync = result.sync;
  state.selectedRiskIds.clear();
  toast(`已批量删除 ${result.deletedCount || items.length} 条 Risk / Blocker`);
  await loadData();
}

async function saveDecision(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const fields = Object.fromEntries(new FormData(form).entries());
  const response = await fetch("/api/decision", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      row: form.dataset.decisionRow || "",
      decisionId: form.dataset.decisionId || "",
      projectId: state.activeProjectId || state.data.projectId || "",
      workbookMtimeNs: state.data.sync?.workbookMtimeNs || "",
      fields,
    }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.ok) {
    if (result.sync && state.data) {
      state.data.sync = result.sync;
      renderSyncStatus();
    }
    const fallback = response.status === 423
      ? "Excel 文件正在打开，请关闭后再保存决策。"
      : response.status === 409
        ? "Excel 已被外部修改，请先 Reload Excel 后再保存。"
        : "决策保存失败";
    toast(result.error || fallback);
    return;
  }
  if (result.sync && state.data) state.data.sync = result.sync;
  state.decisionEditingId = null;
  toast("Decision Log 已同步回 Excel");
  await loadData();
}

async function deleteDecision(row, decisionId, decisionTitle) {
  const label = decisionTitle || decisionId || `Row ${row}`;
  if (!confirm(`确认删除这个 Decision 吗？\n\n${label}\n\n删除后会同步删除 Excel 中对应行。`)) return;
  const response = await fetch("/api/decision-delete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      row,
      decisionId,
      projectId: state.activeProjectId || state.data.projectId || "",
      workbookMtimeNs: state.data.sync?.workbookMtimeNs || "",
    }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.ok) {
    if (result.sync && state.data) {
      state.data.sync = result.sync;
      renderSyncStatus();
    }
    const fallback = response.status === 423
      ? "Excel 文件正在打开，请关闭后再删除决策。"
      : response.status === 409
        ? "Excel 已被外部修改，请先 Reload Excel 后再删除。"
        : "决策删除失败";
    toast(result.error || fallback);
    return;
  }
  if (result.sync && state.data) state.data.sync = result.sync;
  state.decisionEditingId = null;
  toast(`已删除 Decision：${label}`);
  await loadData();
}

async function saveAsset(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const fields = Object.fromEntries(new FormData(form).entries());
  const response = await fetch("/api/asset", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      row: form.dataset.assetRow || "",
      projectId: state.activeProjectId || state.data.projectId || "",
      workbookMtimeNs: state.data.sync?.workbookMtimeNs || "",
      fields,
    }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.ok) {
    if (result.sync && state.data) {
      state.data.sync = result.sync;
      renderSyncStatus();
    }
    const fallback = response.status === 423
      ? "Excel 文件正在打开，请关闭后再保存 Asset。"
      : response.status === 409
        ? "Excel 已被外部修改，请先 Reload Excel 后再保存。"
        : "Asset 保存失败";
    toast(result.error || fallback);
    return;
  }
  if (result.sync && state.data) state.data.sync = result.sync;
  state.assetEditingId = null;
  toast("Version & Asset Tracker 已同步回 Excel");
  await loadData();
}

async function deleteAsset(row, assetTitle) {
  const label = assetTitle || `Row ${row}`;
  if (!confirm(`确认删除这个 Asset 吗？\n\n${label}\n\n删除后会同步删除 Excel 中对应行。`)) return;
  const response = await fetch("/api/asset-delete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      row,
      projectId: state.activeProjectId || state.data.projectId || "",
      workbookMtimeNs: state.data.sync?.workbookMtimeNs || "",
    }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.ok) {
    if (result.sync && state.data) {
      state.data.sync = result.sync;
      renderSyncStatus();
    }
    const fallback = response.status === 423
      ? "Excel 文件正在打开，请关闭后再删除 Asset。"
      : response.status === 409
        ? "Excel 已被外部修改，请先 Reload Excel 后再删除。"
        : "Asset 删除失败";
    toast(result.error || fallback);
    return;
  }
  if (result.sync && state.data) state.data.sync = result.sync;
  state.assetEditingId = null;
  toast(`已删除 Asset：${label}`);
  await loadData();
}

async function enterProject(projectId) {
  const project = (state.program?.projects || []).find((item) => String(item.id) === String(projectId));
  const nextView = project?.entryView || "dashboard";
  state.activeProjectId = projectId || "";
  state.view = nextView;
  state.filters.stage = "全部阶段";
  state.filters.status = "全部状态";
  state.collapsed.clear();
  toast(project ? `进入项目：${project.name}` : "进入当前项目");
  await loadData(state.activeProjectId);
  setView(nextView);
}

function applyPreset(presetId) {
  const preset = PRESETS.find((item) => item.id === presetId) || PRESETS[0];
  state.preset = preset.id;
  state.groupBy = preset.groupBy;
  state.filters.stage = "全部阶段";
  state.filters.status = "全部状态";
  state.collapsed.clear();
  hydrateFilters();
  render();
}

async function postTaskUpdate(row, fields, successMessage) {
  const task = state.data.tasks.find((item) => String(item._row) === String(row));
  const response = await fetch("/api/task", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      row,
      taskId: task?.[FIELDS.taskId] || "",
      projectId: state.activeProjectId || state.data.projectId || "",
      workbookMtimeNs: state.data.sync?.workbookMtimeNs || "",
      fields,
    }),
  });
  let payload = {};
  try {
    payload = await response.json();
  } catch {
    payload = {};
  }
  if (!response.ok || !payload.ok) {
    if (payload.sync && state.data) {
      state.data.sync = payload.sync;
      renderSyncStatus();
    }
    const fallback = response.status === 423
      ? "Excel 文件正在打开或被占用，请关闭 Excel 后再保存。"
      : response.status === 409
        ? "Excel 已在你加载后被外部修改，请先 Reload Excel。"
      : "保存失败";
    toast(payload.error || fallback);
    return false;
  }
  if (payload.sync && state.data) state.data.sync = payload.sync;
  state.hasUnsavedChanges = false;
  toast(successMessage || (payload.changed ? `已保存 ${payload.changed} 项修改到 Excel` : "没有检测到变化"));
  await loadData();
  return true;
}

async function saveInlineEdit(node) {
  const row = node.dataset.row;
  const field = node.dataset.field;
  const task = state.data.tasks.find((item) => String(item._row) === String(row));
  if (task && String(task[field] || "") === String(node.value || "")) return;
  await postTaskUpdate(row, { [field]: node.value }, "Grid 已保存到 Excel");
}

function fieldInput(task, field, type = "text") {
  const value = task[field] || "";
  if (type === "textarea") return `<textarea data-field="${field}">${safeText(value)}</textarea>`;
  return `<input type="${type}" data-field="${field}" value="${safeText(value)}" />`;
}

function fieldSelect(task, field, values) {
  return `<select data-field="${field}">${values.map((value) => `<option value="${safeText(value)}" ${task[field] === value ? "selected" : ""}>${safeText(value)}</option>`).join("")}</select>`;
}

function openDrawer(task) {
  state.selectedTask = task;
  state.hasUnsavedChanges = false;
  renderSyncStatus();
  const links = taskAssociations(task);
  $("#drawerTitle").textContent = task[FIELDS.task];
  $("#drawerBody").innerHTML = `
      <div class="form-grid">
      <div class="field"><label>Task ID</label><input value="${safeText(task[FIELDS.taskId] || "")}" readonly /></div>
      <div class="field"><label>Predecessors</label>${fieldInput(task, FIELDS.predecessors)}</div>
      <div class="field full"><label>任务节点</label>${fieldInput(task, FIELDS.task, "textarea")}</div>
      <div class="field"><label>阶段/端口</label>${fieldInput(task, FIELDS.stage)}</div>
      <div class="field"><label>一级WBS</label>${fieldInput(task, FIELDS.wbs1)}</div>
      <div class="field"><label>计划开始时间</label>${fieldInput(task, FIELDS.planStart, "date")}</div>
      <div class="field"><label>计划完成时间</label>${fieldInput(task, FIELDS.planEnd, "date")}</div>
      <div class="field"><label>实际开始时间</label>${fieldInput(task, FIELDS.actualStart, "date")}</div>
      <div class="field"><label>实际完成时间</label>${fieldInput(task, FIELDS.actualEnd, "date")}</div>
      <div class="field"><label>当前状态</label>${fieldSelect(task, FIELDS.status, state.data.options.statuses)}</div>
      <div class="field"><label>影响等级</label>${fieldSelect(task, FIELDS.impact, state.data.options.impacts)}</div>
      <div class="field"><label>R（执行）</label>${fieldInput(task, FIELDS.r)}</div>
      <div class="field"><label>A（拍板）</label>${fieldInput(task, FIELDS.a)}</div>
      <div class="field full"><label>当前具体人员</label>${fieldInput(task, FIELDS.people, "textarea")}</div>
      <div class="field full"><label>当前卡点 / Blocker</label>${fieldInput(task, FIELDS.blocker, "textarea")}</div>
      <div class="field"><label>下一动作Owner</label>${fieldInput(task, FIELDS.nextOwner)}</div>
      <div class="field"><label>下一动作Due</label>${fieldInput(task, FIELDS.nextDue, "date")}</div>
      <div class="field full"><label>下一动作</label>${fieldInput(task, FIELDS.nextAction, "textarea")}</div>
      <div class="field full"><label>Definition of Done / 完成标准</label>${fieldInput(task, FIELDS.dod, "textarea")}</div>
      <div class="field full"><label>输入物</label>${fieldInput(task, FIELDS.input, "textarea")}</div>
      <div class="field full"><label>输出物</label>${fieldInput(task, FIELDS.output, "textarea")}</div>
    </div>
    <div class="linked-panel">
      <h3>关联信息</h3>
      ${linkedList("Risk / Blocker", "risk", links.risks, (item) => item["当前卡点 / 风险描述"] || item["来源任务"])}
      ${linkedList("Decision", "decision", links.decisions, (item) => `${item["决策ID"] || ""} ${item["决策内容"] || ""}`)}
      ${linkedList("Asset", "asset", links.assets, (item) => `${item["资产类别"] || ""} ${item["当前版本"] || ""}`)}
      <div id="linkedQuickPanel" class="linked-quick-panel"></div>
    </div>
    <div class="drawer-actions">
      <button id="saveTaskBtn" class="primary-btn">保存到 Excel</button>
      <button class="secondary-btn" onclick="closeDrawer()">取消</button>
    </div>`;
  $("#drawer").classList.add("open");
  $("#drawer").setAttribute("aria-hidden", "false");
  $("#saveTaskBtn").addEventListener("click", saveDrawer);
  $("#drawerBody").querySelectorAll("[data-field]").forEach((node) => {
    const markDirty = () => {
      state.hasUnsavedChanges = true;
      renderSyncStatus();
    };
    node.addEventListener("input", markDirty);
    node.addEventListener("change", markDirty);
  });
  bindLinkedQuickPanel();
}

function linkedList(title, type, rows, renderText) {
  return `
    <section class="linked-section">
      <div class="linked-title">
        <span>${safeText(title)}</span>
        <div class="linked-title-actions">
          <b>${rows.length}</b>
          <button class="secondary-btn compact linked-add-btn" type="button" data-linked-type="${safeText(type)}">+ \u65b0\u589e</button>
        </div>
      </div>
      ${rows.length ? rows.slice(0, 5).map((item, index) => `
        <article class="linked-click-item ${item._virtualRisk ? "virtual-risk" : ""}">
          <button class="linked-open-btn" type="button" data-linked-type="${safeText(type)}" data-linked-index="${index}">
            <strong>${safeText(renderText(item))}</strong>
            <span>${safeText(linkedSubline(type, item))}</span>
          </button>
          <div class="linked-item-actions">
            ${item._virtualRisk
              ? `<span class="virtual-risk-source">任务字段</span>`
              : `<button class="secondary-btn compact linked-edit-btn" type="button" data-linked-type="${safeText(type)}" data-linked-index="${index}">\u7f16\u8f91</button>
                 <button class="danger-btn compact linked-delete-btn" type="button" data-linked-type="${safeText(type)}" data-linked-index="${index}">\u5220\u9664</button>`}
          </div>
        </article>`).join("") : `<p class="subtle">\u6682\u65e0\u5173\u8054\uff0c\u70b9\u51fb\u53f3\u4e0a\u89d2\u300c+ \u65b0\u589e\u300d\u521b\u5efa\u3002</p>`}
    </section>`;
}

function linkedSubline(type, item) {
  if (type === "risk") {
    return `${item[RISK_FIELDS.status] || "No Status"} · ${item[RISK_FIELDS.impact] || "P3"} · ${item[RISK_FIELDS.owner] || item[RISK_FIELDS.module] || ""}`;
  }
  if (type === "decision") {
    return `${item[DECISION_FIELDS.status] || "Open"} · ${item[DECISION_FIELDS.date] || ""} · ${item[DECISION_FIELDS.owner] || ""}`;
  }
  if (type === "asset") {
    return `${item[ASSET_FIELDS.status] || "No Status"} · ${item[ASSET_FIELDS.lockDate] || ""} · ${item[ASSET_FIELDS.owner] || ""}`;
  }
  return "";
}

function detailRow(label, value) {
  return `
    <div class="linked-detail-row">
      <small>${safeText(label)}</small>
      <span>${safeText(value || "\u672a\u586b\u5199")}</span>
    </div>`;
}

function linkDetailBlock(type, item) {
  if (type === "risk") {
    return `
      <div class="linked-detail-grid">
        ${detailRow("Risk ID", item[RISK_FIELDS.id])}
        ${detailRow(`${RISK_FIELDS.status} / ${RISK_FIELDS.impact}`, `${item[RISK_FIELDS.status] || ""} / ${item[RISK_FIELDS.impact] || ""}`)}
        ${detailRow(RISK_FIELDS.source, item[RISK_FIELDS.source])}
        ${detailRow("Owner", item[RISK_FIELDS.owner])}
        ${detailRow(RISK_FIELDS.desc, item[RISK_FIELDS.desc])}
        ${detailRow(RISK_FIELDS.action, item[RISK_FIELDS.action])}
        ${detailRow(RISK_FIELDS.blockerStatus, item[RISK_FIELDS.blockerStatus])}
        ${detailRow(`${RISK_FIELDS.blockerStart} / ${RISK_FIELDS.blockerDue}`, `${item[RISK_FIELDS.blockerStart] || "\u672a\u586b\u5199"} / ${item[RISK_FIELDS.blockerDue] || "\u672a\u586b\u5199"}`)}
        ${detailRow(RISK_FIELDS.escalation, item[RISK_FIELDS.escalation])}
        ${detailRow(RISK_FIELDS.trigger, item[RISK_FIELDS.trigger])}
        ${detailRow(RISK_FIELDS.dod, item[RISK_FIELDS.dod])}
        ${detailRow(RISK_FIELDS.notes, item[RISK_FIELDS.notes])}
      </div>`;
  }
  if (type === "decision") {
    return `
      <div class="linked-detail-grid">
        ${detailRow(DECISION_FIELDS.id, item[DECISION_FIELDS.id])}
        ${detailRow(DECISION_FIELDS.date, item[DECISION_FIELDS.date])}
        ${detailRow(DECISION_FIELDS.status, item[DECISION_FIELDS.status])}
        ${detailRow(DECISION_FIELDS.owner, item[DECISION_FIELDS.owner])}
        ${detailRow(DECISION_FIELDS.content, item[DECISION_FIELDS.content])}
        ${detailRow(DECISION_FIELDS.scope, item[DECISION_FIELDS.scope])}
        ${detailRow(DECISION_FIELDS.synced, item[DECISION_FIELDS.synced])}
        ${detailRow(DECISION_FIELDS.notes, item[DECISION_FIELDS.notes])}
      </div>`;
  }
  if (type === "asset") {
    const fileLink = item[ASSET_FIELDS.fileLink] || "";
    return `
      <div class="linked-detail-grid">
        ${detailRow(ASSET_FIELDS.category, item[ASSET_FIELDS.category])}
        ${detailRow(ASSET_FIELDS.linkedTask, item[ASSET_FIELDS.linkedTask])}
        ${detailRow(ASSET_FIELDS.version, item[ASSET_FIELDS.version])}
        ${detailRow(ASSET_FIELDS.lockDate, item[ASSET_FIELDS.lockDate])}
        ${detailRow(ASSET_FIELDS.owner, item[ASSET_FIELDS.owner])}
        ${detailRow(ASSET_FIELDS.status, item[ASSET_FIELDS.status])}
        ${detailRow(ASSET_FIELDS.dod, item[ASSET_FIELDS.dod])}
        ${detailRow(ASSET_FIELDS.fileLink, fileLink)}
        ${fileLink ? `<a class="linked-file-open" href="${safeText(fileLink)}" target="_blank" rel="noreferrer">\u6253\u5f00\u6587\u4ef6 / \u94fe\u63a5</a>` : ""}
        ${detailRow(ASSET_FIELDS.notes, item[ASSET_FIELDS.notes])}
      </div>`;
  }
  return "";
}

function getLinkedRows(type) {
  if (!state.selectedTask) return [];
  const links = taskAssociations(state.selectedTask);
  if (type === "risk") return links.risks;
  if (type === "decision") return links.decisions;
  if (type === "asset") return links.assets;
  return [];
}

function getLinkedItem(type, index) {
  const rows = getLinkedRows(type);
  return rows[Number(index)] || null;
}

function linkedTitle(type) {
  if (type === "risk") return "Risk / Blocker";
  if (type === "decision") return "Decision";
  if (type === "asset") return "Asset";
  return "\u5173\u8054\u4fe1\u606f";
}

function linkedDefaultItem(type) {
  const task = state.selectedTask || {};
  if (type === "risk") {
    return {
      [RISK_FIELDS.module]: task[FIELDS.stage] || task[FIELDS.wbs1] || "",
      [RISK_FIELDS.source]: task[FIELDS.task] || "",
      [RISK_FIELDS.status]: "Not Started",
      [RISK_FIELDS.impact]: "P3",
      [RISK_FIELDS.blockerStatus]: "Open",
      [RISK_FIELDS.owner]: task[FIELDS.r] || "",
      [RISK_FIELDS.blockerStart]: state.data?.today || "",
    };
  }
  if (type === "decision") {
    const scope = [task[FIELDS.wbs1], task[FIELDS.wbs2], task[FIELDS.task]].filter(Boolean).join(" / ");
    return {
      [DECISION_FIELDS.date]: state.data?.today || "",
      [DECISION_FIELDS.status]: "Open",
      [DECISION_FIELDS.synced]: "No",
      [DECISION_FIELDS.owner]: task[FIELDS.a] || task[FIELDS.r] || "",
      [DECISION_FIELDS.scope]: scope,
    };
  }
  if (type === "asset") {
    return {
      [ASSET_FIELDS.category]: task[FIELDS.output] || "",
      [ASSET_FIELDS.linkedTask]: task[FIELDS.task] || "",
      [ASSET_FIELDS.owner]: task[FIELDS.r] || "",
      [ASSET_FIELDS.status]: "Not Started",
    };
  }
  return {};
}

function linkedQuickInput(label, name, value = "", type = "text", wide = false) {
  return `<label class="${wide ? "wide" : ""}"><span>${safeText(label)}</span><input type="${safeText(type)}" name="${safeText(name)}" value="${safeText(value)}" /></label>`;
}

function linkedQuickSelect(label, name, options, value = "", wide = false) {
  const optionList = options && options.length ? options : [value].filter(Boolean);
  return `<label class="${wide ? "wide" : ""}"><span>${safeText(label)}</span><select name="${safeText(name)}">${optionList.map((item) => `<option value="${safeText(item)}" ${String(value || "") === String(item) ? "selected" : ""}>${safeText(item)}</option>`).join("")}</select></label>`;
}

function linkedQuickTextarea(label, name, value = "", wide = true) {
  return `<label class="${wide ? "wide" : ""}"><span>${safeText(label)}</span><textarea name="${safeText(name)}">${safeText(value)}</textarea></label>`;
}

function linkedFormBlock(type, item = {}, mode = "create") {
  const title = linkedTitle(type);
  const yesNo = ["No", "Yes"];
  const statusOptions = state.data?.options?.statuses || ["Not Started", "In Progress", "Waiting", "Blocked", "Completed"];
  const impactOptions = state.data?.options?.impacts || ["P0", "P1", "P2", "P3"];
  const blockerOptions = state.data?.options?.blockerStatuses || ["Open", "In Progress", "Escalated", "Resolved"];
  const decisionStatus = ["Open", "Active", "In Progress", "Waiting", "Resolved", "Completed", "Cancelled"];
  const body = type === "risk" ? `
      ${linkedQuickInput(RISK_FIELDS.source, RISK_FIELDS.source, item[RISK_FIELDS.source])}
      ${linkedQuickInput(RISK_FIELDS.module, RISK_FIELDS.module, item[RISK_FIELDS.module])}
      ${linkedQuickSelect(RISK_FIELDS.status, RISK_FIELDS.status, statusOptions, item[RISK_FIELDS.status] || "Not Started")}
      ${linkedQuickSelect(RISK_FIELDS.impact, RISK_FIELDS.impact, impactOptions, item[RISK_FIELDS.impact] || "P3")}
      ${linkedQuickTextarea(RISK_FIELDS.desc, RISK_FIELDS.desc, item[RISK_FIELDS.desc])}
      ${linkedQuickTextarea(RISK_FIELDS.action, RISK_FIELDS.action, item[RISK_FIELDS.action])}
      ${linkedQuickInput(RISK_FIELDS.owner, RISK_FIELDS.owner, item[RISK_FIELDS.owner])}
      ${linkedQuickSelect(RISK_FIELDS.blockerStatus, RISK_FIELDS.blockerStatus, blockerOptions, item[RISK_FIELDS.blockerStatus] || "Open")}
      ${linkedQuickInput(RISK_FIELDS.blockerStart, RISK_FIELDS.blockerStart, item[RISK_FIELDS.blockerStart], "date")}
      ${linkedQuickInput(RISK_FIELDS.blockerDue, RISK_FIELDS.blockerDue, item[RISK_FIELDS.blockerDue], "date")}
      ${linkedQuickSelect(RISK_FIELDS.escalation, RISK_FIELDS.escalation, yesNo, item[RISK_FIELDS.escalation] || "No")}
      ${linkedQuickTextarea(RISK_FIELDS.notes, RISK_FIELDS.notes, item[RISK_FIELDS.notes])}
    ` : type === "decision" ? `
      ${linkedQuickInput(DECISION_FIELDS.date, DECISION_FIELDS.date, item[DECISION_FIELDS.date], "date")}
      ${linkedQuickSelect(DECISION_FIELDS.status, DECISION_FIELDS.status, decisionStatus, item[DECISION_FIELDS.status] || "Open")}
      ${linkedQuickSelect(DECISION_FIELDS.synced, DECISION_FIELDS.synced, yesNo, item[DECISION_FIELDS.synced] || "No")}
      ${linkedQuickInput(DECISION_FIELDS.owner, DECISION_FIELDS.owner, item[DECISION_FIELDS.owner])}
      ${linkedQuickTextarea(DECISION_FIELDS.content, DECISION_FIELDS.content, item[DECISION_FIELDS.content])}
      ${linkedQuickTextarea(DECISION_FIELDS.scope, DECISION_FIELDS.scope, item[DECISION_FIELDS.scope])}
      ${linkedQuickTextarea(DECISION_FIELDS.notes, DECISION_FIELDS.notes, item[DECISION_FIELDS.notes])}
    ` : `
      ${linkedQuickInput(ASSET_FIELDS.category, ASSET_FIELDS.category, item[ASSET_FIELDS.category])}
      ${linkedQuickInput(ASSET_FIELDS.linkedTask, ASSET_FIELDS.linkedTask, item[ASSET_FIELDS.linkedTask])}
      ${linkedQuickInput(ASSET_FIELDS.version, ASSET_FIELDS.version, item[ASSET_FIELDS.version])}
      ${linkedQuickInput(ASSET_FIELDS.lockDate, ASSET_FIELDS.lockDate, item[ASSET_FIELDS.lockDate], "date")}
      ${linkedQuickInput(ASSET_FIELDS.owner, ASSET_FIELDS.owner, item[ASSET_FIELDS.owner])}
      ${linkedQuickInput(ASSET_FIELDS.fileLink, ASSET_FIELDS.fileLink, item[ASSET_FIELDS.fileLink])}
      ${linkedQuickSelect(ASSET_FIELDS.status, ASSET_FIELDS.status, statusOptions, item[ASSET_FIELDS.status] || "Not Started")}
      ${linkedQuickTextarea(ASSET_FIELDS.dod, ASSET_FIELDS.dod, item[ASSET_FIELDS.dod])}
      ${linkedQuickTextarea(ASSET_FIELDS.notes, ASSET_FIELDS.notes, item[ASSET_FIELDS.notes])}
    `;
  return `
    <form id="linkedQuickForm" class="linked-quick-form" data-linked-type="${safeText(type)}" data-linked-row="${safeText(item._row || "")}" data-linked-risk-id="${safeText(item[RISK_FIELDS.id] || "")}" data-linked-decision-id="${safeText(item[DECISION_FIELDS.id] || "")}">
      <div class="linked-quick-head">
        <div>
          <small>${mode === "create" ? "Create" : "Edit"}</small>
          <h4>${mode === "create" ? "\u65b0\u589e" : "\u7f16\u8f91"} ${safeText(title)}</h4>
        </div>
        <button class="secondary-btn compact" type="button" id="cancelLinkedQuickForm">\u53d6\u6d88</button>
      </div>
      <div class="linked-quick-form-grid">${body}</div>
      <div class="linked-quick-actions">
        <button class="primary-btn" type="submit">\u4fdd\u5b58\u5230 Excel</button>
      </div>
    </form>`;
}

function openLinkedQuickPanel(type, index) {
  if (!state.selectedTask) return;
  const item = getLinkedItem(type, index);
  const panel = $("#linkedQuickPanel");
  if (!item || !panel) return;
  panel.innerHTML = `
    <div class="linked-quick-card">
      <div class="linked-quick-head">
        <div>
          <small>Quick View</small>
          <h4>${safeText(linkedTitle(type))}</h4>
        </div>
        <div class="linked-quick-head-actions">
          <button class="secondary-btn compact linked-quick-edit-btn" type="button" data-linked-type="${safeText(type)}" data-linked-index="${safeText(index)}">编辑</button>
          <button class="danger-btn compact linked-quick-delete-btn" type="button" data-linked-type="${safeText(type)}" data-linked-index="${safeText(index)}">删除</button>
          <button class="secondary-btn compact" type="button" id="closeLinkedQuickPanel">\u6536\u8d77</button>
        </div>
      </div>
      ${linkDetailBlock(type, item)}
    </div>`;
  bindLinkedQuickPanelActions();
  panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function openLinkedQuickForm(type, index = null) {
  if (!state.selectedTask) return;
  const panel = $("#linkedQuickPanel");
  if (!panel) return;
  const item = index === null ? linkedDefaultItem(type) : getLinkedItem(type, index);
  if (!item) return;
  panel.innerHTML = linkedFormBlock(type, item, index === null ? "create" : "edit");
  bindLinkedQuickPanelActions();
  panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function linkedIdentityPayload(type, item) {
  if (type === "risk") return { row: item._row || "", riskId: item[RISK_FIELDS.id] || "" };
  if (type === "decision") return { row: item._row || "", decisionId: item[DECISION_FIELDS.id] || "" };
  return { row: item._row || "" };
}

async function refreshDrawerAfterLinkedChange() {
  const oldTaskId = state.selectedTask?.[FIELDS.taskId] || "";
  const oldRow = state.selectedTask?._row;
  await loadData();
  const updated = (state.data?.tasks || []).find((task) =>
    (oldTaskId && task[FIELDS.taskId] === oldTaskId) || String(task._row) === String(oldRow)
  );
  if (updated) openDrawer(updated);
}

async function saveLinkedQuickForm(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const type = form.dataset.linkedType;
  const fields = Object.fromEntries(new FormData(form).entries());
  const endpoint = type === "risk" ? "/api/risk" : type === "decision" ? "/api/decision" : "/api/asset";
  const body = {
    row: form.dataset.linkedRow || "",
    projectId: state.activeProjectId || state.data.projectId || "",
    workbookMtimeNs: state.data.sync?.workbookMtimeNs || "",
    fields,
  };
  if (type === "risk") body.riskId = form.dataset.linkedRiskId || "";
  if (type === "decision") body.decisionId = form.dataset.linkedDecisionId || "";
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.ok) {
    if (result.sync && state.data) {
      state.data.sync = result.sync;
      renderSyncStatus();
    }
    const fallback = response.status === 423
      ? "Excel \u6587\u4ef6\u6b63\u5728\u6253\u5f00\uff0c\u8bf7\u5173\u95ed\u540e\u518d\u4fdd\u5b58\u5173\u8054\u4fe1\u606f\u3002"
      : response.status === 409
        ? "Excel \u5df2\u88ab\u5916\u90e8\u4fee\u6539\uff0c\u8bf7\u5148 Reload Excel \u540e\u518d\u4fdd\u5b58\u3002"
        : "\u5173\u8054\u4fe1\u606f\u4fdd\u5b58\u5931\u8d25";
    toast(result.error || fallback);
    return;
  }
  if (result.sync && state.data) state.data.sync = result.sync;
  toast(`${linkedTitle(type)} \u5df2\u540c\u6b65\u56de Excel`);
  await refreshDrawerAfterLinkedChange();
}

async function deleteLinkedItem(type, index) {
  const item = getLinkedItem(type, index);
  if (!item) return;
  const label = type === "risk"
    ? item[RISK_FIELDS.desc] || item[RISK_FIELDS.source] || item[RISK_FIELDS.id]
    : type === "decision"
      ? item[DECISION_FIELDS.content] || item[DECISION_FIELDS.id]
      : item[ASSET_FIELDS.category] || item[ASSET_FIELDS.linkedTask];
  if (!confirm(`\u786e\u8ba4\u5220\u9664\u8fd9\u4e2a ${linkedTitle(type)} \u5417\uff1f\n\n${label || `Row ${item._row}`}\n\n\u5220\u9664\u540e\u4f1a\u540c\u6b65\u5220\u9664 Excel \u4e2d\u5bf9\u5e94\u884c\u3002`)) return;
  const endpoint = type === "risk" ? "/api/risk-delete" : type === "decision" ? "/api/decision-delete" : "/api/asset-delete";
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...linkedIdentityPayload(type, item),
      projectId: state.activeProjectId || state.data.projectId || "",
      workbookMtimeNs: state.data.sync?.workbookMtimeNs || "",
    }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.ok) {
    if (result.sync && state.data) {
      state.data.sync = result.sync;
      renderSyncStatus();
    }
    const fallback = response.status === 423
      ? "Excel \u6587\u4ef6\u6b63\u5728\u6253\u5f00\uff0c\u8bf7\u5173\u95ed\u540e\u518d\u5220\u9664\u5173\u8054\u4fe1\u606f\u3002"
      : response.status === 409
        ? "Excel \u5df2\u88ab\u5916\u90e8\u4fee\u6539\uff0c\u8bf7\u5148 Reload Excel \u540e\u518d\u5220\u9664\u3002"
        : "\u5173\u8054\u4fe1\u606f\u5220\u9664\u5931\u8d25";
    toast(result.error || fallback);
    return;
  }
  if (result.sync && state.data) state.data.sync = result.sync;
  toast(`\u5df2\u5220\u9664 ${linkedTitle(type)}\uff1a${label || `Row ${item._row}`}`);
  await refreshDrawerAfterLinkedChange();
}

function bindLinkedQuickPanelActions() {
  $("#closeLinkedQuickPanel")?.addEventListener("click", () => {
    const panel = $("#linkedQuickPanel");
    if (panel) panel.innerHTML = "";
  });
  $("#cancelLinkedQuickForm")?.addEventListener("click", () => {
    const panel = $("#linkedQuickPanel");
    if (panel) panel.innerHTML = "";
  });
  $all(".linked-quick-edit-btn").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      openLinkedQuickForm(button.dataset.linkedType, button.dataset.linkedIndex);
    });
  });
  $all(".linked-quick-delete-btn").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      deleteLinkedItem(button.dataset.linkedType, button.dataset.linkedIndex);
    });
  });
  $("#linkedQuickForm")?.addEventListener("submit", saveLinkedQuickForm);
}

function bindLinkedQuickPanel() {
  $all(".linked-open-btn").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      openLinkedQuickPanel(button.dataset.linkedType, button.dataset.linkedIndex);
    });
  });
  $all(".linked-add-btn").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      openLinkedQuickForm(button.dataset.linkedType, null);
    });
  });
  $all(".linked-edit-btn").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      openLinkedQuickForm(button.dataset.linkedType, button.dataset.linkedIndex);
    });
  });
  $all(".linked-delete-btn").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      deleteLinkedItem(button.dataset.linkedType, button.dataset.linkedIndex);
    });
  });
  bindLinkedQuickPanelActions();
}

async function saveDrawer() {
  const fields = {};
  $("#drawerBody").querySelectorAll("[data-field]").forEach((node) => {
    fields[node.dataset.field] = node.value;
  });
  const ok = await postTaskUpdate(state.selectedTask._row, fields, "已保存到 Excel");
  if (ok) closeDrawer();
}

function closeDrawer() {
  $("#drawer").classList.remove("open");
  $("#drawer").setAttribute("aria-hidden", "true");
  state.hasUnsavedChanges = false;
  renderSyncStatus();
}

function bindGanttDrag() {
  let drag = null;
  $all(".gantt-bar").forEach((bar) => {
    bar.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      const lane = bar.parentElement;
      const dayWidth = parseFloat(getComputedStyle(lane).getPropertyValue("--day-width")) || 12;
      drag = {
        bar,
        edge: event.target.dataset.edge || "move",
        dayWidth,
        startX: event.clientX,
        initialLeft: parseFloat(bar.style.left),
        initialWidth: parseFloat(bar.style.width),
      };
      bar.setPointerCapture(event.pointerId);
    });
    bar.addEventListener("pointermove", (event) => {
      if (!drag) return;
      const delta = Math.round((event.clientX - drag.startX) / drag.dayWidth) * drag.dayWidth;
      if (drag.edge === "left") {
        const nextLeft = Math.max(drag.initialLeft + delta, 0);
        const right = drag.initialLeft + drag.initialWidth;
        bar.style.left = `${Math.min(nextLeft, right - drag.dayWidth)}px`;
        bar.style.width = `${Math.max(right - parseFloat(bar.style.left), drag.dayWidth)}px`;
      } else if (drag.edge === "right") {
        bar.style.width = `${Math.max(drag.initialWidth + delta, drag.dayWidth)}px`;
      } else {
        bar.style.left = `${Math.max(drag.initialLeft + delta, 0)}px`;
      }
    });
    bar.addEventListener("pointerup", async () => {
      if (!drag) return;
      const tasks = filteredTasks();
      const { min } = ganttRange(tasks);
      const startOffset = Math.round(parseFloat(bar.style.left) / drag.dayWidth);
      const days = Math.round(parseFloat(bar.style.width) / drag.dayWidth);
      const start = addDays(min, startOffset);
      const end = addDays(start, Math.max(days - 1, 0));
      drag = null;
      await updateTaskDates(bar.dataset.row, iso(start), iso(end));
    });
  });
}

async function updateTaskDates(row, start, end) {
  await postTaskUpdate(row, { [FIELDS.planStart]: start, [FIELDS.planEnd]: end }, `甘特图日期已更新：${start} -> ${end}`);
}

function setView(view) {
  state.view = view;
  setProjectTitle();
  $all(".nav").forEach((node) => node.classList.toggle("active", node.dataset.view === view));
  $all(".view").forEach((node) => node.classList.remove("active"));
  $(`#${view}View`).classList.add("active");
  if (state.data) render();
}

function bindStaticEvents() {
  $all(".nav").forEach((btn) => btn.addEventListener("click", () => setView(btn.dataset.view)));
  $("#searchInput").addEventListener("input", (event) => {
    state.filters.search = event.target.value;
    render();
  });
  $("#stageFilter").addEventListener("change", (event) => {
    state.filters.stage = event.target.value;
    render();
  });
  $("#statusFilter").addEventListener("change", (event) => {
    state.filters.status = event.target.value;
    render();
  });
  $("#groupBySelect").addEventListener("change", (event) => {
    state.groupBy = event.target.value;
    state.preset = "all";
    state.collapsed.clear();
    render();
  });
  $("#refreshBtn").addEventListener("click", async () => {
    if (state.hasUnsavedChanges && !confirm("当前详情抽屉有未保存修改。确定要从 Excel 重新加载并放弃这些修改吗？")) return;
    await loadData();
    toast("已从 Excel 重新加载最新数据");
  });
  $("#projectTitle").addEventListener("blur", saveProjectTitle);
  $("#projectTitle").addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      $("#projectTitle").blur();
    }
    if (event.key === "Escape") {
      event.preventDefault();
      setProjectTitle();
      $("#projectTitle").blur();
    }
  });
  $("#drawerClose").addEventListener("click", closeDrawer);
}

window.closeDrawer = closeDrawer;
iconize();
bindStaticEvents();
loadData().catch((error) => toast(error.message));

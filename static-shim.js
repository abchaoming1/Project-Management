(() => {
  const nativeFetch = window.fetch.bind(window);
  const STORAGE_PREFIX = "pmo-project-management-v1";
  const TASK_ID = "Task ID";
  const TASK_NAME = "\u4efb\u52a1\u8282\u70b9";
  const STATUS = "\u5f53\u524d\u72b6\u6001";
  const BLOCKER_STATUS = "Blocker\u72b6\u6001";
  const DECISION_REQUIRED = "\u662f\u5426\u9700\u8981\u51b3\u7b56";
  const BLOCKER = "\u5f53\u524d\u5361\u70b9 / Blocker";
  const ESCALATION = "\u662f\u5426\u9700\u8981\u5347\u7ea7";
  const IMPACT = "\u9879\u76ee\u5f71\u54cd\u7b49\u7ea7\uff08P0-P3\uff09";
  const RISK_ID = "Risk / Blocker ID";
  const DECISION_ID = "\u51b3\u7b56ID";

  const clone = (value) => JSON.parse(JSON.stringify(value ?? null));
  const now = () => new Date().toISOString().slice(0, 19).replace("T", " ");
  const ok = (payload, status = 200) => Promise.resolve(new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  }));
  const key = (type, id = "") => `${STORAGE_PREFIX}:${type}:${id || "default"}`;
  const readStore = (type, id = "") => {
    try { const raw = localStorage.getItem(key(type, id)); return raw ? JSON.parse(raw) : null; } catch { return null; }
  };
  const writeStore = (type, id, value) => localStorage.setItem(key(type, id), JSON.stringify(value));
  const staticJson = async (path) => {
    const response = await nativeFetch(new URL(path, document.baseURI), { cache: "no-store" });
    if (!response.ok) throw new Error(`${path} ${response.status}`);
    return response.json();
  };
  const getBody = async (init) => {
    if (!init || !init.body) return {};
    if (typeof init.body === "string") { try { return JSON.parse(init.body); } catch { return {}; } }
    return init.body || {};
  };
  const computeOverview = (tasks = []) => {
    const active = tasks.filter((t) => t[STATUS] !== "Cancelled");
    const completed = active.filter((t) => t[STATUS] === "Completed");
    const blocked = active.filter((t) => t[STATUS] === "Blocked" || t[BLOCKER_STATUS] === "Open" || t[BLOCKER_STATUS] === "Escalated");
    const waiting = active.filter((t) => t[STATUS] === "Waiting" || t[STATUS] === "Waiting for External");
    const decisions = active.filter((t) => t[DECISION_REQUIRED] === "Yes");
    return {
      health: blocked.length ? "\u7ea2\u706f" : waiting.length || decisions.length ? "\u9ec4\u706f" : "\u7eff\u706f",
      total: tasks.length,
      completed: completed.length,
      cancelled: tasks.length - active.length,
      progressPercent: active.length ? Math.round(completed.length / active.length * 100) : 0,
      blocked: blocked.length,
      waiting: waiting.length,
      decisions: decisions.length,
      escalations: active.filter((t) => t[ESCALATION] === "Yes").length,
      p0: active.filter((t) => t[IMPACT] === "P0").length,
      maxBlocker: blocked[0]?.[BLOCKER] || "",
    };
  };
  const markSync = (data) => {
    const stamped = clone(data) || {};
    stamped.sync = {
      ...(stamped.sync || {}),
      onlineMode: true,
      locked: false,
      lastReadAt: now(),
      lastSaveAt: readStore("lastSaveAt", stamped.projectId || "") || stamped.sync?.lastSaveAt || "",
      workbookModifiedAt: stamped.onlineGeneratedAt || stamped.sync?.workbookModifiedAt || "",
      workbookPath: "GitHub Pages online snapshot: edits are saved to this browser localStorage and do not write back to desktop Excel.",
    };
    stamped.today = new Date().toISOString().slice(0, 10);
    stamped.overview = computeOverview(stamped.tasks || []);
    return stamped;
  };
  const loadProgram = async () => {
    const saved = readStore("program");
    if (saved) return saved;
    const program = await staticJson("static/program.json");
    writeStore("program", "", program);
    return program;
  };
  const saveProgram = (program) => writeStore("program", "", program);
  const defaultProjectId = async () => (await loadProgram()).projects?.map((p) => p.id).filter(Boolean)[0] || "";
  const loadData = async (projectId = "") => {
    const pid = projectId || await defaultProjectId();
    const saved = readStore("data", pid);
    if (saved) return markSync(saved);
    let data;
    try { data = pid ? await staticJson(`static/data/${encodeURIComponent(pid)}.json`) : await staticJson("static/data-default.json"); }
    catch { data = await staticJson("static/data-default.json"); }
    data.projectId = data.projectId || pid;
    writeStore("data", data.projectId || pid, data);
    return markSync(data);
  };
  const saveData = async (projectId, data) => {
    const pid = projectId || data?.projectId || await defaultProjectId();
    data.projectId = pid;
    data.overview = computeOverview(data.tasks || []);
    writeStore("lastSaveAt", pid, now());
    writeStore("data", pid, data);
    return markSync(data).sync;
  };
  const nextRow = (items) => Math.max(1, ...items.map((item) => Number(item._row) || 0)) + 1;
  const nextId = (prefix, items, field, pad = 3) => {
    const nums = items.map((item) => String(item[field] || "").match(/(\d+)$/)?.[1]).filter(Boolean).map(Number);
    return `${prefix}${String((Math.max(0, ...nums) || 0) + 1).padStart(pad, "0")}`;
  };
  const findIndexBy = (items, row, field, id) => items.findIndex((item) => (row && String(item._row) === String(row)) || (id && String(item[field]) === String(id)));

  async function handlePost(path, init) {
    const body = await getBody(init);
    const data = await loadData(body.projectId || "");
    if (path === "/api/config") {
      data.projectName = body.projectName || data.projectName;
      const program = await loadProgram();
      const project = program.projects?.find((p) => p.id === data.projectId);
      if (project) project.name = data.projectName;
      saveProgram(program);
      await saveData(data.projectId, data);
      return ok({ ok: true, projectName: data.projectName });
    }
    if (path === "/api/project-level") {
      const program = await loadProgram();
      const project = program.projects?.find((p) => p.id === body.projectId);
      if (project) project.level = body.level || project.level;
      saveProgram(program);
      return ok({ ok: true, project, level: project?.level || body.level });
    }
    if (path === "/api/mini-project") {
      const program = await loadProgram();
      program.miniProjects = program.miniProjects || [];
      const id = body["Mini Project ID"] || `MINI-${String(program.miniProjects.length + 1).padStart(3, "0")}`;
      body["Mini Project ID"] = id;
      body["Last Updated"] = new Date().toISOString().slice(0, 10);
      const idx = program.miniProjects.findIndex((item) => item["Mini Project ID"] === id);
      if (idx >= 0) program.miniProjects[idx] = { ...program.miniProjects[idx], ...body };
      else program.miniProjects.push(body);
      saveProgram(program);
      return ok({ ok: true, item: body });
    }
    if (path === "/api/project-import" || path === "/api/project-reimport") {
      return ok({ ok: false, error: "GitHub Pages cannot read local desktop Excel directly. Import/reimport in the local app, then republish a fresh online snapshot." }, 400);
    }
    if (path === "/api/task") {
      const idx = findIndexBy(data.tasks || [], body.row, TASK_ID, body.taskId);
      if (idx < 0) return ok({ ok: false, error: "Task not found" }, 404);
      data.tasks[idx] = { ...data.tasks[idx], ...(body.fields || {}) };
      const sync = await saveData(data.projectId, data);
      return ok({ ok: true, changed: Object.keys(body.fields || {}).length, sync });
    }
    if (path === "/api/task-add") {
      data.tasks = data.tasks || [];
      const item = { ...(body.fields || {}) };
      item._row = nextRow(data.tasks);
      item[TASK_ID] = item[TASK_ID] || nextId("TASK-", data.tasks, TASK_ID, 4);
      data.tasks.push(item);
      const sync = await saveData(data.projectId, data);
      return ok({ ok: true, task: item, sync });
    }
    if (path === "/api/task-delete") {
      data.tasks = (data.tasks || []).filter((item) => !((body.row && String(item._row) === String(body.row)) || (body.taskId && item[TASK_ID] === body.taskId)));
      const sync = await saveData(data.projectId, data);
      return ok({ ok: true, sync });
    }
    if (path === "/api/task-reorder") {
      const items = data.tasks || [];
      const source = findIndexBy(items, body.sourceRow, TASK_ID, body.sourceTaskId);
      const target = findIndexBy(items, body.targetRow, TASK_ID, body.targetTaskId);
      if (source < 0 || target < 0) return ok({ ok: false, error: "Node not found" }, 404);
      const [item] = items.splice(source, 1);
      let targetIndex = findIndexBy(items, body.targetRow, TASK_ID, body.targetTaskId);
      if (body.position === "after") targetIndex += 1;
      items.splice(Math.max(0, targetIndex), 0, item);
      const sync = await saveData(data.projectId, data);
      return ok({ ok: true, sync });
    }
    if (path === "/api/risk") {
      data.risks = data.risks || [];
      const fields = body.fields || {};
      const idx = findIndexBy(data.risks, body.row, RISK_ID, body.riskId || fields[RISK_ID]);
      if (idx >= 0) data.risks[idx] = { ...data.risks[idx], ...fields };
      else data.risks.push({ _row: nextRow(data.risks), [RISK_ID]: fields[RISK_ID] || nextId("RB-", data.risks, RISK_ID, 3), ...fields });
      const sync = await saveData(data.projectId, data);
      return ok({ ok: true, sync });
    }
    if (path === "/api/risk-delete") {
      data.risks = (data.risks || []).filter((item) => !((body.row && String(item._row) === String(body.row)) || (body.riskId && item[RISK_ID] === body.riskId)));
      const sync = await saveData(data.projectId, data);
      return ok({ ok: true, sync });
    }
    if (path === "/api/risk-batch-delete") {
      const ids = new Set((body.items || []).map((item) => String(item.riskId || item.row)));
      const before = (data.risks || []).length;
      data.risks = (data.risks || []).filter((item) => !ids.has(String(item[RISK_ID])) && !ids.has(String(item._row)));
      const sync = await saveData(data.projectId, data);
      return ok({ ok: true, deletedCount: before - data.risks.length, sync });
    }
    if (path === "/api/decision") {
      data.decisions = data.decisions || [];
      const fields = body.fields || {};
      const idx = findIndexBy(data.decisions, body.row, DECISION_ID, body.decisionId || fields[DECISION_ID]);
      if (idx >= 0) data.decisions[idx] = { ...data.decisions[idx], ...fields };
      else data.decisions.push({ _row: nextRow(data.decisions), [DECISION_ID]: fields[DECISION_ID] || nextId("D", data.decisions, DECISION_ID, 2), ...fields });
      const sync = await saveData(data.projectId, data);
      return ok({ ok: true, sync });
    }
    if (path === "/api/decision-delete") {
      data.decisions = (data.decisions || []).filter((item) => !((body.row && String(item._row) === String(body.row)) || (body.decisionId && item[DECISION_ID] === body.decisionId)));
      const sync = await saveData(data.projectId, data);
      return ok({ ok: true, sync });
    }
    if (path === "/api/asset") {
      data.assets = data.assets || [];
      const fields = body.fields || {};
      const idx = (data.assets || []).findIndex((item) => body.row && String(item._row) === String(body.row));
      if (idx >= 0) data.assets[idx] = { ...data.assets[idx], ...fields };
      else data.assets.push({ _row: nextRow(data.assets), ...fields });
      const sync = await saveData(data.projectId, data);
      return ok({ ok: true, sync });
    }
    if (path === "/api/asset-delete") {
      data.assets = (data.assets || []).filter((item) => !(body.row && String(item._row) === String(body.row)));
      const sync = await saveData(data.projectId, data);
      return ok({ ok: true, sync });
    }
    return ok({ ok: false, error: `Unsupported static endpoint: ${path}` }, 404);
  }

  window.fetch = async (input, init = {}) => {
    const url = new URL(typeof input === "string" ? input : input.url, location.origin);
    const path = url.pathname.replace(/^\/Project-Management/, "");
    if (!path.startsWith("/api/")) return nativeFetch(input, init);
    try {
      if ((init.method || "GET").toUpperCase() === "POST") return handlePost(path, init);
      if (path === "/api/projects") return ok(await loadProgram());
      if (path === "/api/mini-projects") {
        const program = await loadProgram();
        return ok({ ok: true, items: program.miniProjects || [], counts: program.miniCounts || {}, path: "GitHub Pages online localStorage", locked: false });
      }
      if (path === "/api/data") return ok(await loadData(url.searchParams.get("projectId") || ""));
      if (path === "/api/sync") {
        const data = await loadData(url.searchParams.get("projectId") || "");
        return ok({ ok: true, sync: data.sync });
      }
      if (path === "/api/change-log") return ok(readStore("changeLog") || await staticJson("static/change-log.json"));
      if (path === "/api/config") {
        const data = await loadData(url.searchParams.get("projectId") || "");
        return ok({ projectName: data.projectName, workbookPath: data.sync?.workbookPath || "GitHub Pages online" });
      }
      return ok({ ok: false, error: `Unsupported static endpoint: ${path}` }, 404);
    } catch (error) {
      console.error("Static PMO API error", error);
      return ok({ ok: false, error: error.message || String(error) }, 500);
    }
  };
})();

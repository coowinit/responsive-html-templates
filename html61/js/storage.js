// Per-record storage. Each open editor retains its own base revision.
const changes = new Map(),
  favorites = new Set(),
  backgrounds = new Map(),
  versions = new Map();
const prefix = "html61.2.2.1.",
  draftKey = (id) => prefix + "draft." + id,
  heartKey = (id) => prefix + "heart." + id;
let openedVersion, pendingConflict;
const volatileRecords = new Map();
function readRecord(key) {
  if (volatileRecords.has(key)) return volatileRecords.get(key);
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function writeRecord(key, raw) {
  try {
    if (raw === null) localStorage.removeItem(key);
    else localStorage.setItem(key, raw);
    volatileRecords.delete(key);
    return true;
  } catch {
    volatileRecords.set(key, raw);
    return false;
  }
}
function loadRecord(d) {
  const id = d.id,
    raw = readRecord(draftKey(id));
  versions.set(id, raw);
  changes.delete(id);
  backgrounds.delete(id);
  if (readRecord(heartKey(id)) === "1") favorites.add(id);
  else favorites.delete(id);
  if (!raw) return;
  try {
    const { data, background } = JSON.parse(raw),
      base = defaults(d),
      o = { ...base };
    for (const [k, v] of Object.entries(data)) {
      if (!Object.hasOwn(base, k) || typeof v !== typeof base[k]) continue;
      if (typeof v === "number" && (!Number.isFinite(v) || Math.abs(v) > 2000))
        continue;
      if (
        ["bg", "fg", "hb", "hf", "edge", "a"].includes(k) &&
        !/^#[0-9a-f]{6}$/i.test(v)
      )
        continue;
      if (k === "mode" && !["auto", "default", "custom"].includes(v)) continue;
      if (k === "icon" && v && !Object.hasOwn(paths, v)) continue;
      o[k] = v;
    }
    if (!validate(o, d)) {
      changes.set(id, o);
      if (/^#[0-9a-f]{6}$/i.test(background)) backgrounds.set(id, background);
    }
  } catch (error) {
    console.warn("无法读取草稿", id, error);
  }
}
function toggleHeart(d) {
  const active = readRecord(heartKey(d.id)) !== "1";
  if (!writeRecord(heartKey(d.id), active ? "1" : null))
    notify("存储受限，收藏仅本次有效");
  if (active) favorites.add(d.id);
  else favorites.delete(d.id);
}
function serialized(task) {
  return navigator.locks?.request
    ? navigator.locks.request(prefix + "save", task)
    : Promise.resolve(task());
}
async function commit(expected) {
  const d = current,
    background = paper,
    entry = { ...draft },
    id = d.id;
  const original = JSON.stringify(entry) === JSON.stringify(defaults(d));
  if (d.flat && entry.adapt === "yes" && $("freeze").checked) {
    Object.assign(entry, resolveColors(d, entry, background), { adapt: "no" });
  }
  const remove =
    (original && (!d.flat || background === "#ffffff")) ||
    (resetRequested && original);
  const raw = remove ? null : JSON.stringify({ data: entry, background });
  $("save").disabled = true;
  await serialized(() => {
    const latest = readRecord(draftKey(id));
    if (latest !== expected) {
      pendingConflict = latest;
      $("conflict").showModal();
      $("save").disabled = false;
      return;
    }
    const ok = writeRecord(draftKey(id), raw);
    loadRecord(d);
    edit.close();
    render();
    notify(
      !ok
        ? "存储受限，仅本次有效"
        : remove
          ? "已恢复原始设计"
          : "已保存到本地画廊",
    );
  });
}
$("keepMine").onclick = () => {
  $("conflict").close();
  commit(pendingConflict);
};
$("useLatest").onclick = () => {
  $("conflict").close();
  edit.close();
  loadRecord(current);
  render();
  openEditor(current, changes.get(current.id) || defaults(current));
};
$("wipe").onclick = () => $("confirm").showModal();
$("doWipe").onclick = () =>
  serialized(() => {
    let ok = true;
    for (const d of designs) {
      if (!d?.id) continue;
      if (!writeRecord(draftKey(d.id), null)) ok = false;
      loadRecord(d);
    }
    $("confirm").close();
    render();
    notify(ok ? "草稿已清空" : "仅清空本次画廊");
  });
for (const d of designs) if (d?.id) loadRecord(d);
window.addEventListener("storage", (event) => {
  if (event.key && !event.key.startsWith(prefix)) return;
  for (const d of designs)
    if (
      d?.id &&
      (!event.key ||
        event.key === draftKey(d.id) ||
        event.key === heartKey(d.id))
    )
      loadRecord(d);
  render();
  if (edit.open && openedVersion !== versions.get(current.id))
    notify("另一标签页已更新本款，保存前将核对版本");
});

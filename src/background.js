const FOLDER_TITLE = "GitHub repos";
const DEFAULT_INTERVAL = 60;
const DEFAULT_PARENT = "toolbar_____";

async function fetchRepos(token) {
  const repos = [];
  for (let page = 1; ; page++) {
    const res = await fetch(
      `https://api.github.com/user/repos?affiliation=owner&per_page=100&page=${page}`,
      { headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" }, cache: "no-store" });
    if (!res.ok) throw new Error(res.status === 401
      ? "GitHub rejected the token. It may be mistyped or expired."
      : `GitHub answered ${res.status}`);
    const batch = await res.json();
    repos.push(...batch);
    if (batch.length < 100) return repos;
  }
}

// One pattern per line, matched against the whole repo name; * is a wildcard.
function makeExcluder(text = "") {
  const patterns = text.split("\n").map(line => line.trim()).filter(Boolean).map(line =>
    new RegExp("^" + line.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$", "i"));
  return name => patterns.some(p => p.test(name));
}

function group(repos) {
  const groups = { Public: [], Private: [], Forks: [] };
  for (const r of repos) {
    const key = r.fork ? "Forks" : r.private ? "Private" : "Public";
    groups[key].push({ title: r.name, url: r.html_url });
  }
  for (const list of Object.values(groups))
    list.sort((a, b) => a.title.localeCompare(b.title, "en", { sensitivity: "base" }));
  return groups;
}

// Only ever touches the folder this extension created itself (remembered by id).
async function getFolder(folderId, parentId = DEFAULT_PARENT) {
  if (folderId) {
    try {
      const [node] = await browser.bookmarks.get(folderId);
      if (node) return { id: node.id, isNew: false };
    } catch (e) { /* folder was deleted: create a new one */ }
  }
  let node;
  try {
    node = await browser.bookmarks.create({ parentId, title: FOLDER_TITLE });
  } catch (e) { // chosen location no longer exists
    node = await browser.bookmarks.create({ parentId: DEFAULT_PARENT, title: FOLDER_TITLE });
  }
  await browser.storage.local.set({ folderId: node.id });
  return { id: node.id, isNew: true };
}

async function doSync() {
  const { token, folderId, signature, parentId, exclude } =
    await browser.storage.local.get(["token", "folderId", "signature", "parentId", "exclude"]);
  if (!token) throw new Error("No token saved yet.");
  // fetch first, so errors leave bookmarks intact
  const excluded = makeExcluder(exclude);
  const repos = (await fetchRepos(token)).filter(r => !excluded(r.name));
  const groups = group(repos);
  const next = JSON.stringify(groups);
  const folder = await getFolder(folderId, parentId);
  if (!folder.isNew && next === signature) return `Up to date (${repos.length} repos).`;

  await browser.storage.local.remove("signature");
  for (const child of await browser.bookmarks.getChildren(folder.id))
    await browser.bookmarks.removeTree(child.id);
  for (const [title, list] of Object.entries(groups)) {
    const sub = await browser.bookmarks.create({ parentId: folder.id, title });
    for (const item of list)
      await browser.bookmarks.create({ parentId: sub.id, ...item });
  }
  await browser.storage.local.set({ signature: next });
  return `Synced ${repos.length} repos.`;
}

let queue = Promise.resolve();   // syncs run one after another, never in parallel
function sync() {
  queue = queue.then(doSync)
    .then(message => { browser.browserAction.setBadgeText({ text: "" }); return { ok: true, message }; })
    .catch(err => { browser.browserAction.setBadgeText({ text: "!" }); return { ok: false, message: `Sync failed: ${err.message}` }; });
  return queue;
}

async function schedule() {
  const { interval = DEFAULT_INTERVAL } = await browser.storage.local.get("interval");
  const alarm = await browser.alarms.get("sync");
  if (alarm?.periodInMinutes !== interval) await browser.alarms.create("sync", { periodInMinutes: interval });
}

schedule();
browser.storage.onChanged.addListener(changes => { if (changes.interval) schedule(); });
browser.alarms.onAlarm.addListener(() => { sync(); });
browser.runtime.onStartup.addListener(() => { sync(); });
browser.runtime.onInstalled.addListener(async ({ reason } = {}) => {
  const { token } = await browser.storage.local.get("token");
  if (reason === "install" && !token) browser.runtime.openOptionsPage();
  else sync();
});
browser.runtime.onMessage.addListener(msg => msg === "sync" ? sync() : undefined);
browser.browserAction.onClicked.addListener(() => browser.runtime.openOptionsPage());

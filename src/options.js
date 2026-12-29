const $ = id => document.getElementById(id);

function addFolders(node, ownId, depth) {
  // skip the synced folder itself (and its subfolders): it can't be moved into itself
  if (node.type !== "folder" || node.id === ownId) return;
  $("parent").add(new Option("\u00a0\u00a0".repeat(depth) + (node.title || "(unnamed)"), node.id));
  for (const child of node.children || []) addFolders(child, ownId, depth + 1);
}

async function currentFolder() {
  const { folderId } = await browser.storage.local.get("folderId");
  if (!folderId) return null;
  try { return (await browser.bookmarks.get(folderId))[0]; } catch (e) { return null; }
}

async function load() {
  const { token = "", interval = 60, exclude = "", parentId = "toolbar_____" } =
    await browser.storage.local.get(["token", "interval", "exclude", "parentId"]);
  const folder = await currentFolder();
  const [root] = await browser.bookmarks.getTree();
  for (const child of root.children) addFolders(child, folder?.id, 0);
  $("token").value = token;
  $("interval").value = interval;
  $("exclude").value = exclude;
  $("parent").value = folder ? folder.parentId : parentId;   // reflects manual drags
}

$("reveal").addEventListener("click", () => {
  const hidden = $("token").type === "password";
  $("token").type = hidden ? "text" : "password";
  $("reveal").textContent = hidden ? "Hide" : "Show";
});

function showStatus(message, state = "") {
  $("status").textContent = message;
  $("status").className = state;
}

$("form").addEventListener("submit", async event => {
  event.preventDefault();
  const parentId = $("parent").value;
  const folder = await currentFolder();
  if (folder && parentId && folder.parentId !== parentId)
    await browser.bookmarks.move(folder.id, { parentId });
  const interval = Math.max(15, Math.round(Number($("interval").value)) || 60);
  $("interval").value = interval;
  await browser.storage.local.set({
    token: $("token").value.trim(), exclude: $("exclude").value, interval,
    ...(parentId && { parentId })
  });
  const button = event.submitter;
  button.disabled = true;
  showStatus("Syncing…");
  const result = await browser.runtime.sendMessage("sync");
  showStatus(result.message, result.ok ? "ok" : "error");
  button.disabled = false;
});

load();

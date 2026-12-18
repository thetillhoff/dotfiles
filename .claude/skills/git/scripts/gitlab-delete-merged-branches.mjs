#!/usr/bin/env node
// Delete branches that are merged into the default branch through a merged MR, in every active project the glab login can see.
// GitLab only (glab CLI, GitLab REST API). Dry run by default.
// Usage: node gitlab-delete-merged-branches.mjs [--apply]. Uses the glab login. GITLAB_HOST selects the host, otherwise glab uses its default host.
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);
const host = process.env.GITLAB_HOST;
const apply = process.argv.includes("--apply");

// Skip a branch that is the default, protected, or not merged.
export const deletable = (b) => b.merged && !b.protected && !b.default;
const day = (iso) => (iso ? iso.slice(0, 10) : "-");

async function api(endpoint, ...args) {
  const { stdout } = await run("glab", ["api", ...(host ? ["--hostname", host] : []), ...args, endpoint], { maxBuffer: 1 << 28 });
  return stdout ? JSON.parse(stdout) : null;
}

// glab prints the HTTP status in its error text.
const status = (e) => Number(/\b(\d{3})\b/.exec(e.stderr ?? "")?.[1]);

// The API has no branch creation date. "MR created" and "MR merged" come from the newest merged MR of the branch.
async function mergeInfo(projectId, branch) {
  const mrs = await api(
    `projects/${projectId}/merge_requests?state=merged&order_by=updated_at&per_page=1&source_branch=${encodeURIComponent(branch)}`,
  );
  return mrs?.[0] ?? {};
}

const rows = [];
const projects = await api("projects?archived=false&simple=true&per_page=100", "--paginate");

for (const p of projects) {
  let branches;
  try {
    branches = await api(`projects/${p.id}/repository/branches?per_page=100`, "--paginate");
  } catch (e) {
    // A fault of one project (no repository, no access) skips that project. Any other error stops the run.
    if ([403, 404].includes(status(e))) {
      console.log(`SKIP ${p.path_with_namespace}: ${status(e)}`);
      continue;
    }
    throw e;
  }
  for (const b of branches.filter(deletable)) {
    const mr = await mergeInfo(p.id, b.name);
    if (!mr.merged_at) continue; // only branches with a merged MR
    rows.push({
      project: p.path_with_namespace,
      id: p.id,
      branch: b.name,
      "last commit": day(b.commit?.committed_date),
      "MR created": day(mr.created_at),
      "MR merged": day(mr.merged_at),
    });
  }
}

const shown = rows.map(({ id, ...cols }) => cols);
if (shown.length) console.table(shown);

let deleted = 0;
if (apply) {
  for (const r of rows) {
    try {
      await api(`projects/${r.id}/repository/branches/${encodeURIComponent(r.branch)}`, "--method", "DELETE");
      deleted++;
      console.log(`DELETED ${r.project} ${r.branch}`);
    } catch (e) {
      if (![403, 404].includes(status(e))) throw e;
      console.log(`SKIP ${r.project} ${r.branch}: ${status(e)}`);
    }
  }
}
console.log(`${apply ? "Deleted" : "Would delete"} ${apply ? deleted : rows.length} of ${rows.length} branches with a merged MR.`);

assert(deletable({ merged: true, protected: false, default: false }));
assert(!deletable({ merged: true, protected: true, default: false }));
assert(!deletable({ merged: true, protected: false, default: true }));
assert(!deletable({ merged: false, protected: false, default: false }));

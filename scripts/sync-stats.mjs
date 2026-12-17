#!/usr/bin/env node
/**
 * 从 GitHub API 同步个人与上游仓库统计到 src/data/stats.json
 * 用法：GH_TOKEN=xxx node scripts/sync-stats.mjs > src/data/stats.json
 */

const OWNER = 'Y1X1n';
const OWN_REPOS = ['dsh-prompt-optimizer', 'we-for-vscode', 'OfferCoach'];
const UPSTREAM_REPOS = ['vllm-project/semantic-router', 'elysia395/dsh-wallpaper-engine'];

const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': '0803-xin-stats-sync',
  ...(process.env.GH_TOKEN ? { Authorization: `Bearer ${process.env.GH_TOKEN}` } : {}),
};

async function gh(path) {
  const res = await fetch(`https://api.github.com${path}`, { headers });
  if (!res.ok) throw new Error(`GitHub API ${path} failed: ${res.status}`);
  return res.json();
}

function searchCount(q) {
  return gh(`/search/issues?per_page=1&q=${encodeURIComponent(q)}`).then((d) => d.total_count);
}

function formatStars(n) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n);
}

async function main() {
  const projects = {};
  for (const name of OWN_REPOS) {
    const repo = await gh(`/repos/${OWNER}/${name}`);
    let version = 'Full-stack';
    let releases = 0;
    try {
      const list = await gh(`/repos/${OWNER}/${name}/releases?per_page=100`);
      if (Array.isArray(list) && list.length > 0) {
        version = list[0].tag_name;
        releases = list.length;
      }
    } catch {
      // 无 Release 的仓库保持默认标识
    }
    projects[name] = { stars: repo.stargazers_count, version, releases };
  }

  const upstream = {};
  let mergedPrs = 0;
  for (const full of UPSTREAM_REPOS) {
    const [repo, merged, open] = await Promise.all([
      gh(`/repos/${full}`),
      searchCount(`is:pr author:${OWNER} repo:${full} is:merged`),
      searchCount(`is:pr author:${OWNER} repo:${full} is:open`),
    ]);
    upstream[full] = { stars: formatStars(repo.stargazers_count), merged, open };
    mergedPrs += merged;
  }

  const payload = {
    syncedAt: new Date().toISOString().slice(0, 10),
    mergedPrs,
    projects,
    upstream,
  };

  process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

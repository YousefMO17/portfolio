// Content rules behind `npm run portfolio:validate`. Pure, so tests can feed it deliberately broken content.
const EVIDENCE_STATUSES = ['prototype', 'tested', 'completed'];

export function validateContent(x) {
  const errors = [], warnings = [];
  const err = (m) => errors.push(m), warn = (m) => warnings.push(m);
  const dup = (list, what) => list.filter((v, i) => v && list.indexOf(v) !== i).forEach((v) => err(`${what}: "${v}" is used twice`));
  const file = (p, who) => { if (p && !x.exists(p)) err(`${who}: missing file public${p}`); };
  const diagram = (d, who) => {
    if (!d) return;
    if (!x.diagramModes.includes(d.mode)) err(`${who}: unknown diagram mode "${d.mode}"`);
    const ids = d.nodes.map((n) => n.id); dup(ids, `${who} diagram node`);
    d.edges.forEach(([a, b]) => [a, b].forEach((n) => { if (!ids.includes(n)) err(`${who}: diagram edge points to unknown node "${n}"`); }));
  };

  dup(x.projects.map((p) => p.slug), 'project slug'); dup(x.projects.map((p) => p.id), 'project id');
  for (const p of x.projects) {
    const who = `project ${p.id}`;
    if (!x.statuses.includes(p.status)) err(`${who}: unknown status "${p.status}"`);
    if (p.published === false) { if (x.architectures.some((a) => a.project === p.id)) err(`${who}: hidden, but an architecture still shows it`); continue; }
    for (const k of ['slug', 'title', 'subtitle', 'summary', 'tier']) if (!p[k]) err(`${who}: "${k}" is missing`);
    p.tags.forEach((t) => { if (!x.categories.includes(t)) err(`${who}: unknown category "${t}"`); });
    diagram(p.diagram, who);
    if (p.status === 'planned') {
      if (p.evidence !== 'concept') err(`${who}: planned projects need evidence: 'concept'`);
      for (const k of ['results', 'screens', 'video', 'result', 'cover', 'challenges']) if (p[k]) err(`${who}: a planned project cannot have "${k}"`);
      if (p.links?.length) err(`${who}: a planned project cannot have repository or demo links`);
      if (p.diagram && p.diagram.mode !== 'proposed') err(`${who}: a planned project needs a "proposed" diagram`);
    } else if (p.evidence === 'concept') err(`${who}: evidence 'concept' is only for planned projects`);
    if (p.results && !p.resultsNote && !p.links?.length) err(`${who}: results need a source (resultsNote or a link)`);
    (p.links || []).forEach((l) => { if (!/^https:\/\//.test(l.href)) err(`${who}: link "${l.label}" is not https`); });
    (p.screens || []).forEach((s) => { file(`${s.src}-1280.webp`, who); if (!s.alt) err(`${who}: screenshot without alt text`); });
    if (p.video) { file(p.video.src, who); file(`${p.video.poster}-1280.webp`, who); }
  }

  const sids = x.series.map((s) => s.id); dup(sids, 'series id');
  dup(x.videos.map((v) => v.id), 'video id'); dup(x.videos.map((v) => v.youtubeId), 'YouTube id');
  for (const v of x.videos) {
    const who = `video ${v.id}`;
    if (!['published', 'ready', 'draft'].includes(v.status)) err(`${who}: unknown status "${v.status}"`);
    if (!sids.includes(v.series)) err(`${who}: unknown series "${v.series}"`);
    if (!x.videoTopics[v.topic]) err(`${who}: unknown topic "${v.topic}"`);
    if (!['short', 'long'].includes(v.kind)) err(`${who}: kind must be short or long`);
    if (v.status === 'published') {
      if (!v.youtube && !v.instagram) err(`${who}: published videos need a public URL`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(v.date || '')) err(`${who}: published videos need a date (YYYY-MM-DD)`);
      if (!v.title || !v.titleAr) err(`${who}: Arabic and English titles are both required`);
      const f = x.feed.find((e) => e.id === v.youtubeId);
      if (v.youtubeId && !f) warn(`${who}: not in the saved YouTube feed. Run portfolio:sync`);
      if (f && f.published !== v.date) warn(`${who}: date ${v.date} differs from YouTube (${f.published})`);
      if (!v.poster && !f?.thumb) err(`${who}: no poster and no synced thumbnail. Run portfolio:sync`);
      if (f?.thumb) file(f.thumb, who);
    } else if (v.youtube) err(`${who}: has a YouTube URL but its status is "${v.status}"`);
    if (v.status === 'draft') warn(`${who}: draft entries are visible to anyone who opens the public repository`);
    file(v.poster, who); file(v.preview, who);
  }

  const slugs = new Set(x.projects.filter((p) => p.published !== false).map((p) => `/projects/${p.slug}/`));
  for (const i of [...x.roadmap.tracks.flatMap((t) => t.items), ...x.roadmap.done]) {
    const name = i.title || i.label;
    if (i.status && !x.statuses.includes(i.status)) err(`roadmap ${name}: unknown status "${i.status}"`);
    if (i.window && !(i.window[0] >= 1 && i.window[1] <= x.roadmap.months.length && i.window[0] <= i.window[1])) err(`roadmap ${name}: window is outside the period`);
    if (EVIDENCE_STATUSES.includes(i.status) && !i.href) err(`roadmap ${name}: status "${i.status}" needs a link to evidence`);
    const p = i.href && x.projects.find((q) => `/projects/${q.slug}/` === i.href);
    if (i.href?.startsWith('/projects/') && !slugs.has(i.href)) err(`roadmap ${name}: ${i.href} does not exist`);
    if (p && i.status && p.status !== i.status) err(`roadmap ${name}: status "${i.status}" but the project says "${p.status}"`);
  }

  for (const g of x.skillGroups) for (const s of g.skills) {
    const l = x.levels[s.level];
    if (!l) { err(`skill ${s.name}: unknown level "${s.level}"`); continue; }
    if (!x.stages[l.stage]) err(`skill level ${s.level}: unknown stage "${l.stage}"`);
    if (l.stage === 'handson' && !s.via) err(`skill ${s.name}: hands-on skills need evidence in "via"`);
    if (s.href?.startsWith('/projects/') && s.href !== '/projects/' && !slugs.has(s.href)) err(`skill ${s.name}: ${s.href} does not exist`);
  }

  x.github.selected.forEach((g) => {
    if (!x.repos[g.repo]) warn(`github ${g.repo}: no saved data, so it is not shown`);
    if (g.project && !slugs.has(`/projects/${g.project}/`)) err(`github ${g.repo}: unknown project "${g.project}"`);
  });
  diagram(x.inframind.diagram, 'InfraMind');
  x.architectures.forEach((a) => { if (a.diagram) diagram(a.diagram, `architecture ${a.id}`); if (a.project && !x.projects.some((p) => p.id === a.project)) err(`architecture ${a.id}: unknown project "${a.project}"`); });
  return { errors, warnings };
}

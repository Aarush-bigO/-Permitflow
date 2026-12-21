import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { evaluateFireSeparation } from '../src/engine/fireSeparation';
import { evaluateGradingDrainage } from '../src/engine/gradingDrainage';
import { evaluatePlumbingHydraulics } from '../src/engine/plumbingHydraulic';
import { appendAuditEvent } from '../src/engine/security';
import {
  InMemoryPermitStore,
  PermitDomainError,
  PermitService,
} from '../src/engine/service';
import type {
  CorrectionStatus,
  FireSeparationSpec,
  GradingSpec,
  PlumbingSpec,
  StructuralStampsSpec,
  ZoningPreemptionInput,
} from '../src/engine/types';

const PORT = Number(process.env.PORT ?? 4173);
const DIST_DIR = path.resolve(process.cwd(), 'static/ui/dist');

const store = new InMemoryPermitStore();
const service = new PermitService(store);
const sseClients = new Set<http.ServerResponse>();

function broadcastSse(event: Record<string, unknown>) {
  const data = `data: ${JSON.stringify(event)}\n\n`;
  for (const res of sseClients) {
    res.write(data);
  }
}

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
};

async function readJsonBody(req: http.IncomingMessage): Promise<Record<string, any>> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? (JSON.parse(raw) as Record<string, any>) : {};
}

async function handleResolver(
  fnKey: string,
  payload: Record<string, any>,
): Promise<unknown> {
  const projectId = String(payload?.projectId ?? 'placentia-j25-434');

  switch (fnKey) {
    case 'getBootstrap': {
      const { project, readiness } = await service.getOrSeedDefault(projectId);
      const linkedItems = project.corrections
        .filter((c) => c.jiraSubtaskKey)
        .map((c) => ({
          id: c.itemNumber,
          key: c.jiraSubtaskKey,
          title: `[PermitFlow #${c.itemNumber}] ${c.title}`,
          status: c.status === 'VERIFIED' ? 'Done' : 'To Do',
        }));

      return {
        project,
        readiness,
        realtime: { channel: 'local-sse-preview', token: 'local-sse-token' },
        teamworkGraph: {
          available: true,
          source: 'JIRA_JQL_FALLBACK',
          spaceAri: 'local-preview://jira/project/PERMIT',
          resolvedProjectKey: 'PERMIT',
          issueKey: project.jiraIssueKey,
          items: linkedItems,
          teams: ['AEC Structural & ADU Compliance (Local Preview)'],
          note: 'Localhost simulator active, running real engineering checks with simulated Jira and Confluence.',
        },
        issueKey: project.jiraIssueKey ?? null,
        appId: 'ari:cloud:ecosystem::app/local-preview',
        localPreview: true,
      };
    }

    case 'seedSampleScenario': {
      const mode = payload?.mode === 'reconciled' ? 'reconciled' : 'blocked';
      const current = await store.getProject(projectId);
      const res = await service.seedSample(
        mode,
        'Localhost Demo User',
        current?.jiraIssueKey,
      );
      broadcastSse({
        eventType: 'PROJECT_SEEDED',
        summary: `Reset sample permit ${res.project.permitNumber} (${mode})`,
      });
      return res;
    }

    case 'applyVerifiedFieldPackage': {
      const res = await service.applyVerifiedFieldPackage(projectId, 'Cameron (GC)');
      broadcastSse({
        eventType: 'FIELD_PACKAGE_APPLIED',
        summary: `Applied all Placentia J25-434 field fixes (Score: ${res.readiness.readinessScore}/100)`,
      });
      return res;
    }

    case 'updateCorrectionItem': {
      try {
        const res = await service.updateCorrectionItem({
          projectId,
          itemNumber: String(payload?.itemNumber ?? ''),
          status: String(payload?.status ?? 'VERIFIED') as CorrectionStatus,
          resolutionNotes: String(payload?.resolutionNotes ?? ''),
          citedSheets: Array.isArray(payload?.citedSheets)
            ? payload.citedSheets.map(String)
            : [],
          actor: 'Localhost Reviewer',
        });
        broadcastSse({
          eventType: 'CORRECTION_UPDATED',
          summary: `Item #${payload?.itemNumber} updated to ${payload?.status}`,
        });
        return { ok: true, ...res };
      } catch (err) {
        if (err instanceof PermitDomainError && err.code === 'SECURITY_GUARD_REFUSED') {
          broadcastSse({
            eventType: 'SECURITY_ALERT',
            summary: err.message,
          });
        }
        return {
          ok: false,
          code: err instanceof PermitDomainError ? err.code : 'ERROR',
          error: err instanceof Error ? err.message : String(err),
        };
      }
    }

    case 'updateEngineeringSpecs': {
      const patch: Partial<{
        plumbing: PlumbingSpec;
        grading: GradingSpec;
        fire: FireSeparationSpec;
        zoning: ZoningPreemptionInput;
        structural: StructuralStampsSpec;
      }> = {};
      if (payload?.plumbing) patch.plumbing = payload.plumbing as PlumbingSpec;
      if (payload?.grading) patch.grading = payload.grading as GradingSpec;
      if (payload?.fire) patch.fire = payload.fire as FireSeparationSpec;
      if (payload?.zoning) patch.zoning = payload.zoning as ZoningPreemptionInput;
      if (payload?.structural) patch.structural = payload.structural as StructuralStampsSpec;

      const res = await service.updateEngineeringSpecs(
        projectId,
        patch,
        'Localhost Engineer',
      );
      broadcastSse({
        eventType: 'ENGINEERING_SPEC_UPDATED',
        summary: `Recalculated ${Object.keys(patch).join(', ')} (Score: ${res.readiness.readinessScore}/100)`,
      });
      return res;
    }

    case 'runInteractiveCalculators': {
      return {
        plumbing: payload?.plumbing
          ? evaluatePlumbingHydraulics(payload.plumbing as PlumbingSpec)
          : null,
        grading: payload?.grading
          ? evaluateGradingDrainage(payload.grading as GradingSpec)
          : null,
        fire: payload?.fire
          ? evaluateFireSeparation(payload.fire as FireSeparationSpec)
          : null,
      };
    }

    case 'bindOrCreatePermitIssue': {
      const { project, readiness } = await service.getOrSeedDefault(projectId);
      const issueKey = project.jiraIssueKey ?? 'PERMIT-101';
      const updated = {
        ...project,
        jiraIssueKey: issueKey,
        updatedAt: new Date().toISOString(),
        auditChain: appendAuditEvent(project.auditChain, {
          actor: 'Localhost Simulator',
          action: 'JIRA_ISSUE_BOUND',
          detail: `Bound permit ${project.permitNumber} to simulated Jira issue ${issueKey}.`,
        }),
      };
      await store.saveProject(updated);
      broadcastSse({
        eventType: 'ENGINEERING_SPEC_UPDATED',
        summary: `Bound parent issue ${issueKey} (local preview)`,
      });
      return {
        ok: true,
        issueKey,
        note: `Linked permit ${issueKey} in local preview.`,
        project: updated,
        readiness,
      };
    }

    case 'spawnJiraSubtasks': {
      const { project } = await service.getOrSeedDefault(projectId);
      if (!project.jiraIssueKey) {
        project.jiraIssueKey = 'PERMIT-101';
        await store.saveProject(project);
      }
      const targetNums = ['4', '5', '11', '14'];
      const toCreate = project.corrections
        .filter((c) => targetNums.includes(c.itemNumber) && !c.jiraSubtaskKey)
        .map((c, idx) => ({
          itemNumber: c.itemNumber,
          subtaskKey: `PERMIT-${102 + idx}`,
        }));

      const updatedProject =
        toCreate.length > 0
          ? await service.saveJiraSubtaskMapping(
              project.projectId,
              toCreate,
              'Localhost Simulator',
            )
          : project;

      broadcastSse({
        eventType: 'CORRECTION_UPDATED',
        summary: `Spawned ${toCreate.length} simulated Jira tasks under ${updatedProject.jiraIssueKey}`,
      });
      return {
        created: toCreate,
        note:
          toCreate.length > 0
            ? `Simulated creation of ${toCreate.length} Jira discipline tasks (${toCreate.map((x) => x.subtaskKey).join(', ')}).`
            : 'All target discipline sub-tasks are already linked.',
        project: updatedProject,
      };
    }

    case 'publishConfluenceDossier': {
      await service.getOrSeedDefault(projectId);
      const [dossier, extras] = await Promise.all([
        service.buildResubmittalDossier(projectId),
        service.buildComplianceExtras(projectId),
      ]);
      broadcastSse({
        eventType: 'CONFLUENCE_PUBLISHED',
        summary: 'Generated local permit response packet preview.',
      });
      return {
        published: false,
        note: 'Generated full citation-backed packet, revision diff, and signed proof below (connect Forge site to publish to Confluence Cloud).',
        dossier: { ...dossier, ...extras },
      };
    }

    case 'simulateTamperCheck': {
      await service.getOrSeedDefault(projectId);
      return service.simulateTamperCheck(projectId);
    }

    default:
      throw new Error(`Unknown resolver functionKey: ${fnKey}`);
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', `http://localhost:${PORT}`);

  if (url.pathname === '/__realtime/stream') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });
    res.write(': connected\n\n');
    sseClients.add(res);
    req.on('close', () => sseClients.delete(res));
    return;
  }

  if (url.pathname.startsWith('/api/resolver/') && req.method === 'POST') {
    const fnKey = decodeURIComponent(url.pathname.slice('/api/resolver/'.length));
    try {
      const payload = await readJsonBody(req);
      const out = await handleResolver(fnKey, payload);
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(out));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: String(err) }));
    }
    return;
  }

  const reqPath = url.pathname === '/' ? '/index.html' : url.pathname;
  const safePath = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, '');
  const fullPath = path.join(DIST_DIR, safePath);
  const resolved = fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()
    ? fullPath
    : path.join(DIST_DIR, 'index.html');

  const ext = path.extname(resolved);
  res.writeHead(200, {
    'Content-Type': MIME[ext] ?? 'application/octet-stream',
    'Cache-Control': 'no-store',
  });
  fs.createReadStream(resolved).pipe(res);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`PermitFlow local preview running at http://localhost:${PORT}`);
});

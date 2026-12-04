import { migrationRunner, sql } from '@forge/sql';
import type { PermitStorePort } from '../engine/service';
import type { PermitProject } from '../engine/types';

const migrations = migrationRunner.enqueue(
  'pf_v001_projects',
  `CREATE TABLE IF NOT EXISTS permit_projects (
    project_id VARCHAR(64) PRIMARY KEY,
    permit_number VARCHAR(64) NOT NULL,
    jira_issue_key VARCHAR(64) NULL,
    payload_json MEDIUMTEXT NOT NULL,
    updated_at VARCHAR(40) NOT NULL,
    INDEX idx_pf_projects_issue (jira_issue_key)
  )`,
);

let schemaReady: Promise<unknown> | null = null;

export function ensurePermitSchema(): Promise<unknown> {
  if (!schemaReady) {
    schemaReady = migrations.run().catch((err) => {
      schemaReady = null;
      throw err;
    });
  }
  return schemaReady;
}

interface ProjectRow {
  project_id: string;
  permit_number: string;
  jira_issue_key: string | null;
  payload_json: string;
  updated_at: string;
}

export class SqlPermitStore implements PermitStorePort {
  async getProject(projectId: string): Promise<PermitProject | null> {
    await ensurePermitSchema();
    const res = await sql
      .prepare<ProjectRow>(
        'SELECT project_id, permit_number, jira_issue_key, payload_json, updated_at FROM permit_projects WHERE project_id = ?',
      )
      .bindParams(projectId)
      .execute();

    if (!res.rows || res.rows.length === 0) {
      return null;
    }
    return JSON.parse(res.rows[0].payload_json) as PermitProject;
  }

  async getProjectByIssueKey(issueKey: string): Promise<PermitProject | null> {
    await ensurePermitSchema();
    const res = await sql
      .prepare<ProjectRow>(
        'SELECT project_id, permit_number, jira_issue_key, payload_json, updated_at FROM permit_projects WHERE jira_issue_key = ?',
      )
      .bindParams(issueKey.toUpperCase())
      .execute();

    if (!res.rows || res.rows.length === 0) {
      return null;
    }
    return JSON.parse(res.rows[0].payload_json) as PermitProject;
  }

  async saveProject(project: PermitProject): Promise<void> {
    await ensurePermitSchema();
    const json = JSON.stringify(project);
    const issueKey = project.jiraIssueKey ? project.jiraIssueKey.toUpperCase() : null;

    const existing = await sql
      .prepare<{ project_id: string }>(
        'SELECT project_id FROM permit_projects WHERE project_id = ?',
      )
      .bindParams(project.projectId)
      .execute();

    if (existing.rows && existing.rows.length > 0) {
      await sql
        .prepare(
          'UPDATE permit_projects SET permit_number = ?, jira_issue_key = ?, payload_json = ?, updated_at = ? WHERE project_id = ?',
        )
        .bindParams(
          project.permitNumber,
          issueKey,
          json,
          project.updatedAt,
          project.projectId,
        )
        .execute();
    } else {
      await sql
        .prepare(
          'INSERT INTO permit_projects (project_id, permit_number, jira_issue_key, payload_json, updated_at) VALUES (?, ?, ?, ?, ?)',
        )
        .bindParams(
          project.projectId,
          project.permitNumber,
          issueKey,
          json,
          project.updatedAt,
        )
        .execute();
    }
  }

  async listProjects(): Promise<PermitProject[]> {
    await ensurePermitSchema();
    const res = await sql
      .prepare<ProjectRow>(
        'SELECT project_id, permit_number, jira_issue_key, payload_json, updated_at FROM permit_projects',
      )
      .execute();
    return (res.rows ?? []).map((r) => JSON.parse(r.payload_json) as PermitProject);
  }
}

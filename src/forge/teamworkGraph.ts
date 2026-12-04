import api, { route } from '@forge/api';

export interface TeamworkWorkItem {
  id: string;
  key?: string;
  title: string;
  status: string;
}

export interface TeamworkGraphSnapshot {
  available: boolean;
  source: 'TEAMWORK_GRAPH' | 'JIRA_JQL_FALLBACK';
  spaceAri?: string;
  resolvedProjectKey?: string;
  issueKey?: string;
  items: TeamworkWorkItem[];
  teams: string[];
  note: string;
}

const TWG_SPACE_WORK_ITEMS_QUERY = `
  query PermitFlowSpaceContext($spaceAri: ID!) {
    jiraSpaceWorkItems(spaceAri: $spaceAri, first: 20) {
      edges {
        node {
          ... on JiraWorkItem {
            id
            key
            title
            status {
              name
            }
          }
        }
      }
    }
    atlassianTeamsBySpace(spaceAri: $spaceAri, first: 10) {
      edges {
        node {
          ... on AtlassianTeam {
            id
            displayName
          }
        }
      }
    }
  }
`;

async function resolveFirstProjectMeta(preferredProjectId?: string): Promise<{
  projectId?: string;
  projectKey?: string;
}> {
  if (preferredProjectId) {
    return { projectId: preferredProjectId };
  }
  try {
    const projRes = await api
      .asUser()
      .requestJira(route`/rest/api/3/project/search?maxResults=5`, {
        headers: { Accept: 'application/json' },
      });
    if (projRes.ok) {
      const parsed = (await projRes.json()) as {
        values?: Array<{ id?: string; key?: string }>;
      };
      const first = parsed.values?.[0];
      if (first?.id) {
        return {
          projectId: String(first.id),
          projectKey: first.key ? String(first.key) : undefined,
        };
      }
    }
  } catch (err) {
    console.warn('Jira project metadata lookup skipped:', err);
  }
  return {};
}

/**
 * Queries Atlassian Teamwork Graph Curated Queries (`jiraSpaceWorkItems` and
 * `atlassianTeamsBySpace`) strictly `asUser()`, falling back cleanly to
 * Jira `/rest/api/3/search/jql` on sites where Teamwork Graph has no populated edges yet.
 */
export async function fetchTeamworkGraphSnapshot(params: {
  issueKey?: string;
  projectId?: string;
  cloudId?: string;
  permitNumber?: string;
}): Promise<TeamworkGraphSnapshot> {
  const { projectId, projectKey } = await resolveFirstProjectMeta(params.projectId);
  const spaceAri =
    params.cloudId && projectId
      ? `ari:cloud:jira:${params.cloudId}:project/${projectId}`
      : undefined;

  if (spaceAri) {
    try {
      const twgRes = await api
        .asUser()
        .requestTeamworkGraph(TWG_SPACE_WORK_ITEMS_QUERY, { spaceAri });
      if (twgRes.ok) {
        const json = (await twgRes.json()) as any;
        const rawItems: any[] = json?.data?.jiraSpaceWorkItems?.edges ?? [];
        const rawTeams: any[] = json?.data?.atlassianTeamsBySpace?.edges ?? [];

        const items: TeamworkWorkItem[] = rawItems
          .map((e) => e?.node)
          .filter(Boolean)
          .map((n) => ({
            id: String(n.id ?? ''),
            key: n.key ? String(n.key) : undefined,
            title: String(n.title ?? 'Untitled work item'),
            status: String(n.status?.name ?? 'Open'),
          }));

        const teams = rawTeams
          .map((e) => e?.node?.displayName)
          .filter((name): name is string => typeof name === 'string');

        if (items.length > 0 || teams.length > 0) {
          return {
            available: true,
            source: 'TEAMWORK_GRAPH',
            spaceAri,
            resolvedProjectKey: projectKey,
            issueKey: params.issueKey,
            items,
            teams,
            note: `Teamwork Graph curated traversal (${spaceAri}) returned ${items.length} work item(s) and ${teams.length} team(s).`,
          };
        }
      }
    } catch (err) {
      console.warn('Teamwork Graph curated fallback triggered:', err);
    }
  }

  try {
    const jql = params.permitNumber
      ? `(text ~ "${params.permitNumber.replace(/"/g, '')}" OR text ~ "PermitFlow") ORDER BY updated DESC`
      : 'ORDER BY updated DESC';
    const jqlRes = await api
      .asUser()
      .requestJira(
        route`/rest/api/3/search/jql?jql=${jql}&maxResults=12&fields=summary,status`,
        { headers: { Accept: 'application/json' } },
      );
    if (jqlRes.ok) {
      const body = (await jqlRes.json()) as {
        issues?: Array<{
          id?: string;
          key?: string;
          fields?: { summary?: string; status?: { name?: string } };
        }>;
      };
      const items: TeamworkWorkItem[] = (body.issues ?? []).map((iss) => ({
        id: String(iss.id ?? ''),
        key: iss.key ? String(iss.key) : undefined,
        title: String(iss.fields?.summary ?? 'Jira Issue'),
        status: String(iss.fields?.status?.name ?? 'Open'),
      }));
      return {
        available: Boolean(spaceAri),
        source: 'JIRA_JQL_FALLBACK',
        spaceAri,
        resolvedProjectKey: projectKey,
        issueKey: params.issueKey,
        items,
        teams: [],
        note: spaceAri
          ? `Teamwork Graph ready (${spaceAri}); Jira JQL surfaced ${items.length} related work item(s).`
          : `Jira JQL surfaced ${items.length} related work item(s).`,
      };
    }
  } catch (err) {
    console.warn('Jira JQL fallback warning:', err);
  }

  return {
    available: false,
    source: 'JIRA_JQL_FALLBACK',
    spaceAri,
    resolvedProjectKey: projectKey,
    issueKey: params.issueKey,
    items: [],
    teams: [],
    note: 'No Jira projects/issues matched yet; click "Create & Bind Jira Permit Issue" or "Spawn Jira Tasks" to link work items.',
  };
}

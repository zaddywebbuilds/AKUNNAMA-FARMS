export type Env = {
  DB: D1Database;
  ASSETS: Fetcher;
  SITE_REPO: string;
  SITE_URL: string;
  ADMIN_URL: string;
  SITE_ORIGINS: string;
  /** Fine-grained token with Contents: read and write, for rebuilds. Optional. */
  GITHUB_TOKEN?: string;
};

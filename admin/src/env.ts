export type Env = {
  DB: D1Database;
  MEDIA: R2Bucket;
  ASSETS: Fetcher;
  SITE_REPO: string;
  SITE_URL: string;
  ADMIN_URL: string;
  SITE_ORIGINS: string;
  /** Fine-grained token with Contents: read and write, for rebuilds. Optional. */
  GITHUB_TOKEN?: string;
  /** Shared with the GitHub Action, so it can report a converted clip back. */
  HOOK_SECRET?: string;
};

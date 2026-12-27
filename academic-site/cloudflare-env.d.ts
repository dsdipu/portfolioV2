declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    BUCKET?: R2Bucket;
    PORTFOLIO_GITHUB_TOKEN?: string;
  }
}

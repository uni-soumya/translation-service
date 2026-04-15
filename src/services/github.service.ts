import { Octokit } from '@octokit/rest';
import { config } from '../config.js';

export class GitHubService {
  private static octokit = new Octokit({ auth: config.GITHUB_TOKEN });

  /**
   * Fetch a file from GitHub
   */
  static async fetchFile(module: string, lang: string): Promise<string> {
    const path = `${module}/locales/${lang}.json`;
    const response = await this.octokit.repos.getContent({
      owner: config.GITHUB_OWNER,
      repo: config.GITHUB_REPO,
      path,
      ref: config.GITHUB_BRANCH,
    });

    const contentData = response.data as { type?: string; content?: string };
    if (contentData.type !== 'file') throw new Error(`${path} is not a file`);
    return Buffer.from(contentData.content ?? '', 'base64').toString('utf-8');
  }

  /**
   * List all modules/languages in the repo
   */
  static async listMappings(): Promise<Array<{ module: string; lang: string }>> {
    const mappings: Array<{ module: string; lang: string }> = [];

    try {
      const treeResp = await this.octokit.git.getTree({
        owner: config.GITHUB_OWNER,
        repo: config.GITHUB_REPO,
        tree_sha: config.GITHUB_BRANCH,
        recursive: 'true',
      });

      for (const item of treeResp.data.tree) {
        const match = item.path?.match(/^([^/]+)\/locales\/([^.]+)\.json$/);
        if (match) {
          mappings.push({ module: match[1], lang: match[2] });
        }
      }
    } catch (e) {
      console.error('Error listing mappings:', e);
    }

    return mappings;
  }

  /**
   * Commit a new/updated file to GitHub
   */
  static async commitFile(
    module: string,
    lang: string,
    content: Record<string, any>,
    message: string
  ): Promise<string> {
    const path = `${module}/locales/${lang}.json`;
    const fileContent = JSON.stringify(content, null, 2);
    const encodedContent = Buffer.from(fileContent).toString('base64');

    let sha: string | undefined;
    try {
      const current = await this.octokit.repos.getContent({
        owner: config.GITHUB_OWNER,
        repo: config.GITHUB_REPO,
        path,
        ref: config.GITHUB_BRANCH,
      });
      sha = (current.data as any).sha;
    } catch {
      // File doesn't exist yet
    }

    const response = await this.octokit.repos.createOrUpdateFileContents({
      owner: config.GITHUB_OWNER,
      repo: config.GITHUB_REPO,
      path,
      message,
      content: encodedContent,
      branch: config.GITHUB_BRANCH,
      sha,
    });

    return (response.data.commit.sha as string).substring(0, 8);
  }

  /**
   * Fetch base locale (en.json) for a module
   */
  static async fetchBaseLocale(module: string): Promise<Record<string, any>> {
    const content = await this.fetchFile(module, 'en');
    return JSON.parse(content);
  }

  /**
   * Fetch any available locale file for a module when en.json is missing
   */
  static async fetchAnyLocale(module: string): Promise<Record<string, any>> {
    const mappings = await this.listMappings();
    const match = mappings.find((m) => m.module === module);
    if (!match) {
      throw new Error(`No locale files found for module '${module}'`);
    }
    const content = await this.fetchFile(module, match.lang);
    return JSON.parse(content);
  }
}

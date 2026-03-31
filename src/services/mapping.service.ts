import { MappingRecord } from '../types/index.js';
import { GitHubService } from './github.service.js';

export class MappingService {
  private static mappings: Map<string, Map<string, MappingRecord>> = new Map();

  /**
   * Initialize mappings from GitHub on startup
   */
  static async initialize(): Promise<void> {
    const githubMappings = await GitHubService.listMappings();
    this.mappings.clear();

    for (const { module, lang } of githubMappings) {
      if (!this.mappings.has(module)) {
        this.mappings.set(module, new Map());
      }
      this.mappings.get(module)!.set(lang, {
        module,
        lang,
        s3Path: `locales/${module}/${lang}.json`,
        commitSha: '',
        updatedAt: new Date(),
      });
    }

    console.log(`✅ Initialized ${githubMappings.length} locale mappings from GitHub`);
  }

  /**
   * Get all mappings, optionally filtered by module
   */
  static getMappings(module?: string): MappingRecord[] {
    const result: MappingRecord[] = [];

    if (module) {
      const moduleMappings = this.mappings.get(module);
      if (moduleMappings) {
        result.push(...Array.from(moduleMappings.values()));
      }
    } else {
      for (const moduleMappings of this.mappings.values()) {
        result.push(...Array.from(moduleMappings.values()));
      }
    }

    return result;
  }

  /**
   * Update mapping after successful import
   */
  static updateMapping(module: string, lang: string, commitSha: string): void {
    if (!this.mappings.has(module)) {
      this.mappings.set(module, new Map());
    }
    this.mappings.get(module)!.set(lang, {
      module,
      lang,
      s3Path: `locales/${module}/${lang}.json`,
      commitSha,
      updatedAt: new Date(),
    });
  }
}

/**
 * Base parser interface for all language parsers
 */
export interface Parser {
  parse(code: string): ParseResult;
  getLang(): string;
  getExtensions(): string[];
}

export interface ParseResult {
  functions: FunctionNode[];
  classes: ClassNode[];
  imports: ImportNode[];
  calls: CallNode[];
  errors: ParseError[];
}

export interface FunctionNode {
  id: string;
  name: string;
  startLine: number;
  endLine: number;
  parameters: string[];
  returnType?: string;
  body: string;
  calls: string[];
}

export interface ClassNode {
  id: string;
  name: string;
  startLine: number;
  endLine: number;
  methods: string[];
  extends?: string;
  implements?: string[];
}

export interface ImportNode {
  id: string;
  module: string;
  names: string[];
  line: number;
}

export interface CallNode {
  id: string;
  caller: string;
  callee: string;
  line: number;
}

export interface ParseError {
  line: number;
  message: string;
  severity: 'error' | 'warning';
}

/**
 * Base class for parsers with common utilities
 */
export abstract class BaseParser implements Parser {
  abstract parse(code: string): ParseResult;
  abstract getLang(): string;
  abstract getExtensions(): string[];

  protected extractFunctionName(line: string): string | null {
    const patterns = [
      /function\s+(\w+)\s*\(/,
      /(\w+)\s*\([^)]*\)\s*\{/,
      /(\w+)\s*:\s*function\s*\(/,
      /(\w+)\s*\([^)]*\)\s*=>\s*\{/,
    ];

    for (const pattern of patterns) {
      const match = line.match(pattern);
      if (match) return match[1];
    }
    return null;
  }

  protected extractClassName(line: string): string | null {
    const patterns = [
      /class\s+(\w+)/,
      /struct\s+(\w+)/,
      /interface\s+(\w+)/,
    ];

    for (const pattern of patterns) {
      const match = line.match(pattern);
      if (match) return match[1];
    }
    return null;
  }

  protected extractImport(line: string): ImportNode | null {
    const patterns = [
      /import\s+(.+?)\s+from\s+['"](.+?)['"]/,
      /import\s+['"](.+?)['"]/,
      /require\s*\(\s*['"](.+?)['"]\s*\)/,
      /from\s+(.+?)\s+import\s+(.+)/,
      /#include\s+[<"](.+?)[>"]/,
    ];

    for (const pattern of patterns) {
      const match = line.match(pattern);
      if (match) {
        return {
          id: `import-${Math.random()}`,
          module: match[2] || match[1],
          names: match[2] ? match[1].split(',').map(s => s.trim()) : ['*'],
          line: 0,
        };
      }
    }
    return null;
  }

  protected extractFunctionCalls(line: string): string[] {
    const calls: string[] = [];
    const patterns = [
      /(\w+)\s*\([^)]*\)/g,
      /(\w+)\.[\w$]+\s*\([^)]*\)/g,
    ];

    for (const pattern of patterns) {
      let match;
      while ((match = pattern.exec(line)) !== null) {
        const call = match[1];
        if (call && !['if', 'for', 'while', 'switch', 'return', 'const', 'let', 'var'].includes(call)) {
          calls.push(call);
        }
      }
    }

    return [...new Set(calls)];
  }
}
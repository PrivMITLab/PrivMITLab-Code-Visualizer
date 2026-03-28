import { Parser, ParseResult, FunctionNode, ClassNode, ImportNode, CallNode } from './baseParser';

/**
 * Shell/Bash Parser
 * Parses Shell/Bash (.sh, .bash) scripts
 */
export class ShellParser implements Parser {
  private language = 'Shell/Bash';
  private extensions = ['.sh', '.bash'];

  getLang(): string {
    return this.language;
  }

  getExtensions(): string[] {
    return this.extensions;
  }

  parse(code: string): ParseResult {
    const functions: FunctionNode[] = [];
    const classes: ClassNode[] = [];
    const imports: ImportNode[] = [];
    const calls: CallNode[] = [];
    const errors: { line: number; message: string; severity: 'error' | 'warning' }[] = [];

    const lines = code.split('\n');

    // Shell/Bash patterns
    const functionPattern = /^[[:space:]]*function[[:space:]]+(\w+)|^[[:space:]]*(\w+)\s*\(\s*\)/;
    const sourcePattern = /^[[:space:]]*\.[[:space:]]+|source[[:space:]]+/;
    const commandPattern = /^[[:space:]]*(\w+)/;

    let funcId = 0;
    let importId = 0;
    let callId = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();
      const lineNum = i + 1;

      // Skip comments
      if (trimmed.startsWith('#')) continue;

      // Function definition
      const funcMatch = trimmed.match(functionPattern);
      if (funcMatch) {
        const funcName = funcMatch[1] || funcMatch[2];
        const id = `func_${funcId++}`;
        functions.push({
          id,
          name: funcName,
          startLine: lineNum,
          endLine: lineNum,
          parameters: [],
          body: trimmed,
          calls: [],
        });
        continue;
      }

      // Source command
      const sourceMatch = trimmed.match(sourcePattern);
      if (sourceMatch) {
        // Try to extract the file path
        const pathMatch = trimmed.match(/(?:\.|\bsource\b)\s+["']?([^"'\s;]+)["']?/);
        if (pathMatch) {
          imports.push({
            id: `import_${importId++}`,
            module: pathMatch[1],
            names: [],
            line: lineNum,
          });
        }
        continue;
      }

      // Command calls (simplified)
      const cmdMatch = trimmed.match(commandPattern);
      if (cmdMatch && !['if', 'then', 'else', 'elif', 'fi', 'do', 'done', 'case', 'esac', 'for', 'while', 'until', 'in', 'function', 'select', 'time', 'coproc'].includes(cmdMatch[1])) {
        calls.push({
          id: `call_${callId++}`,
          caller: 'global',
          callee: cmdMatch[1],
          line: lineNum,
        });
      }
    }

    return { functions, classes, imports, calls, errors };
  }
}
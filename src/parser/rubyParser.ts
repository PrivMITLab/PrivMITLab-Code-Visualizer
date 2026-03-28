import { Parser, ParseResult, FunctionNode, ClassNode, ImportNode, CallNode } from './baseParser';

/**
 * Ruby Parser
 * Parses Ruby (.rb) files
 */
export class RubyParser implements Parser {
  private language = 'Ruby';
  private extensions = ['.rb'];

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

    // Pattern matching for Ruby
    const defPattern = /^[[:space:]]*def[[:space:]]+(.+?)(?:[[:space:]](.*))?$/;
    const classPattern = /^[[:space:]]*class[[:space:]]+([A-Z][a-zA-Z0-9_]*)(?:[[:space:]]<[[:space:]]+(.+))?$/;
    const requirePattern = /^[[:space:]]*require[_relative]?[[:space:]]+['"](.+?)['"]$/;
    const methodCallPattern = /(?<![.])([a-z_][a-zA-Z0-9_]*)\s*\(/g;

    let currentClass: string | null = null;
    let currentFunction: string | null = null;
    let funcId = 0;
    let classId = 0;
    let importId = 0;
    let callId = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();
      const lineNum = i + 1;

      // Skip comments
      if (trimmed.startsWith('#')) continue;

      // Class definition
      const classMatch = trimmed.match(classPattern);
      if (classMatch) {
        const id = `class_${classId++}`;
        classes.push({
          id,
          name: classMatch[1],
          startLine: lineNum,
          endLine: lineNum,
          methods: [],
          extends: classMatch[2] || undefined,
        });
        currentClass = classMatch[1];
        continue;
      }

      // Method/Function definition
      const defMatch = trimmed.match(defPattern);
      if (defMatch) {
        const id = `func_${funcId++}`;
        const funcName = defMatch[1];
        functions.push({
          id,
          name: funcName,
          startLine: lineNum,
          endLine: lineNum,
          parameters: defMatch[2] ? defMatch[2].split(',').map(p => p.trim()) : [],
          body: trimmed,
          calls: [],
        });
        currentFunction = funcName;
        continue;
      }

      // Require statements
      const requireMatch = trimmed.match(requirePattern);
      if (requireMatch) {
        imports.push({
          id: `import_${importId++}`,
          module: requireMatch[1],
          names: [],
          line: lineNum,
        });
        continue;
      }

      // Method calls 
      let match;
      methodCallPattern.lastIndex = 0;
      while ((match = methodCallPattern.exec(trimmed)) !== null) {
        const funcName = match[1];
        const keywords = ['if', 'else', 'elsif', 'case', 'when', 'while', 'for', 'do', 'end', 'def', 'class', 'module', 'return', 'yield', 'break', 'next', 'raise', 'begin', 'rescue', 'ensure'];
        if (!keywords.includes(funcName)) {
          calls.push({
            id: `call_${callId++}`,
            caller: currentFunction || currentClass || 'global',
            callee: funcName,
            line: lineNum,
          });
        }
      }
    }

    return { functions, classes, imports, calls, errors };
  }
}
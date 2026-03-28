import { Parser, ParseResult, FunctionNode, ClassNode, ImportNode, CallNode } from './baseParser';

/**
 * Rust Parser
 * Parses Rust (.rs) files
 */
export class RustParser implements Parser {
  private language = 'Rust';
  private extensions = ['.rs'];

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

    // Rust patterns
    const fnPattern = /^[[:space:]]*fn[[:space:]]+(\w+)/;
    const structPattern = /^[[:space:]]*struct[[:space:]]+(\w+)/;
    const implPattern = /^[[:space:]]*impl[[:space:]]+(?:(\w+)[[:space:]]+for[[:space:]]+)?(\w+)/;
    const usePattern = /^[[:space:]]*use[[:space:]]+(.+?)(?:as[[:space:]]+\w+)?;$/;
    const modPattern = /^[[:space:]]*mod[[:space:]]+(\w+)/;
    const methodCallPattern = /(\w+)::|(\w+)\./;

    let funcId = 0;
    let classId = 0;
    let importId = 0;
    let callId = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();
      const lineNum = i + 1;

      // Skip comments and empty lines
      if (trimmed.startsWith('//') || !trimmed) continue;

      // Function definition
      const fnMatch = trimmed.match(fnPattern);
      if (fnMatch && !trimmed.startsWith('impl')) {
        const id = `func_${funcId++}`;
        functions.push({
          id,
          name: fnMatch[1],
          startLine: lineNum,
          endLine: lineNum,
          parameters: [],
          body: trimmed,
          calls: [],
        });
        continue;
      }

      // Struct definition  
      const structMatch = trimmed.match(structPattern);
      if (structMatch) {
        const id = `class_${classId++}`;
        classes.push({
          id,
          name: structMatch[1],
          startLine: lineNum,
          endLine: lineNum,
          methods: [],
        });
        continue;
      }

      // Impl block
      const implMatch = trimmed.match(implPattern);
      if (implMatch) {
        continue;
      }

      // Use statement (import)
      const useMatch = trimmed.match(usePattern);
      if (useMatch) {
        imports.push({
          id: `import_${importId++}`,
          module: useMatch[1].trim(),
          names: [],
          line: lineNum,
        });
        continue;
      }

      // Mod statement
      const modMatch = trimmed.match(modPattern);
      if (modMatch) {
        imports.push({
          id: `import_${importId++}`,
          module: `mod:${modMatch[1]}`,
          names: [],
          line: lineNum,
        });
      }

      // Method calls
      let match;
      methodCallPattern.lastIndex = 0;
      while ((match = methodCallPattern.exec(trimmed)) !== null) {
        const funcName = match[1] || match[2];
        if (funcName && !['self', 'super', 'crate', 'Self'].includes(funcName)) {
          calls.push({
            id: `call_${callId++}`,
            caller: 'current',
            callee: funcName,
            line: lineNum,
          });
        }
      }
    }

    return { functions, classes, imports, calls, errors };
  }
}
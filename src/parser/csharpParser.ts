import { Parser, ParseResult, FunctionNode, ClassNode, ImportNode, CallNode } from './baseParser';

/**
 * C# Parser
 * Parses C# (.cs) files
 */
export class CSharpParser implements Parser {
  private language = 'C#';
  private extensions = ['.cs'];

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

    // C# patterns
    const methodPattern = /^[[:space:]]*(?:public|private|protected|internal|static|async|virtual|override|abstract|sealed)?[[:space:]]*(?:void|int|string|bool|var|Task|async[[:space:]]+Task|<.*?>)?[[:space:]]+(\w+)\s*\(/;
    const classPattern = /^[[:space:]]*class[[:space:]]+(\w+)/;
    const interfacePattern = /^[[:space:]]*interface[[:space:]]+(\w+)/;
    const structPattern = /^[[:space:]]*struct[[:space:]]+(\w+)/;
    const enumPattern = /^[[:space:]]*enum[[:space:]]+(\w+)/;
    const namespacePattern = /^[[:space:]]*namespace[[:space:]]+([\w.]+)/;
    const usingPattern = /^[[:space:]]*using[[:space:]]+([\w.]+)/;
    const methodCallPattern = /(\w+)\./g;
    const staticCallPattern = /(\w+)::\w+\(/g;

    let currentClass: string | null = null;
    let funcId = 0;
    let classId = 0;
    let importId = 0;
    let callId = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();
      const lineNum = i + 1;

      // Skip comments
      if (trimmed.startsWith('//') || trimmed.startsWith('/*') || !trimmed) continue;

      // Namespace
      const nsMatch = trimmed.match(namespacePattern);
      if (nsMatch) {
        continue;
      }

      // Interface definition
      const interfaceMatch = trimmed.match(interfacePattern);
      if (interfaceMatch) {
        const id = `class_${classId++}`;
        classes.push({
          id,
          name: interfaceMatch[1],
          startLine: lineNum,
          endLine: lineNum,
          methods: [],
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

      // Enum definition
      const enumMatch = trimmed.match(enumPattern);
      if (enumMatch) {
        const id = `class_${classId++}`;
        classes.push({
          id,
          name: enumMatch[1],
          startLine: lineNum,
          endLine: lineNum,
          methods: [],
        });
        continue;
      }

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
        });
        currentClass = classMatch[1];
        continue;
      }

      // Method definition
      const methodMatch = trimmed.match(methodPattern);
      if (methodMatch) {
        const id = `func_${funcId++}`;
        functions.push({
          id,
          name: methodMatch[1],
          startLine: lineNum,
          endLine: lineNum,
          parameters: [],
          body: trimmed,
          calls: [],
        });
        continue;
      }

      // Using statement
      const usingMatch = trimmed.match(usingPattern);
      if (usingMatch) {
        imports.push({
          id: `import_${importId++}`,
          module: usingMatch[1],
          names: [],
          line: lineNum,
        });
      }

      // Method calls
      let match;
      methodCallPattern.lastIndex = 0;
      while ((match = methodCallPattern.exec(trimmed)) !== null) {
        const methodName = match[1];
        const keywords = ['new', 'var', 'this', 'base', 'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'return', 'throw', 'try', 'catch', 'lock', 'using'];
        if (methodName && !keywords.includes(methodName)) {
          calls.push({
            id: `call_${callId++}`,
            caller: currentClass || 'global',
            callee: methodName,
            line: lineNum,
          });
        }
      }

      // Static calls
      staticCallPattern.lastIndex = 0;
      while ((match = staticCallPattern.exec(trimmed)) !== null) {
        const methodName = match[1];
        if (methodName && !['new', 'var'].includes(methodName)) {
          calls.push({
            id: `call_${callId++}`,
            caller: currentClass || 'global',
            callee: methodName,
            line: lineNum,
          });
        }
      }
    }

    return { functions, classes, imports, calls, errors };
  }
}
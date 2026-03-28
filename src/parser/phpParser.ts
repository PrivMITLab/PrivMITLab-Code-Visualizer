import { Parser, ParseResult, FunctionNode, ClassNode, ImportNode, CallNode } from './baseParser';

/**
 * PHP Parser
 * Parses PHP (.php) files
 */
export class PHPParser implements Parser {
  private language = 'PHP';
  private extensions = ['.php'];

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

    // PHP patterns
    const functionPattern = /^[[:space:]]*function[[:space:]]+(\w+)/;
    const classPattern = /^[[:space:]]*class[[:space:]]+(\w+)/;
    const interfacePattern = /^[[:space:]]*interface[[:space:]]+(\w+)/;
    const traitPattern = /^[[:space:]]*trait[[:space:]]+(\w+)/;
    const namespacePattern = /^[[:space:]]*namespace[[:space:]]+([\w\\]+)/;
    const usePattern = /^[[:space:]]*use[[:space:]]+([\w\\]+)(?:[[:space:]]+as[[:space:]]+(\w+))?;/;
    const requirePattern = /(?:require|require_once|include|include_once)\s*[\('"](.+?)['"\)]/;
    const methodCallPattern = /(\w+)->(\w+)|\$(\w+)->(\w+)/g;
    const staticCallPattern = /(\w+)::(\w+)/g;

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
        continue; // Skip namespace for now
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

      // Trait definition  
      const traitMatch = trimmed.match(traitPattern);
      if (traitMatch) {
        const id = `class_${classId++}`;
        classes.push({
          id,
          name: traitMatch[1],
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

      // Function definition
      const funcMatch = trimmed.match(functionPattern);
      if (funcMatch) {
        const id = `func_${funcId++}`;
        functions.push({
          id,
          name: funcMatch[1],
          startLine: lineNum,
          endLine: lineNum,
          parameters: [],
          body: trimmed,
          calls: [],
        });
        continue;
      }

      // Use statement
      const useMatch = trimmed.match(usePattern);
      if (useMatch) {
        imports.push({
          id: `import_${importId++}`,
          module: useMatch[1],
          names: useMatch[2] ? [useMatch[2]] : [],
          line: lineNum,
        });
        continue;
      }

      // Require/include
      const reqMatch = trimmed.match(requirePattern);
      if (reqMatch) {
        imports.push({
          id: `import_${importId++}`,
          module: reqMatch[1],
          names: [],
          line: lineNum,
        });
      }

      // Method calls
      let match;
      methodCallPattern.lastIndex = 0;
      while ((match = methodCallPattern.exec(trimmed)) !== null) {
        const methodName = match[2] || match[4];
        if (methodName && !['new', 'class', 'function'].includes(methodName)) {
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
        const methodName = match[2];
        if (methodName && !['new', 'class', 'function'].includes(methodName)) {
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
import { Parser, ParseResult, FunctionNode, ClassNode, ImportNode, CallNode } from './baseParser';

/**
 * Swift Parser
 * Parses Swift (.swift) files
 */
export class SwiftParser implements Parser {
  private language = 'Swift';
  private extensions = ['.swift'];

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

    // Swift patterns
    const funcPattern = /^[[:space:]]*func[[:space:]]+(\w+)/;
    const classPattern = /^[[:space:]]*class[[:space:]]+(\w+)/;
    const structPattern = /^[[:space:]]*struct[[:space:]]+(\w+)/;
    const enumPattern = /^[[:space:]]*enum[[:space:]]+(\w+)/;
    const protocolPattern = /^[[:space:]]*protocol[[:space:]]+(\w+)/;
    const extensionPattern = /^[[:space:]]*extension[[:space:]]+(\w+)/;
    const importPattern = /^[[:space:]]*import[[:space:]]+(\w+)/;
    const methodCallPattern = /(\w+)\./g;

    let currentType: string | null = null;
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
        currentType = classMatch[1];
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
        currentType = structMatch[1];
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

      // Protocol definition
      const protocolMatch = trimmed.match(protocolPattern);
      if (protocolMatch) {
        const id = `class_${classId++}`;
        classes.push({
          id,
          name: protocolMatch[1],
          startLine: lineNum,
          endLine: lineNum,
          methods: [],
        });
        continue;
      }

      // Extension
      const extMatch = trimmed.match(extensionPattern);
      if (extMatch) {
        currentType = extMatch[1];
        continue;
      }

      // Function definition
      const funcMatch = trimmed.match(funcPattern);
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

      // Import statement
      const importMatch = trimmed.match(importPattern);
      if (importMatch) {
        imports.push({
          id: `import_${importId++}`,
          module: importMatch[1],
          names: [],
          line: lineNum,
        });
      }

      // Method calls
      let match;
      methodCallPattern.lastIndex = 0;
      while ((match = methodCallPattern.exec(trimmed)) !== null) {
        const methodName = match[1];
        const keywords = ['self', 'Self', 'super', 'if', 'else', 'guard', 'switch', 'case', 'return', 'throw', 'try', 'catch'];
        if (methodName && !keywords.includes(methodName)) {
          calls.push({
            id: `call_${callId++}`,
            caller: currentType || 'global',
            callee: methodName,
            line: lineNum,
          });
        }
      }
    }

    return { functions, classes, imports, calls, errors };
  }
}
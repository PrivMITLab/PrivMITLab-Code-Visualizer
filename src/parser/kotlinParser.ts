import { Parser, ParseResult, FunctionNode, ClassNode, ImportNode, CallNode } from './baseParser';

/**
 * Kotlin Parser
 * Parses Kotlin (.kt, .kts) files
 */
export class KotlinParser implements Parser {
  private language = 'Kotlin';
  private extensions = ['.kt', '.kts'];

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

    // Kotlin patterns
    const funPattern = /^[[:space:]]*fun[[:space:]]+(\w+)/;
    const classPattern = /^[[:space:]]*class[[:space:]]+(\w+)/;
    const objectPattern = /^[[:space:]]*object[[:space:]]+(\w+)/;
    const interfacePattern = /^[[:space:]]*interface[[:space:]]+(\w+)/;
    const dataClassPattern = /^[[:space:]]*data[[:space:]]+class[[:space:]]+(\w+)/;
    const sealedClassPattern = /^[[:space:]]*sealed[[:space:]]+class[[:space:]]+(\w+)/;
    const importPattern = /^[[:space:]]*import[[:space:]]+([\w.]+)/;
    const methodCallPattern = /(\w+)\./g;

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

      // Data class
      const dataClassMatch = trimmed.match(dataClassPattern);
      if (dataClassMatch) {
        const id = `class_${classId++}`;
        classes.push({
          id,
          name: dataClassMatch[1],
          startLine: lineNum,
          endLine: lineNum,
          methods: [],
        });
        currentClass = dataClassMatch[1];
        continue;
      }

      // Sealed class
      const sealedMatch = trimmed.match(sealedClassPattern);
      if (sealedMatch) {
        const id = `class_${classId++}`;
        classes.push({
          id,
          name: sealedMatch[1],
          startLine: lineNum,
          endLine: lineNum,
          methods: [],
        });
        continue;
      }

      // Object definition
      const objectMatch = trimmed.match(objectPattern);
      if (objectMatch) {
        const id = `class_${classId++}`;
        classes.push({
          id,
          name: objectMatch[1],
          startLine: lineNum,
          endLine: lineNum,
          methods: [],
        });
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
      const funcMatch = trimmed.match(funPattern);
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
        const keywords = ['if', 'else', 'when', 'return', 'throw', 'try', 'catch', 'for', 'while', 'do', 'this', 'super', 'null', 'true', 'false', 'is', 'in'];
        if (methodName && !keywords.includes(methodName)) {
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
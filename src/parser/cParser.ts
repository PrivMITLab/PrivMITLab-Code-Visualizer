import { Parser, ParseResult, FunctionNode, ClassNode, ImportNode, CallNode } from './baseParser';

/**
 * C Parser
 * Parses C (.c, .h) files
 */
export class CParser implements Parser {
  private language = 'C';
  private extensions = ['.c', '.h'];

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

    // C patterns
    const functionPattern = /^[[:space:]]*(?:static|inline|extern)?[[:space:]]*(?:void|int|char|float|double|unsigned|long|short|struct|enum|typedef)?[[:space:]]+(\w+)\s*\(/;
    const structPattern = /^[[:space:]]*struct[[:space:]]+(\w+)/;
    const unionPattern = /^[[:space:]]*union[[:space:]]+(\w+)/;
    const enumPattern = /^[[:space:]]*enum[[:space:]]+(\w+)/;
    const typedefPattern = /^[[:space:]]*typedef[[:space:]]+(?:struct|enum|union)?[[:space:]]+(\w+)/;
    const includePattern = /^[[:space:]]*#include[[:space:]]+[<"](.+?)[>"]/;
    const definePattern = /^[[:space:]]*#define[[:space:]]+(\w+)/;
    const functionCallPattern = /(\w+)\s*\(/g;

    let currentStruct: string | null = null;
    let funcId = 0;
    let classId = 0;
    let importId = 0;
    let callId = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();
      const lineNum = i + 1;

      // Skip comments and preprocessor
      if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('#')) continue;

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
        currentStruct = structMatch[1];
        continue;
      }

      // Union definition
      const unionMatch = trimmed.match(unionPattern);
      if (unionMatch) {
        const id = `class_${classId++}`;
        classes.push({
          id,
          name: unionMatch[1],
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

      // Typedef
      const typedefMatch = trimmed.match(typedefPattern);
      if (typedefMatch) {
        const id = `class_${classId++}`;
        classes.push({
          id,
          name: typedefMatch[1],
          startLine: lineNum,
          endLine: lineNum,
          methods: [],
        });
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

      // Include statement
      const includeMatch = trimmed.match(includePattern);
      if (includeMatch) {
        imports.push({
          id: `import_${importId++}`,
          module: includeMatch[1],
          names: [],
          line: lineNum,
        });
        continue;
      }

      // Define
      const defineMatch = trimmed.match(definePattern);
      if (defineMatch) {
        imports.push({
          id: `import_${importId++}`,
          module: `define:${defineMatch[1]}`,
          names: [],
          line: lineNum,
        });
      }

      // Function calls
      let match;
      functionCallPattern.lastIndex = 0;
      while ((match = functionCallPattern.exec(trimmed)) !== null) {
        const funcName = match[1];
        const keywords = ['if', 'else', 'for', 'while', 'do', 'switch', 'case', 'return', 'sizeof', 'typedef', 'struct', 'union', 'enum'];
        if (funcName && !keywords.includes(funcName) && !functions.find(f => f.name === funcName)) {
          calls.push({
            id: `call_${callId++}`,
            caller: currentStruct || 'global',
            callee: funcName,
            line: lineNum,
          });
        }
      }
    }

    return { functions, classes, imports, calls, errors };
  }
}
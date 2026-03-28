import { BaseParser, ParseResult, FunctionNode, ClassNode, ImportNode, CallNode } from './baseParser';

/**
 * JavaScript/TypeScript Parser
 * Extracts functions, classes, imports, and calls from JS/TS code
 */
export class JSParser extends BaseParser {
  parse(code: string): ParseResult {
    const lines = code.split('\n');
    const functions: FunctionNode[] = [];
    const classes: ClassNode[] = [];
    const imports: ImportNode[] = [];
    const calls: CallNode[] = [];
    const errors: any[] = [];

    let currentFunction: FunctionNode | null = null;
    let currentClass: ClassNode | null = null;
    let braceCount = 0;
    let inComment = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      const lineNum = i + 1;

      // Skip empty lines
      if (!line) continue;

      // Handle multiline comments
      if (line.includes('/*')) {
        inComment = true;
        continue;
      }
      if (line.includes('*/')) {
        inComment = false;
        continue;
      }
      if (inComment || line.startsWith('//')) continue;

      // Track braces
      braceCount += (line.match(/\{/g) || []).length;
      braceCount -= (line.match(/\}/g) || []).length;

      // Extract imports
      const importNode = this.extractImport(line);
      if (importNode) {
        imports.push({ ...importNode, line: lineNum });
      }

      // Extract classes
      const className = this.extractClassName(line);
      if (className && !currentClass) {
        currentClass = {
          id: `class-${className}-${lineNum}`,
          name: className,
          startLine: lineNum,
          endLine: lineNum,
          methods: [],
        };
        classes.push(currentClass);
      }

      // Extract functions
      const funcName = this.extractFunctionName(line);
      if (funcName && !line.includes('=>') && !line.startsWith('//')) {
        // Check if it's a method inside a class
        const isMethod = currentClass !== null && braceCount > 0;
        
        currentFunction = {
          id: `func-${funcName}-${lineNum}`,
          name: funcName,
          startLine: lineNum,
          endLine: lineNum,
          parameters: this.extractParameters(line),
          body: '',
          calls: [],
        };
        functions.push(currentFunction);

        if (isMethod && currentClass) {
          currentClass.methods.push(funcName);
        }
      }

      // Extract function calls
      const functionCalls = this.extractFunctionCalls(line);
      for (const call of functionCalls) {
        if (currentFunction && call !== currentFunction.name) {
          currentFunction.calls.push(call);
          calls.push({
            id: `call-${call}-${lineNum}`,
            caller: currentFunction.name,
            callee: call,
            line: lineNum,
          });
        }
      }

      // Close function/class scope
      if (braceCount === 0) {
        if (currentFunction) {
          currentFunction.endLine = lineNum;
          currentFunction = null;
        }
        if (currentClass && !line.includes('class')) {
          currentClass.endLine = lineNum;
          currentClass = null;
        }
      }
    }

    return { functions, classes, imports, calls, errors };
  }

  private extractParameters(line: string): string[] {
    const match = line.match(/\(([^)]*)\)/);
    if (!match) return [];
    return match[1]
      .split(',')
      .map(param => param.trim())
      .filter(param => param);
  }

  getLang(): string {
    return 'JavaScript/TypeScript';
  }

  getExtensions(): string[] {
    return ['.js', '.ts', '.jsx', '.tsx'];
  }
}
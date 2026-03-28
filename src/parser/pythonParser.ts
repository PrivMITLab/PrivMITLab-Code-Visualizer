import { BaseParser, ParseResult, FunctionNode, ClassNode, ImportNode, CallNode } from './baseParser';

/**
 * Python Parser
 * Extracts functions, classes, imports, and calls from Python code
 */
export class PythonParser extends BaseParser {
  parse(code: string): ParseResult {
    const lines = code.split('\n');
    const functions: FunctionNode[] = [];
    const classes: ClassNode[] = [];
    const imports: ImportNode[] = [];
    const calls: CallNode[] = [];
    const errors: any[] = [];

    let currentFunction: FunctionNode | null = null;
    let currentClass: ClassNode | null = null;
    let indentLevel = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNum = i + 1;
      const trimmedLine = line.trim();

      // Skip empty lines and comments
      if (!trimmedLine || trimmedLine.startsWith('#')) continue;

      // Calculate indent level
      const currentIndent = line.length - line.trimStart().length;

      // Extract imports
      if (trimmedLine.startsWith('import ') || trimmedLine.startsWith('from ')) {
        const importNode = this.extractPythonImport(trimmedLine, lineNum);
        if (importNode) {
          imports.push(importNode);
        }
      }

      // Extract classes
      if (trimmedLine.startsWith('class ')) {
        const className = this.extractClassName(trimmedLine);
        if (className) {
          currentClass = {
            id: `class-${className}-${lineNum}`,
            name: className,
            startLine: lineNum,
            endLine: lineNum,
            methods: [],
          };
          classes.push(currentClass);
        }
      }

      // Extract functions
      if (trimmedLine.startsWith('def ')) {
        const funcName = this.extractPythonFunctionName(trimmedLine);
        if (funcName) {
          const isMethod = currentClass !== null && currentIndent > 0;
          
          currentFunction = {
            id: `func-${funcName}-${lineNum}`,
            name: funcName,
            startLine: lineNum,
            endLine: lineNum,
            parameters: this.extractPythonParameters(trimmedLine),
            body: '',
            calls: [],
          };
          functions.push(currentFunction);

          if (isMethod && currentClass) {
            currentClass.methods.push(funcName);
          }
        }
      }

      // Extract function calls
      if (currentFunction && trimmedLine) {
        const functionCalls = this.extractPythonFunctionCalls(trimmedLine);
        for (const call of functionCalls) {
          if (call !== currentFunction.name) {
            currentFunction.calls.push(call);
            calls.push({
              id: `call-${call}-${lineNum}`,
              caller: currentFunction.name,
              callee: call,
              line: lineNum,
            });
          }
        }
      }

      // Check for dedent to close blocks
      if (currentFunction && currentIndent < indentLevel && indentLevel > 0) {
        currentFunction.endLine = lineNum - 1;
        currentFunction = null;
      }
      if (currentClass && currentIndent === 0) {
        currentClass.endLine = lineNum - 1;
        currentClass = null;
      }

      indentLevel = currentIndent;
    }

    return { functions, classes, imports, calls, errors };
  }

  private extractPythonFunctionName(line: string): string | null {
    const match = line.match(/def\s+(\w+)/);
    return match ? match[1] : null;
  }

  private extractPythonParameters(line: string): string[] {
    const match = line.match(/def\s+\w+\s*\(([^)]*)\)/);
    if (!match) return [];
    return match[1]
      .split(',')
      .map(param => param.trim())
      .filter(param => param && param !== 'self');
  }

  private extractPythonImport(line: string, lineNum: number): ImportNode | null {
    let module = '';
    let names: string[] = [];

    if (line.startsWith('import ')) {
      const match = line.match(/import\s+(.+)/);
      if (match) {
        const parts = match[1].split(' as ');
        module = parts[0].trim();
        names = [parts[1]?.trim() || module];
      }
    } else if (line.startsWith('from ')) {
      const match = line.match(/from\s+(.+?)\s+import\s+(.+)/);
      if (match) {
        module = match[1];
        names = match[2].split(',').map(n => n.trim());
      }
    }

    if (module) {
      return {
        id: `import-${module}-${lineNum}`,
        module,
        names,
        line: lineNum,
      };
    }
    return null;
  }

  private extractPythonFunctionCalls(line: string): string[] {
    const calls: string[] = [];
    // Match function calls but not definitions
    if (line.startsWith('def ')) return calls;

    const patterns = [
      /(\w+)\s*\([^)]*\)/g,
      /(\w+)\.[\w$]+\s*\([^)]*\)/g,
    ];

    for (const pattern of patterns) {
      let match;
      while ((match = pattern.exec(line)) !== null) {
        const call = match[1];
        if (call && !['if', 'for', 'while', 'return', 'def', 'class', 'import', 'from', 'print'].includes(call)) {
          calls.push(call);
        }
      }
    }

    return [...new Set(calls)];
  }

  getLang(): string {
    return 'Python';
  }

  getExtensions(): string[] {
    return ['.py'];
  }
}
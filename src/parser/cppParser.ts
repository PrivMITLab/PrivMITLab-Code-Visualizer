import { BaseParser, ParseResult, FunctionNode, ClassNode, ImportNode, CallNode } from './baseParser';

/**
 * C++ Parser
 * Extracts functions, classes, includes, and calls from C++ code
 */
export class CppParser extends BaseParser {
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
      const lineNum = i + 1;
      let line = lines[i].trim();

      // Skip empty lines
      if (!line) continue;

      // Handle multiline comments
      if (line.includes('/*')) {
        inComment = true;
      }
      if (line.includes('*/')) {
        inComment = false;
        continue;
      }
      if (inComment || line.startsWith('//')) continue;

      // Remove comments at end of line
      line = line.split('//')[0].trim();

      // Track braces
      braceCount += (line.match(/\{/g) || []).length;
      braceCount -= (line.match(/\}/g) || []).length;

      // Extract includes
      if (line.startsWith('#include')) {
        const match = line.match(/#include\s+[<"](.+?)[>"]/);
        if (match) {
          imports.push({
            id: `include-${match[1]}-${lineNum}`,
            module: match[1],
            names: ['*'],
            line: lineNum,
          });
        }
      }

      // Extract classes and structs
      if (line.startsWith('class ') || line.startsWith('struct ')) {
        const className = this.extractClassName(line);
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

      // Extract functions (avoid method declarations inside classes)
      const funcName = this.extractCppFunctionName(line);
      if (funcName && !line.endsWith(';') && !line.includes('return')) {
        const isMethod = currentClass !== null && braceCount > 0;
        
        currentFunction = {
          id: `func-${funcName}-${lineNum}`,
          name: funcName,
          startLine: lineNum,
          endLine: lineNum,
          parameters: this.extractCppParameters(line),
          returnType: this.extractReturnType(line),
          body: '',
          calls: [],
        };
        functions.push(currentFunction);

        if (isMethod && currentClass) {
          currentClass.methods.push(funcName);
        }
      }

      // Extract function calls
      if (currentFunction && line) {
        const functionCalls = this.extractFunctionCalls(line);
        // Filter out common C++ keywords
        const filteredCalls = functionCalls.filter(call => 
          !['if', 'for', 'while', 'switch', 'return', 'cout', 'cin', 'new', 'delete'].includes(call)
        );
        
        for (const call of filteredCalls) {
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

      // Close function/class scope
      if (braceCount === 0) {
        if (currentFunction) {
          currentFunction.endLine = lineNum;
          currentFunction = null;
        }
        if (currentClass && !line.includes('class') && !line.includes('struct')) {
          currentClass.endLine = lineNum;
          currentClass = null;
        }
      }
    }

    return { functions, classes, imports, calls, errors };
  }

  private extractCppFunctionName(line: string): string | null {
    // Match function definitions (not declarations)
    const patterns = [
      /(\w+)\s*\([^)]*\)\s*\{/,
      /(\w+)::(\w+)\s*\([^)]*\)\s*\{/,
      /\w+\s+(\w+)\s*\([^)]*\)\s*\{/,
    ];

    for (const pattern of patterns) {
      const match = line.match(pattern);
      if (match) {
        return match[2] || match[1]; // Return method name if qualified, otherwise function name
      }
    }
    return null;
  }

  private extractCppParameters(line: string): string[] {
    const match = line.match(/\(([^)]*)\)/);
    if (!match) return [];
    
    return match[1]
      .split(',')
      .map(param => param.trim())
      .filter(param => param)
      .map(param => {
        // Extract parameter name from type declaration
        const parts = param.split(' ');
        return parts[parts.length - 1] || param;
      });
  }

  private extractReturnType(line: string): string | undefined {
    const match = line.match(/^(\w+[\w\s]*?)\s+\w+\s*\(/);
    return match ? match[1].trim() : undefined;
  }

  getLang(): string {
    return 'C++';
  }

  getExtensions(): string[] {
    return ['.cpp', '.cc', '.cxx', '.h', '.hpp', '.c'];
  }
}
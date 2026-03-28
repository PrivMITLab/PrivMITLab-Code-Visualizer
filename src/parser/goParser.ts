import { BaseParser, ParseResult, FunctionNode, ClassNode, ImportNode, CallNode } from './baseParser';

/**
 * Go Parser
 * Extracts functions, imports, and calls from Go code
 */
export class GoParser extends BaseParser {
  parse(code: string): ParseResult {
    const lines = code.split('\n');
    const functions: FunctionNode[] = [];
    const classes: ClassNode[] = [];
    const imports: ImportNode[] = [];
    const calls: CallNode[] = [];
    const errors: any[] = [];

    let currentFunction: FunctionNode | null = null;
    let braceCount = 0;
    let inComment = false;
    let inMultiLineImport = false;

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

      // Track braces
      braceCount += (line.match(/\{/g) || []).length;
      braceCount -= (line.match(/\}/g) || []).length;

      // Extract imports (single line)
      if (line.startsWith('import ') && !line.includes('(')) {
        const match = line.match(/import\s+["'](.+)["']/);
        if (match) {
          const modulePath = match[1];
          const parts = modulePath.split('/');
          const moduleName = parts[parts.length - 1];
          
          imports.push({
            id: `import-${moduleName}-${lineNum}`,
            module: modulePath,
            names: [moduleName],
            line: lineNum,
          });
        }
      }

      // Handle multi-line imports
      if (line === 'import (') {
        inMultiLineImport = true;
        continue;
      }
      if (inMultiLineImport && line === ')') {
        inMultiLineImport = false;
        continue;
      }
      if (inMultiLineImport) {
        const match = line.match(/["'](.+)["']/);
        if (match) {
          const modulePath = match[1];
          const parts = modulePath.split('/');
          const moduleName = parts[parts.length - 1];
          
          imports.push({
            id: `import-${moduleName}-${lineNum}`,
            module: modulePath,
            names: [moduleName],
            line: lineNum,
          });
        }
        continue;
      }

      // Extract functions
      // Go doesn't have classes in the traditional sense, but has structs with methods
      const funcName = this.extractGoFunctionName(line);
      if (funcName) {
        currentFunction = {
          id: `func-${funcName}-${lineNum}`,
          name: funcName,
          startLine: lineNum,
          endLine: lineNum,
          parameters: this.extractGoParameters(line),
          returnType: this.extractGoReturnType(line),
          body: '',
          calls: [],
        };
        functions.push(currentFunction);
      }

      // Extract struct (treat as class)
      if (line.startsWith('type ') && line.includes(' struct')) {
        const match = line.match(/type\s+(\w+)\s+struct/);
        if (match) {
          const structName = match[1];
          const structNode: ClassNode = {
            id: `struct-${structName}-${lineNum}`,
            name: structName,
            startLine: lineNum,
            endLine: lineNum,
            methods: [],
          };
          classes.push(structNode);
        }
      }

      // Extract method calls and function calls
      if (currentFunction && line) {
        const functionCalls = this.extractGoFunctionCalls(line);
        // Filter out Go keywords
        const filteredCalls = functionCalls.filter(call => 
          !['if', 'for', 'range', 'switch', 'return', 'go', 'defer', 'make', 'new', 'len', 'cap', 'append', 'copy', 'delete'].includes(call)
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

      // Close function scope
      if (braceCount === 0 && currentFunction) {
        currentFunction.endLine = lineNum;
        currentFunction = null;
      }
    }

    return { functions, classes, imports, calls, errors };
  }

  private extractGoFunctionName(line: string): string | null {
    // Match function definitions including methods
    const patterns = [
      /func\s+(\w+)\s*\(/,
      /func\s+\(\s*\w+\s+[*]?\w+\s*\)\s+(\w+)\s*\(/, // Method with receiver
    ];

    for (const pattern of patterns) {
      const match = line.match(pattern);
      if (match) {
        return match[2] || match[1]; // Return method name if it's a method
      }
    }
    return null;
  }

  private extractGoParameters(line: string): string[] {
    const match = line.match(/\(([^)]*)\)/);
    if (!match) return [];
    
    return match[1]
      .split(',')
      .map(param => param.trim())
      .filter(param => param)
      .map(param => {
        // Extract parameter name from type declaration (name type format)
        const parts = param.split(' ');
        return parts[0] || param;
      });
  }

  private extractGoReturnType(line: string): string | undefined {
    // Match return types after function signature
    const match = line.match(/\)\s+(.+?)\s*\{/);
    return match ? match[1].trim() : undefined;
  }

  private extractGoFunctionCalls(line: string): string[] {
    const calls: string[] = [];
    
    // Match function calls but not definitions
    if (line.startsWith('func ')) return calls;

    // Pattern for function calls: identifier followed by parentheses
    const pattern = /(\w+)\s*\(/g;
    let match;
    
    while ((match = pattern.exec(line)) !== null) {
      const call = match[1];
      if (call && !['if', 'for', 'return', 'switch', 'select', 'go', 'defer'].includes(call)) {
        calls.push(call);
      }
    }

    return [...new Set(calls)];
  }

  getLang(): string {
    return 'Go';
  }

  getExtensions(): string[] {
    return ['.go'];
  }
}
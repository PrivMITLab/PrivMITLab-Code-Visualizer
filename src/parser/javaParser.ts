import { BaseParser, ParseResult, FunctionNode, ClassNode, ImportNode, CallNode } from './baseParser';

/**
 * Java Parser
 * Extracts functions, classes, imports, and calls from Java code
 */
export class JavaParser extends BaseParser {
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

      // Extract imports
      if (line.startsWith('import ')) {
        const match = line.match(/import\s+(.+?);/);
        if (match) {
          const importPath = match[1];
          const parts = importPath.split('.');
          const moduleName = parts[parts.length - 1];
          
          imports.push({
            id: `import-${moduleName}-${lineNum}`,
            module: importPath,
            names: [moduleName],
            line: lineNum,
          });
        }
      }

      // Extract package (treat as import)
      if (line.startsWith('package ')) {
        const match = line.match(/package\s+(.+?);/);
        if (match) {
          imports.push({
            id: `package-${match[1]}-${lineNum}`,
            module: match[1],
            names: ['*'],
            line: lineNum,
          });
        }
      }

      // Extract classes
      if (line.startsWith('class ') || line.startsWith('interface ') || line.startsWith('enum ')) {
        const className = this.extractClassName(line);
        if (className) {
          currentClass = {
            id: `class-${className}-${lineNum}`,
            name: className,
            startLine: lineNum,
            endLine: lineNum,
            methods: [],
          };
          
          // Extract extends and implements
          const extendsMatch = line.match(/extends\s+(\w+)/);
          if (extendsMatch) {
            currentClass.extends = extendsMatch[1];
          }
          
          const implementsMatch = line.match(/implements\s+([\w,\s]+)/);
          if (implementsMatch) {
            currentClass.implements = implementsMatch[1].split(',').map(i => i.trim());
          }
          
          classes.push(currentClass);
        }
      }

      // Extract methods/functions
      const funcName = this.extractJavaMethodName(line);
      if (funcName && !line.endsWith(';') && !line.includes('return ')) {
        const isMethod = currentClass !== null && braceCount > 0;
        
        currentFunction = {
          id: `func-${funcName}-${lineNum}`,
          name: funcName,
          startLine: lineNum,
          endLine: lineNum,
          parameters: this.extractJavaParameters(line),
          returnType: this.extractJavaReturnType(line),
          body: '',
          calls: [],
        };
        functions.push(currentFunction);

        if (isMethod && currentClass) {
          currentClass.methods.push(funcName);
        }
      }

      // Extract method calls
      if (currentFunction && line) {
        const functionCalls = this.extractFunctionCalls(line);
        // Filter out Java keywords
        const filteredCalls = functionCalls.filter(call => 
          !['if', 'for', 'while', 'switch', 'return', 'new', 'public', 'private', 'protected', 'static', 'final', 'void'].includes(call)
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
        if (currentClass && !line.includes('class') && !line.includes('interface')) {
          currentClass.endLine = lineNum;
          currentClass = null;
        }
      }
    }

    return { functions, classes, imports, calls, errors };
  }

  private extractJavaMethodName(line: string): string | null {
    // Match method definitions (not declarations)
    const patterns = [
      /(\w+)\s*\([^)]*\)\s*\{/,
      /\w+\s+(\w+)\s*\([^)]*\)\s*\{/,
    ];

    for (const pattern of patterns) {
      const match = line.match(pattern);
      if (match) {
        return match[1];
      }
    }
    return null;
  }

  private extractJavaParameters(line: string): string[] {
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

  private extractJavaReturnType(line: string): string | undefined {
    // Match return type before method name
    const match = line.match(/^(\w+[\w<>,\s]*)\s+\w+\s*\(/);
    return match ? match[1].trim() : undefined;
  }

  getLang(): string {
    return 'Java';
  }

  getExtensions(): string[] {
    return ['.java'];
  }
}
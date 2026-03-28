import { ParseResult } from '../parser/baseParser';
import { GraphData, GraphNode, GraphLink } from './graphRenderer';

export type DiagramType = 'function-call' | 'execution-flow' | 'module-dependency' | 'project-structure';

export interface LayoutOptions {
  diagramType: DiagramType;
  direction?: 'TB' | 'LR'; // Top-Bottom or Left-Right
  nodeSpacing?: number;
  levelSpacing?: number;
}

export class LayoutEngine {
  static generateGraphData(parseResult: ParseResult, options: LayoutOptions): GraphData {
    const { diagramType } = options;

    switch (diagramType) {
      case 'function-call':
        return this.generateFunctionCallGraph(parseResult);
      case 'execution-flow':
        return this.generateExecutionFlowGraph(parseResult);
      case 'module-dependency':
        return this.generateModuleDependencyGraph(parseResult);
      case 'project-structure':
        return this.generateProjectStructureGraph(parseResult);
      default:
        return this.generateFunctionCallGraph(parseResult);
    }
  }

  private static generateFunctionCallGraph(parseResult: ParseResult): GraphData {
    const nodes: GraphNode[] = [];
    const links: GraphLink[] = [];
    const nodeSet = new Set<string>();

    // Add entry node
    const entryNode: GraphNode = {
      id: 'entry',
      name: 'Start',
      type: 'entry',
      level: 0,
    };
    nodes.push(entryNode);
    nodeSet.add('entry');

    // Add function nodes
    parseResult.functions.forEach(func => {
      const node: GraphNode = {
        id: func.id,
        name: func.name,
        type: 'function',
        level: 1,
      };
      nodes.push(node);
      nodeSet.add(func.id);
    });

    // Add class nodes
    parseResult.classes.forEach(cls => {
      const node: GraphNode = {
        id: cls.id,
        name: cls.name,
        type: 'class',
        level: 1,
      };
      nodes.push(node);
      nodeSet.add(cls.id);
    });

    // Add links for function calls
    parseResult.calls.forEach(call => {
      if (nodeSet.has(call.caller) && nodeSet.has(call.callee)) {
        links.push({
          source: call.caller,
          target: call.callee,
          type: 'call',
        });
      }
    });

    // Add links from entry to root functions (functions that are not called by others)
    const calledFunctions = new Set(parseResult.calls.map(call => call.callee));
    parseResult.functions.forEach(func => {
      if (!calledFunctions.has(func.name)) {
        links.push({
          source: 'entry',
          target: func.id,
          type: 'call',
        });
      }
    });

    // Add inheritance links for classes
    parseResult.classes.forEach(cls => {
      if (cls.extends) {
        const parentClass = parseResult.classes.find(c => c.name === cls.extends);
        if (parentClass) {
          links.push({
            source: cls.id,
            target: parentClass.id,
            type: 'extends',
          });
        }
      }
      
      if (cls.implements) {
        cls.implements.forEach(impl => {
          const interfaceClass = parseResult.classes.find(c => c.name === impl);
          if (interfaceClass) {
            links.push({
              source: cls.id,
              target: interfaceClass.id,
              type: 'implements',
            });
          }
        });
      }
    });

    return { nodes, links };
  }

  private static generateExecutionFlowGraph(parseResult: ParseResult): GraphData {
    const nodes: GraphNode[] = [];
    const links: GraphLink[] = [];

    // Create a sequential flow of function calls
    const sortedFunctions = [...parseResult.functions].sort((a, b) => a.startLine - b.startLine);
    
    // Add start node
    nodes.push({
      id: 'start',
      name: 'Start',
      type: 'entry',
      level: 0,
    });

    // Add function nodes in sequence
    sortedFunctions.forEach((func, index) => {
      nodes.push({
        id: func.id,
        name: func.name,
        type: 'function',
        level: index + 1,
      });

      // Link to previous node
      if (index === 0) {
        links.push({
          source: 'start',
          target: func.id,
          type: 'call',
        });
      } else {
        links.push({
          source: sortedFunctions[index - 1].id,
          target: func.id,
          type: 'call',
        });
      }
    });

    // Add end node
    const endNode: GraphNode = {
      id: 'end',
      name: 'End',
      type: 'entry',
      level: sortedFunctions.length + 1,
    };
    nodes.push(endNode);

    if (sortedFunctions.length > 0) {
      links.push({
        source: sortedFunctions[sortedFunctions.length - 1].id,
        target: 'end',
        type: 'call',
      });
    }

    return { nodes, links };
  }

  private static generateModuleDependencyGraph(parseResult: ParseResult): GraphData {
    const nodes: GraphNode[] = [];
    const links: GraphLink[] = [];
    const moduleSet = new Set<string>();

    // Add module nodes from imports
    parseResult.imports.forEach(imp => {
      if (!moduleSet.has(imp.module)) {
        nodes.push({
          id: `module-${imp.module}`,
          name: imp.module.split('/').pop() || imp.module,
          type: 'module',
          level: 1,
        });
        moduleSet.add(imp.module);
      }
    });

    // Add main module node
    const mainModule: GraphNode = {
      id: 'main',
      name: 'Main',
      type: 'module',
      level: 0,
    };
    nodes.push(mainModule);

    // Add dependency links
    parseResult.imports.forEach(imp => {
      links.push({
        source: 'main',
        target: `module-${imp.module}`,
        type: 'import',
      });
    });

    return { nodes, links };
  }

  private static generateProjectStructureGraph(parseResult: ParseResult): GraphData {
    const nodes: GraphNode[] = [];
    const links: GraphLink[] = [];

    // Create a hierarchical structure
    // Root node
    const rootNode: GraphNode = {
      id: 'root',
      name: 'Project',
      type: 'module',
      level: 0,
    };
    nodes.push(rootNode);

    // Group by categories
    const categories = {
      functions: parseResult.functions,
      classes: parseResult.classes,
      imports: parseResult.imports,
    };

    // Add category nodes
    if (categories.functions.length > 0) {
      const funcNode: GraphNode = {
        id: 'category-functions',
        name: 'Functions',
        type: 'module',
        level: 1,
      };
      nodes.push(funcNode);
      links.push({ source: 'root', target: 'category-functions', type: 'import' });

      // Add function nodes under category
      categories.functions.forEach(func => {
        nodes.push({
          id: func.id,
          name: func.name,
          type: 'function',
          level: 2,
        });
        links.push({ source: 'category-functions', target: func.id, type: 'import' });
      });
    }

    if (categories.classes.length > 0) {
      const classNode: GraphNode = {
        id: 'category-classes',
        name: 'Classes',
        type: 'module',
        level: 1,
      };
      nodes.push(classNode);
      links.push({ source: 'root', target: 'category-classes', type: 'import' });

      // Add class nodes under category
      categories.classes.forEach(cls => {
        nodes.push({
          id: cls.id,
          name: cls.name,
          type: 'class',
          level: 2,
        });
        links.push({ source: 'category-classes', target: cls.id, type: 'import' });
      });
    }

    if (categories.imports.length > 0) {
      const importNode: GraphNode = {
        id: 'category-imports',
        name: 'Imports',
        type: 'module',
        level: 1,
      };
      nodes.push(importNode);
      links.push({ source: 'root', target: 'category-imports', type: 'import' });

      // Add import nodes under category
      categories.imports.forEach(imp => {
        const nodeId = `import-${imp.module}`;
        nodes.push({
          id: nodeId,
          name: imp.module.split('/').pop() || imp.module,
          type: 'module',
          level: 2,
        });
        links.push({ source: 'category-imports', target: nodeId, type: 'import' });
      });
    }

    return { nodes, links };
  }

  static getDiagramTypes(): { value: DiagramType; label: string; description: string }[] {
    return [
      {
        value: 'function-call',
        label: 'Function Call Graph',
        description: 'Shows how functions call each other',
      },
      {
        value: 'execution-flow',
        label: 'Execution Flow Diagram',
        description: 'Visual flow from start to end',
      },
      {
        value: 'module-dependency',
        label: 'Module Dependency Graph',
        description: 'Visualize imports between modules',
      },
      {
        value: 'project-structure',
        label: 'Project Structure Map',
        description: 'Hierarchical view of code structure',
      },
    ];
  }
}
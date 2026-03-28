/**
 * Exporter Utility
 * Handles export of diagrams to various formats
 */
export interface ExportOptions {
  format: 'png' | 'svg' | 'json';
  quality?: number;
  backgroundColor?: string;
}

export class Exporter {
  static exportPNG(canvas: HTMLElement, fileName: string = 'diagram.png'): void {
    // Find the SVG element within the canvas
    const svg = canvas.querySelector('svg');
    if (!svg) {
      throw new Error('No SVG element found in canvas');
    }

    // Clone the SVG to avoid modifying the original
    const svgClone = svg.cloneNode(true) as SVGSVGElement;
    
    // Ensure SVG has proper attributes for rendering
    const rect = svg.getBoundingClientRect();
    svgClone.setAttribute('width', `${rect.width}`);
    svgClone.setAttribute('height', `${rect.height}`);
    
    // Add white background
    const serializer = new XMLSerializer();
    let svgData = serializer.serializeToString(svgClone);
    
    // Add background rectangle
    const backgroundRect = `<rect width="100%" height="100%" fill="white"/>`;
    svgData = svgData.replace('>', `>${backgroundRect}`);

    // Convert SVG to PNG
    const canvasElement = document.createElement('canvas');
    const ctx = canvasElement.getContext('2d');
    if (!ctx) {
      throw new Error('Failed to create canvas context');
    }

    const img = new Image();
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    img.onload = () => {
      canvasElement.width = img.width;
      canvasElement.height = img.height;
      ctx.drawImage(img, 0, 0);
      
      // Download the PNG
      const link = document.createElement('a');
      link.download = fileName;
      link.href = canvasElement.toDataURL('image/png');
      link.click();
      
      URL.revokeObjectURL(url);
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      throw new Error('Failed to load SVG for PNG export');
    };

    img.src = url;
  }

  static exportSVG(canvas: HTMLElement, fileName: string = 'diagram.svg'): void {
    const svg = canvas.querySelector('svg');
    if (!svg) {
      throw new Error('No SVG element found in canvas');
    }

    // Clone the SVG
    const svgClone = svg.cloneNode(true) as SVGSVGElement;
    
    // Ensure proper namespace
    svgClone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    
    // Add white background
    const serializer = new XMLSerializer();
    let svgData = serializer.serializeToString(svgClone);
    
    // Add background rectangle if not present
    if (!svgData.includes('<rect width="100%" height="100%" fill="white"/>')) {
      const backgroundRect = `<rect width="100%" height="100%" fill="white"/>`;
      svgData = svgData.replace('>', `>${backgroundRect}`);
    }

    // Create download link
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.download = fileName;
    link.href = url;
    link.click();
    
    URL.revokeObjectURL(url);
  }

  static exportJSON(data: any, fileName: string = 'diagram-data.json'): void {
    const jsonData = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonData], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.download = fileName;
    link.href = url;
    link.click();
    
    URL.revokeObjectURL(url);
  }

  static exportGraphData(parseResult: any, fileName: string = 'graph-data.json'): void {
    const exportData = {
      version: '1.0',
      generatedAt: new Date().toISOString(),
      data: parseResult,
      metadata: {
        functionCount: parseResult.functions?.length || 0,
        classCount: parseResult.classes?.length || 0,
        importCount: parseResult.imports?.length || 0,
        callCount: parseResult.calls?.length || 0,
      },
    };
    
    this.exportJSON(exportData, fileName);
  }

  static async copyToClipboard(text: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      return false;
    }
  }

  static generateMarkdownSummary(parseResult: any, language: string): string {
    const { functions, classes, imports, calls, errors } = parseResult;
    
    const summary = `# Code Visualization Summary

## Overview
- **Language**: ${language}
- **Functions**: ${functions?.length || 0}
- **Classes**: ${classes?.length || 0}
- **Imports**: ${imports?.length || 0}
- **Function Calls**: ${calls?.length || 0}
- **Errors**: ${errors?.length || 0}

## Functions
${(functions || []).map((func: any) => `- \`${func.name}\` (${func.parameters?.length || 0} parameters)`).join('\n')}

## Classes
${(classes || []).map((cls: any) => `- \`${cls.name}\` (${cls.methods?.length || 0} methods)`).join('\n')}

## Imports
${(imports || []).map((imp: any) => `- \`${imp.module}\``).join('\n')}

## Function Calls
${(calls || []).map((call: any) => `- \`${call.caller}\` → \`${call.callee}\``).join('\n')}
`;

    return summary;
  }

  static downloadTextFile(content: string, fileName: string, mimeType: string = 'text/plain'): void {
    const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.download = fileName;
    link.href = url;
    link.click();
    
    URL.revokeObjectURL(url);
  }
}
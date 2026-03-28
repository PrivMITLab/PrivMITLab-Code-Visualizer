import * as d3 from 'd3';

export interface GraphNode extends d3.SimulationNodeDatum {
  id: string;
  name: string;
  type: 'function' | 'class' | 'module' | 'entry' | 'call';
  level: number;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
  color?: string;
}

export interface GraphLink extends d3.SimulationLinkDatum<GraphNode> {
  source: string | GraphNode;
  target: string | GraphNode;
  type: 'call' | 'import' | 'extends' | 'implements';
}

export interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}

export class GraphRenderer {
  private svg: d3.Selection<SVGSVGElement, unknown, null, undefined>;
  private g: d3.Selection<SVGGElement, unknown, null, undefined>;
  private simulation: d3.Simulation<GraphNode, GraphLink>;
  private zoom: d3.ZoomBehavior<Element, unknown>;
  private width: number;
  private height: number;
  private nodeSelection: d3.Selection<SVGCircleElement, GraphNode, SVGGElement, unknown> | null = null;
  private linkSelection: d3.Selection<SVGLineElement, GraphLink, SVGGElement, unknown> | null = null;
  private labelSelection: d3.Selection<SVGTextElement, GraphNode, SVGGElement, unknown> | null = null;

  constructor(container: HTMLElement) {
    this.width = container.clientWidth;
    this.height = container.clientHeight;

    // Create SVG
    this.svg = d3.select(container)
      .append('svg')
      .attr('width', this.width)
      .attr('height', this.height)
      .attr('class', 'w-full h-full');

    // Create main group for zoom/pan
    this.g = this.svg.append('g');

    // Create zoom behavior
    this.zoom = d3.zoom()
      .scaleExtent([0.1, 4])
      .on('zoom', (event) => {
        this.g.attr('transform', event.transform);
      });

    this.svg.call(this.zoom as any);

    // Create force simulation
    this.simulation = d3.forceSimulation<GraphNode>()
      .force('link', d3.forceLink<GraphNode, GraphLink>().id((d: any) => d.id).distance(100))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(this.width / 2, this.height / 2))
      .force('collision', d3.forceCollide().radius(50));

    // Handle resize
    window.addEventListener('resize', () => this.handleResize());
  }

  render(data: GraphData) {
    // Clear previous render
    this.g.selectAll('*').remove();

    // Create links
    this.linkSelection = this.g.append('g')
      .selectAll('line')
      .data(data.links)
      .enter().append('line')
      .attr('stroke', d => this.getLinkColor(d.type))
      .attr('stroke-width', d => d.type === 'call' ? 2 : 1)
      .attr('stroke-opacity', 0.6);

    // Create nodes
    this.nodeSelection = this.g.append('g')
      .selectAll('circle')
      .data(data.nodes)
      .enter().append('circle')
      .attr('r', d => this.getNodeRadius(d.type))
      .attr('fill', d => d.color || this.getNodeColor(d.type))
      .attr('stroke', '#fff')
      .attr('stroke-width', 2)
      .call(this.drag() as any)
      .on('mouseover', (event, d) => this.showTooltip(event, d))
      .on('mouseout', () => this.hideTooltip());

    // Create labels
    this.labelSelection = this.g.append('g')
      .selectAll('text')
      .data(data.nodes)
      .enter().append('text')
      .text(d => d.name)
      .attr('font-size', '10px')
      .attr('text-anchor', 'middle')
      .attr('dy', '.35em')
      .attr('fill', '#1f2937')
      .attr('pointer-events', 'none');

    // Update simulation
    this.simulation.nodes(data.nodes);
    (this.simulation.force('link') as d3.ForceLink<GraphNode, GraphLink>).links(data.links);
    this.simulation.alpha(1).restart();

    // Update positions on tick
    this.simulation.on('tick', () => {
      if (this.linkSelection) {
        this.linkSelection
          .attr('x1', d => (d.source as GraphNode).x || 0)
          .attr('y1', d => (d.source as GraphNode).y || 0)
          .attr('x2', d => (d.target as GraphNode).x || 0)
          .attr('y2', d => (d.target as GraphNode).y || 0);
      }

      if (this.nodeSelection) {
        this.nodeSelection
          .attr('cx', d => d.x || 0)
          .attr('cy', d => d.y || 0);
      }

      if (this.labelSelection) {
        this.labelSelection
          .attr('x', d => d.x || 0)
          .attr('y', d => d.y || 0);
      }
    });
  }

  search(query: string) {
    if (!this.nodeSelection || !this.labelSelection) return;

    const lowerQuery = query.toLowerCase();
    
    this.nodeSelection
      .attr('stroke-width', d => d.name.toLowerCase().includes(lowerQuery) ? 4 : 2)
      .attr('stroke', d => d.name.toLowerCase().includes(lowerQuery) ? '#f59e0b' : '#fff');

    this.labelSelection
      .attr('font-weight', d => d.name.toLowerCase().includes(lowerQuery) ? 'bold' : 'normal');
  }

  clearSearch() {
    if (!this.nodeSelection || !this.labelSelection) return;

    this.nodeSelection
      .attr('stroke-width', 2)
      .attr('stroke', '#fff');

    this.labelSelection
      .attr('font-weight', 'normal');
  }

  destroy() {
    this.simulation.stop();
    this.svg.remove();
    window.removeEventListener('resize', () => this.handleResize());
  }

  private drag() {
    const dragstarted = (event: d3.D3DragEvent<SVGCircleElement, GraphNode, GraphNode>, d: GraphNode) => {
      if (!event.active) this.simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    };

    const dragged = (event: d3.D3DragEvent<SVGCircleElement, GraphNode, GraphNode>, d: GraphNode) => {
      d.fx = event.x;
      d.fy = event.y;
    };

    const dragended = (event: d3.D3DragEvent<SVGCircleElement, GraphNode, GraphNode>, d: GraphNode) => {
      if (!event.active) this.simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    };

    return d3.drag<SVGCircleElement, GraphNode>()
      .on('start', dragstarted)
      .on('drag', dragged)
      .on('end', dragended);
  }

  private showTooltip(event: any, d: GraphNode) {
    d3.select('body').append('div')
      .attr('class', 'tooltip')
      .style('position', 'fixed')
      .style('background', 'rgba(0, 0, 0, 0.8)')
      .style('color', 'white')
      .style('padding', '8px')
      .style('border-radius', '4px')
      .style('font-size', '12px')
      .style('pointer-events', 'none')
      .style('z-index', '1000')
      .style('left', (event.clientX + 10) + 'px')
      .style('top', (event.clientY - 10) + 'px')
      .html(`<strong>${d.name}</strong><br/>Type: ${d.type}`);
  }

  private hideTooltip() {
    d3.selectAll('.tooltip').remove();
  }

  private getNodeColor(type: string): string {
    const colors = {
      function: '#3b82f6',  // blue
      class: '#10b981',     // green
      module: '#f59e0b',    // amber
      entry: '#ef4444',     // red
      call: '#8b5cf6',      // purple
    };
    return colors[type as keyof typeof colors] || '#6b7280';
  }

  private getNodeRadius(type: string): number {
    const radii = {
      function: 20,
      class: 25,
      module: 22,
      entry: 18,
      call: 15,
    };
    return radii[type as keyof typeof radii] || 20;
  }

  private getLinkColor(type: string): string {
    const colors = {
      call: '#6b7280',      // gray
      import: '#f59e0b',    // amber
      extends: '#10b981',   // green
      implements: '#3b82f6', // blue
    };
    return colors[type as keyof typeof colors] || '#6b7280';
  }

  private handleResize() {
    const container = this.svg.node()?.parentElement;
    if (!container) return;

    this.width = container.clientWidth;
    this.height = container.clientHeight;

    this.svg
      .attr('width', this.width)
      .attr('height', this.height);

    this.simulation.force('center', d3.forceCenter(this.width / 2, this.height / 2));
    this.simulation.alpha(0.3).restart();
  }
}
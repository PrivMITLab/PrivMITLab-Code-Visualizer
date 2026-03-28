# PrivMITLab Code Visualizer

> **Build Open. Stay Private.**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Vercel](https://vercelbadge.vercel.app/api/privmitlab/code-visualizer)](https://vercel.com)

Transform source code into interactive visual diagrams with this privacy-first, fully client-side code visualization tool.

![PrivMITLab Code Visualizer](https://img.shields.io/badge/PrivMITLab-Code%20Visualizer-blue)

## 🎯 Features

### Core Functionality
- **🔒 Privacy-First**: All processing happens locally in your browser
- **📊 Multiple Diagram Types**: Function Call Graphs, Execution Flow, Module Dependencies, Project Structure
- **🎯 Interactive Visualizations**: Zoom, pan, drag nodes, hover tooltips
- **📤 Export Options**: PNG, SVG, and JSON export
- **🔍 Search & Highlight**: Find and highlight nodes in diagrams
- **📱 Responsive Design**: Works on desktop, tablet, and large screens

### Supported Languages
- **JavaScript** (.js, .jsx)
- **TypeScript** (.ts, .tsx)
- **Python** (.py)
- **Java** (.java)
- **C++** (.cpp, .cc, .cxx, .h, .hpp, .c)
- **Go** (.go)

### Input Methods
1. **Paste Code**: Directly paste source code into the editor
2. **Upload File**: Click to upload source files
3. **Drag & Drop**: Drag files directly into the editor

## 🚀 Quick Start

### Deploy on Vercel (Recommended)

Click the button below to deploy instantly:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/PrivMITLab/code-visualizer)

### Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/PrivMITLab/code-visualizer.git
   cd code-visualizer
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   ```

## 📖 Usage

### 1. Add Your Code
- **Paste**: Copy and paste code directly into the editor
- **Upload**: Click "Upload File" and select a source file
- **Drag & Drop**: Drag a file from your computer into the editor area

### 2. Visualize
The tool automatically parses your code and generates visual diagrams. Choose from:
- **Function Call Graph**: See how functions call each other
- **Execution Flow**: Visual flow from start to end
- **Module Dependency**: Visualize imports between modules
- **Project Structure**: Hierarchical view of code structure

### 3. Interact
- **Zoom**: Use mouse wheel or touch gestures
- **Pan**: Click and drag the canvas
- **Move Nodes**: Drag individual nodes to rearrange
- **Search**: Use the search box to find and highlight nodes
- **Tooltips**: Hover over nodes for details

### 4. Export
- **PNG**: Download as high-quality PNG image
- **SVG**: Download as scalable vector graphic
- **JSON**: Export raw graph data for further analysis

## 🏗️ Architecture

### Tech Stack
- **Frontend**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS 4
- **Visualization**: D3.js (local package, no CDN)
- **Build**: Vite with single-file output for Vercel

### Project Structure
```
privmitlab-code-visualizer/
├── src/
│   ├── components/          # React components
│   │   └── CodeEditor.tsx
│   ├── parser/              # Language parsers
│   │   ├── baseParser.ts
│   │   ├── jsParser.ts
│   │   ├── pythonParser.ts
│   │   ├── cppParser.ts
│   │   ├── javaParser.ts
│   │   ├── goParser.ts
│   │   └── parserFactory.ts
│   ├── visualizer/          # Graph rendering
│   │   ├── graphRenderer.ts
│   │   └── layoutEngine.ts
│   ├── utils/               # Utilities
│   │   ├── fileLoader.ts
│   │   ├── exporter.ts
│   │   └── cn.ts
│   ├── App.tsx              # Main application
│   └── main.tsx            # Entry point
├── index.html              # HTML template
├── package.json
├── vite.config.ts
└── README.md
```

## 🔧 Parser Engine

The parser engine extracts:
- **Functions**: Name, parameters, return type, body, calls
- **Classes**: Name, methods, inheritance, interfaces
- **Imports**: Modules, imported names
- **Calls**: Function call relationships

### Language Support

Each parser handles language-specific syntax:
- **JavaScript/TypeScript**: ES6+, classes, imports, async/await
- **Python**: Functions, classes, imports, decorators
- **Java**: Classes, methods, imports, inheritance
- **C++**: Functions, classes, includes, templates
- **Go**: Functions, structs, imports, methods

## 🎨 Diagram Types

### 1. Function Call Graph
Shows the hierarchy of function calls:
```
main()
├─ initialize()
├─ processData()
│  ├─ validate()
│  └─ transform()
└─ cleanup()
```

### 2. Execution Flow Diagram
Sequential flow from start to finish:
```
Start → Load Config → Connect DB → Start Server → End
```

### 3. Module Dependency Graph
Visualizes import relationships between modules:
```
app.js
├─ auth.js
├─ database.js
└─ utils.js
```

### 4. Project Structure Map
Hierarchical view of code organization:
```
project-root
├─ functions (5)
├─ classes (2)
└─ imports (3)
```

## 🔒 Privacy & Security

**Your code never leaves your browser.**

- ✅ Fully client-side processing
- ✅ No server uploads
- ✅ No data collection
- ✅ No tracking
- ✅ Works offline after load
- ✅ Open source for transparency

## 📦 Export Formats

### PNG Export
- High-quality raster images
- White background for presentations
- Maintains visual styling

### SVG Export
- Scalable vector graphics
- Perfect for documentation
- Editable in design tools

### JSON Export
- Raw graph data structure
- Nodes and links with metadata
- Import into other tools

## 🎯 Performance

### Optimizations
- **Incremental Rendering**: Only re-render changed parts
- **Efficient Parsing**: Stream-based code analysis
- **Memory Management**: Proper cleanup of graph objects
- **Responsive UI**: Non-blocking operations

### Large File Support
- Handles files up to 10MB
- Progressive loading indicators
- Efficient graph layout algorithms
- Zoom/pan for navigation

## 🌐 Browser Support

- **Chrome**: 90+
- **Firefox**: 88+
- **Safari**: 14+
- **Edge**: 90+

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🌟 Acknowledgments

- Built with [D3.js](https://d3js.org/) for visualization
- [Vite](https://vitejs.dev/) for fast development
- [Tailwind CSS](https://tailwindcss.com/) for styling
- [React](https://react.dev/) for UI components

## 📞 Support

- **GitHub Issues**: [Report bugs](https://github.com/PrivMITLab/code-visualizer/issues)
- **Discussions**: [Ask questions](https://github.com/PrivMITLab/code-visualizer/discussions)
- **Documentation**: [Wiki](https://github.com/PrivMITLab/code-visualizer/wiki)

---

**PrivMITLab** - Build Open. Stay Private.

[GitHub](https://github.com/PrivMITLab) • [Website](https://privmitlab.com) • [Twitter](https://twitter.com/privmitlab)

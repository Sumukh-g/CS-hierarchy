# Computer Science Hierarchy — Interactive Force-Directed Graph

An interactive visualization of the Computer Science discipline hierarchy using React, D3.js force simulation, and Framer Motion animations.

## Features

- **Interactive Force-Directed Graph**: Hundreds of nodes covering major branches of Computer Science
- **Automatic Tree-to-Graph Flattening**: Converts hierarchical data into a connected graph
- **Cross-Disciplinary Links**: Hand-curated connections between related fields (e.g., Cryptography → Security)
- **Interactive Controls**: Pan, zoom, drag nodes, zoom-to-fit functionality
- **Live Search**: Search for specific topics and focus on them
- **Animated Detail Cards**: Click nodes to see details with smooth animations
- **Color-Coded Groups**: Different colors for different CS disciplines

## Quick Start

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start Development Server**:
   ```bash
   npm run dev
   ```

3. **Open in Browser**:
   Navigate to `http://localhost:5173/`

## Usage

- **Pan**: Click and drag on empty space
- **Zoom**: Use mouse wheel or pinch gestures
- **Search**: Use the search bar in the top-left to find specific topics
- **Node Details**: Click on any node to see detailed information
- **Cross-Links**: Red links show cross-disciplinary connections

## Technology Stack

- **React 18**: Modern React with hooks
- **react-force-graph-2d**: D3.js force simulation for 2D graphs
- **Framer Motion**: Smooth animations and transitions
- **Tailwind CSS**: Utility-first CSS framework
- **Vite**: Fast build tool and dev server

## Project Structure

```
src/
├── App.jsx              # Main application component
├── ComputerScienceGraph.jsx  # The interactive graph component
├── main.jsx             # React entry point
└── index.css            # Global styles with Tailwind
```

## Customization

The graph data is defined in the `hierarchy` object within `ComputerScienceGraph.jsx`. You can:

- Add new CS disciplines and sub-disciplines
- Modify cross-disciplinary connections in the `crossEdges` array
- Adjust colors in the `palette` array
- Customize node styling in the `paintNode` function

## Build for Production

```bash
npm run build
```

This will create optimized production files in the `dist/` directory.

## License

This project is open source and available under the MIT License. 
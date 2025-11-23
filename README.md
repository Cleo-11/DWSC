# DWSC Graph Visualizer 🚀

A fully interactive web application for analyzing and visualizing **Dynamic Weighted Strong Connectivity (DWSC)** in graph networks using the DWSC algorithm. Built with **React**, **TypeScript**, **Vite**, **D3.js**, and **TailwindCSS**.

## 📋 Features

### 🎯 Core Functionality
- **Upload Custom Datasets**: Load any DWSC-compatible JSON dataset
- **Adjustable Policy Parameters**: 
  - Max Distance filtering
  - Min Demand threshold
  - Top-K edges per airport
- **Client-Side Algorithm Execution**: Run DWSC algorithm entirely in browser
- **Multiple Visualizations**:
  - Force-directed feasible graph
  - SCC metrics table
  - Score ranking bar chart
  - Condensation DAG visualization

### 🎨 Interactive Visualizations
- **Force-Directed Graph**:
  - Draggable nodes
  - Zoom and pan support
  - SCC color coding
  - Hover tooltips with node information
  - Edge utility indicators

- **Condensation DAG**:
  - Visual representation of SCC relationships
  - Sized nodes based on component size
  - Interactive tooltips
  - Force-directed layout

- **SCC Analytics**:
  - Comprehensive metrics table
  - Score ranking visualization
  - Highlight best-performing components

## 🛠️ Tech Stack

- **Frontend Framework**: React 18
- **Language**: TypeScript 5
- **Build Tool**: Vite 5
- **Visualization**: D3.js 7
- **Styling**: TailwindCSS 3
- **Algorithm**: Pure TypeScript implementation (no dependencies)

## 📁 Project Structure

```
dwsc-visualizer/
│
├── src/
│   ├── dwsc.ts                      # Core DWSC algorithm
│   ├── App.tsx                      # Main application component
│   ├── main.tsx                     # Application entry point
│   ├── index.css                    # Global styles
│   │
│   └── components/
│       ├── UploadPanel.tsx          # Dataset upload interface
│       ├── PolicyControls.tsx       # Policy parameter controls
│       ├── GraphView.tsx            # Feasible graph visualization
│       ├── SccTable.tsx             # SCC metrics table
│       ├── CondensationView.tsx     # Condensation DAG view
│       ├── ScoreRanking.tsx         # Score ranking visualization
│       └── utils/
│           └── d3Helpers.ts         # D3 visualization helpers
│
├── public/
│   └── india60_dwsc.json           # Example dataset (60 Indian airports)
│
├── index.html                       # HTML entry point
├── package.json                     # Dependencies and scripts
├── tsconfig.json                    # TypeScript configuration
├── vite.config.ts                   # Vite configuration
├── tailwind.config.js               # TailwindCSS configuration
└── postcss.config.js                # PostCSS configuration
```

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ and npm (or yarn/pnpm)

### Installation

1. **Clone or navigate to the project directory**:
   ```bash
   cd "c:\Users\cleon\Desktop\DWSC algo"
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start development server**:
   ```bash
   npm run dev
   ```

4. **Open your browser** and navigate to `http://localhost:3000`

### Building for Production

```bash
npm run build
```

The production-ready files will be in the `dist/` folder.

### Preview Production Build

```bash
npm run preview
```

## 📊 Dataset Format

Your JSON dataset should follow this schema:

```json
{
  "nodes": [
    {
      "id": "DEL",
      "label": "Delhi"
    },
    {
      "id": "BOM",
      "label": "Mumbai"
    }
  ],
  "edges": [
    {
      "source": "DEL",
      "target": "BOM",
      "distance": 1150,
      "demand": 0.85,
      "revenue": 12000,
      "cost": 8000,
      "cancelRate": 0.05,
      "co2": 250
    }
  ]
}
```

### Field Descriptions

#### Node Fields
- `id` (required): Unique identifier (e.g., airport code)
- `label` (optional): Human-readable name

#### Edge Fields
- `source` (required): Source node ID
- `target` (required): Target node ID
- `distance` (optional): Distance in kilometers
- `demand` (optional): Demand value between 0-1
- `revenue` (optional): Revenue per flight
- `cost` (optional): Cost per flight
- `cancelRate` (optional): Cancellation rate between 0-1
- `co2` (optional): CO2 emissions (relative units)

## 🎯 How to Use

### 1. Load Data
- Click "**Load Example Dataset**" to use the included India 60 airports dataset
- Or click "**Choose File**" to upload your own JSON dataset

### 2. Adjust Policy Parameters
- **Max Distance**: Filter out edges longer than this value (km)
- **Min Demand**: Filter out edges with demand below this threshold (0-1)
- **Top K Per Airport**: Keep only the top-K highest utility edges per source node (0 = keep all)

### 3. Run Algorithm
- Click "**Run DWSC Algorithm**" to execute the analysis
- The algorithm runs client-side in your browser

### 4. Explore Results
- **Summary Statistics**: View at-a-glance metrics
- **Feasible Graph**: Interact with the force-directed visualization
  - Drag nodes to rearrange
  - Zoom and pan
  - Hover for details
- **Score Ranking**: See which SCCs perform best
- **Metrics Table**: Detailed component analysis
- **Condensation DAG**: Understand SCC relationships

## 🧮 DWSC Algorithm Overview

The DWSC algorithm analyzes graph networks through these steps:

1. **Feasible Graph Construction**:
   - Filter edges by distance and demand thresholds
   - Compute utility scores for each edge
   - Optionally keep only top-K edges per source

2. **Strong Component Detection**:
   - Use Kosaraju's algorithm to find SCCs
   - Identify strongly connected sub-networks

3. **Metrics Calculation**:
   - Compute density, cycles, average metrics per SCC
   - Calculate resilience score based on:
     - Network density
     - Cycle count
     - Profit margins
     - Reliability
     - Sustainability (CO2)
     - Network size

4. **Condensation DAG**:
   - Build directed acyclic graph of SCC relationships
   - Identify inter-component dependencies

## 🎨 Customization Ideas

### Visual Enhancements
- **Dark Mode**: Add theme toggle for dark/light modes
- **Heatmap Edges**: Color edges by utility value
- **Node Click Popups**: Show detailed metrics on click
- **Export Functionality**: Download results as JSON/CSV
- **Animation Controls**: Adjust force simulation parameters

### Algorithm Extensions
- **Custom Weight Tuning**: UI for adjusting utility weights
- **Multiple Policy Presets**: Save/load different configurations
- **Comparative Analysis**: Compare results across different policies
- **Real-time Updates**: Re-run algorithm on parameter change

## 📦 Dependencies

### Core Dependencies
```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "d3": "^7.8.5",
  "d3-dag": "^1.1.0"
}
```

### Dev Dependencies
```json
{
  "@vitejs/plugin-react": "^4.2.1",
  "typescript": "^5.2.2",
  "vite": "^5.0.8",
  "tailwindcss": "^3.3.6",
  "autoprefixer": "^10.4.16",
  "postcss": "^8.4.32"
}
```

## 🐛 Troubleshooting

### Module Not Found Errors
If you see TypeScript errors about missing modules before installing:
```bash
npm install
```

### Build Errors
Clear cache and reinstall:
```bash
rm -rf node_modules package-lock.json
npm install
```

### Visualization Not Rendering
- Check browser console for errors
- Ensure dataset is valid JSON
- Try the example dataset first

## 📝 License

This project is provided as-is for educational and research purposes.

## 🤝 Contributing

This is a standalone educational project. Feel free to fork and customize for your needs.

## 📧 Support

For issues or questions:
1. Check the dataset format matches the schema
2. Verify all dependencies are installed
3. Check browser console for error messages

## 🌟 Acknowledgments

- Built with React, TypeScript, Vite, and D3.js
- DWSC algorithm implementation by the original research team
- Example dataset: India 60 airports network

---

**Enjoy exploring graph connectivity with DWSC! 🎉**

# Jupyter Cell Bypass Extension

A VS Code extension that allows you to easily bypass/skip Jupyter notebook cells from execution with a simple right-click context menu.

## Features

- **Right-click to bypass**: Right-click on any Jupyter notebook cell and select "Bypass Cell" to skip it during execution
- **Visual indicators**: Bypassed cells are visually highlighted with reduced opacity
- **Status bar indicator**: Shows the number of bypassed cells in the current notebook
- **Toggle functionality**: Easily toggle bypass status on/off for any cell
- **Clear all bypasses**: Remove all bypasses from the current notebook at once
- **Persistent state**: Bypass status is saved and restored when reopening notebooks

## Usage

1. Open a Jupyter notebook in VS Code
2. Right-click on any cell you want to skip
3. Select "Bypass Cell" from the context menu
4. The cell will be marked as bypassed and visually indicated
5. To remove the bypass, right-click and select "Remove Bypass"

## Commands

- `Jupyter Cell Bypass: Toggle Cell Bypass` - Toggle bypass status for the selected cell
- `Jupyter Cell Bypass: Bypass Cell` - Mark the selected cell as bypassed
- `Jupyter Cell Bypass: Remove Bypass` - Remove bypass from the selected cell
- `Jupyter Cell Bypass: Clear All Cell Bypasses` - Remove all bypasses from the current notebook

## Configuration

- `jupyter-cell-bypass.showBypassedCellIndicator`: Show visual indicator for bypassed cells (default: true)
- `jupyter-cell-bypass.bypassedCellOpacity`: Opacity level for bypassed cells (default: 0.5)

## Installation

### From VSIX (Recommended for local use)

1. Download the `.vsix` file
2. Open VS Code
3. Go to Extensions view (Ctrl+Shift+X)
4. Click the "..." menu and select "Install from VSIX..."
5. Select the downloaded `.vsix` file

### From Source

1. Clone this repository
2. Run `npm install` to install dependencies
3. Run `npm run compile` to build the extension
4. Press F5 to open a new Extension Development Host window

## Requirements

- VS Code 1.74.0 or higher
- Jupyter extension for VS Code

## Known Issues

- Cell bypass status is based on cell metadata and may not persist across certain cell operations
- The extension currently shows warnings when bypassed cells are executed but doesn't prevent execution

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - see LICENSE file for details

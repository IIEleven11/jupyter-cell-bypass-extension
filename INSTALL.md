# Quick Installation Guide

## Install the Extension

1. **Install the VSIX file:**
   ```bash
   code --install-extension jupyter-cell-bypass-1.0.0.vsix
   ```

   Or manually:
   - Open VS Code
   - Go to Extensions view (Ctrl+Shift+X)
   - Click the "..." menu and select "Install from VSIX..."
   - Select the `jupyter-cell-bypass-1.0.0.vsix` file

2. **Reload VS Code** to activate the extension

## How to Use

1. **Open a Jupyter notebook** in VS Code
2. **Right-click on any cell** you want to skip
3. **Select "Bypass Cell"** from the context menu
4. The cell will be marked as bypassed and show in the status bar
5. To remove bypass: right-click and select "Remove Bypass"

## Features

- ✅ Right-click context menu to bypass cells
- ✅ Visual status bar indicator showing number of bypassed cells  
- ✅ Toggle bypass on/off easily
- ✅ Clear all bypasses at once
- ✅ Persistent bypass state (saved between sessions)

## Commands Available

- **Toggle Cell Bypass** - Toggle bypass for selected cell
- **Bypass Cell** - Mark cell as bypassed
- **Remove Bypass** - Remove bypass from cell  
- **Clear All Cell Bypasses** - Clear all bypasses in notebook

The extension will help you skip cells during development and testing without having to comment/uncomment code!

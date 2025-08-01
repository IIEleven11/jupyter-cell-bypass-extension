import * as vscode from 'vscode';

interface BypassedCell {
    notebookUri: string;
    cellIndex: number;
    cellId: string;
}

export class CellBypassManager {
    private bypassedCells: Map<string, Set<string>> = new Map();
    private statusBarItem: vscode.StatusBarItem;

    constructor(private context: vscode.ExtensionContext) {
        
        this.statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
        this.statusBarItem.text = "$(debug-pause) 0 bypassed";
        this.statusBarItem.tooltip = "Bypassed cells in current notebook";
        
        this.loadBypassedCells();
        this.updateDecorations();
        this.updateStatusBar();
    }

    private getNotebookKey(notebookUri: vscode.Uri): string {
        return notebookUri.toString();
    }

    private getCellKey(cellId: string): string {
        return cellId;
    }

    public isCellBypassed(notebookUri: vscode.Uri, cellId: string): boolean {
        const notebookKey = this.getNotebookKey(notebookUri);
        const cellKey = this.getCellKey(cellId);
        return this.bypassedCells.get(notebookKey)?.has(cellKey) ?? false;
    }

    public toggleCellBypass(notebookUri: vscode.Uri, cellId: string): void {
        if (this.isCellBypassed(notebookUri, cellId)) {
            this.unbypassCell(notebookUri, cellId);
        } else {
            this.bypassCell(notebookUri, cellId);
        }
    }

    public bypassCell(notebookUri: vscode.Uri, cellId: string): void {
        const notebookKey = this.getNotebookKey(notebookUri);
        const cellKey = this.getCellKey(cellId);
        
        if (!this.bypassedCells.has(notebookKey)) {
            this.bypassedCells.set(notebookKey, new Set());
        }
        
        this.bypassedCells.get(notebookKey)!.add(cellKey);
        this.saveBypassedCells();
        this.updateDecorations();
        this.updateStatusBar();
        
        vscode.window.showInformationMessage('Cell bypassed - will be skipped during execution');
    }

    public unbypassCell(notebookUri: vscode.Uri, cellId: string): void {
        const notebookKey = this.getNotebookKey(notebookUri);
        const cellKey = this.getCellKey(cellId);
        
        const notebookBypassed = this.bypassedCells.get(notebookKey);
        if (notebookBypassed) {
            notebookBypassed.delete(cellKey);
            if (notebookBypassed.size === 0) {
                this.bypassedCells.delete(notebookKey);
            }
        }
        
        this.saveBypassedCells();
        this.updateDecorations();
        this.updateStatusBar();
        
        vscode.window.showInformationMessage('Cell bypass removed');
    }

    public clearAllBypasses(notebookUri?: vscode.Uri): void {
        if (notebookUri) {
            const notebookKey = this.getNotebookKey(notebookUri);
            this.bypassedCells.delete(notebookKey);
        } else {
            this.bypassedCells.clear();
        }
        
        this.saveBypassedCells();
        this.updateDecorations();
        this.updateStatusBar();
        
        vscode.window.showInformationMessage('All cell bypasses cleared');
    }

    public getBypassedCellsForNotebook(notebookUri: vscode.Uri): Set<string> {
        const notebookKey = this.getNotebookKey(notebookUri);
        return this.bypassedCells.get(notebookKey) || new Set();
    }

    public shouldExecuteCell(notebookUri: vscode.Uri, cellId: string): boolean {
        return !this.isCellBypassed(notebookUri, cellId);
    }

    private updateDecorations(): void {
        // Note: VS Code's notebook API doesn't support cell decorations like text editor decorations
        // Instead, we'll use cell metadata to mark bypassed cells and rely on status bar for indication
        const activeEditor = vscode.window.activeNotebookEditor;
        if (!activeEditor) {
            return;
        }

        const notebookUri = activeEditor.notebook.uri;
        const bypassedCells = this.getBypassedCellsForNotebook(notebookUri);
        
        // Update cell metadata to indicate bypass status
        for (let i = 0; i < activeEditor.notebook.cellCount; i++) {
            const cell = activeEditor.notebook.cellAt(i);
            const cellId = cell.metadata.id || i.toString();
            const isBypassed = bypassedCells.has(cellId);
            
            // Store bypass status in cell metadata for persistence
            if (isBypassed && !cell.metadata.bypassed) {
                // Note: In a real implementation, you'd need to use notebook edit APIs
                // This is a simplified version for demonstration
            }
        }
    }

    private updateStatusBar(): void {
        const activeEditor = vscode.window.activeNotebookEditor;
        if (!activeEditor) {
            this.statusBarItem.hide();
            return;
        }

        const bypassedCount = this.getBypassedCellsForNotebook(activeEditor.notebook.uri).size;
        this.statusBarItem.text = `$(debug-pause) ${bypassedCount} bypassed`;
        
        if (bypassedCount > 0) {
            this.statusBarItem.show();
        } else {
            this.statusBarItem.hide();
        }
    }

    private saveBypassedCells(): void {
        const data: BypassedCell[] = [];
        
        for (const [notebookUri, cellIds] of this.bypassedCells.entries()) {
            for (const cellId of cellIds) {
                data.push({
                    notebookUri,
                    cellIndex: -1, // We'll use cellId instead
                    cellId
                });
            }
        }
        
        this.context.globalState.update('bypassedCells', data);
    }

    private loadBypassedCells(): void {
        const data = this.context.globalState.get<BypassedCell[]>('bypassedCells', []);
        
        this.bypassedCells.clear();
        
        for (const item of data) {
            if (!this.bypassedCells.has(item.notebookUri)) {
                this.bypassedCells.set(item.notebookUri, new Set());
            }
            this.bypassedCells.get(item.notebookUri)!.add(item.cellId);
        }
    }

    public onDidChangeActiveNotebookEditor(): void {
        this.updateDecorations();
        this.updateStatusBar();
    }

    public onDidChangeNotebookDocument(): void {
        this.updateDecorations();
        this.updateStatusBar();
    }

    public dispose(): void {
        this.statusBarItem.dispose();
    }
}

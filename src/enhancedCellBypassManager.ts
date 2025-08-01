import * as vscode from 'vscode';

/**
 * Enhanced Cell Bypass Manager with execution prevention
 */
export class EnhancedCellBypassManager {
    private bypassedCells: Map<string, Set<string>> = new Map();
    private statusBarItem: vscode.StatusBarItem;
    private executionInterceptor: vscode.Disposable | undefined;

    constructor(private context: vscode.ExtensionContext) {
        this.statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
        this.statusBarItem.text = "$(debug-pause) 0 bypassed";
        this.statusBarItem.tooltip = "Bypassed cells in current notebook";
        
        this.loadBypassedCells();
        this.setupExecutionInterception();
        this.updateStatusBar();
    }

    private setupExecutionInterception(): void {
        // Hook into notebook execution events
        this.executionInterceptor = vscode.notebooks.onDidChangeNotebookDocument((event) => {
            // Check if any cells are being executed that should be bypassed
            for (const change of event.contentChanges) {
                // Monitor cell changes that might indicate execution
                this.checkForBypassedExecution(event.notebook);
            }
        });
    }

    private async checkForBypassedExecution(notebook: vscode.NotebookDocument): Promise<void> {
        const bypassedCells = this.getBypassedCellsForNotebook(notebook.uri);
        
        for (let i = 0; i < notebook.cellCount; i++) {
            const cell = notebook.cellAt(i);
            const cellId = cell.metadata.id || i.toString();
            
            if (bypassedCells.has(cellId) && cell.executionSummary?.executionOrder) {
                // This cell was bypassed but executed - show warning
                const action = await vscode.window.showWarningMessage(
                    `Bypassed cell was executed! Do you want to clear the bypass?`,
                    'Clear Bypass',
                    'Keep Bypass',
                    'Don\'t warn again'
                );
                
                if (action === 'Clear Bypass') {
                    this.unbypassCell(notebook.uri, cellId);
                } else if (action === 'Don\'t warn again') {
                    // Could add a setting to disable warnings
                    break;
                }
            }
        }
    }

    // ... rest of the methods remain the same as the original CellBypassManager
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

    private updateStatusBar(): void {
        const activeEditor = vscode.window.activeNotebookEditor;
        if (!activeEditor) {
            this.statusBarItem.hide();
            return;
        }

        const bypassedCount = this.getBypassedCellsForNotebook(activeEditor.notebook.uri).size;
        this.statusBarItem.text = `$(debug-pause) ${bypassedCount} bypassed`;
        this.statusBarItem.command = 'jupyter-cell-bypass.clearAllBypasses';
        
        if (bypassedCount > 0) {
            this.statusBarItem.show();
        } else {
            this.statusBarItem.hide();
        }
    }

    private saveBypassedCells(): void {
        interface BypassedCell {
            notebookUri: string;
            cellIndex: number;
            cellId: string;
        }

        const data: BypassedCell[] = [];
        
        for (const [notebookUri, cellIds] of this.bypassedCells.entries()) {
            for (const cellId of cellIds) {
                data.push({
                    notebookUri,
                    cellIndex: -1,
                    cellId
                });
            }
        }
        
        this.context.globalState.update('bypassedCells', data);
    }

    private loadBypassedCells(): void {
        interface BypassedCell {
            notebookUri: string;
            cellIndex: number;
            cellId: string;
        }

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
        this.updateStatusBar();
    }

    public onDidChangeNotebookDocument(): void {
        this.updateStatusBar();
    }

    public dispose(): void {
        this.statusBarItem.dispose();
        this.executionInterceptor?.dispose();
    }
}

import * as vscode from 'vscode';
import { CellBypassManager } from './cellBypassManager';

let cellBypassManager: CellBypassManager;

export function activate(context: vscode.ExtensionContext) {
    console.log('Jupyter Cell Bypass extension is now active!');

    cellBypassManager = new CellBypassManager(context);

    // Register commands
    const toggleBypassCommand = vscode.commands.registerCommand('jupyter-cell-bypass.toggleBypass', async () => {
        const activeEditor = vscode.window.activeNotebookEditor;
        if (!activeEditor) {
            vscode.window.showErrorMessage('No active notebook editor');
            return;
        }

        const selection = activeEditor.selection;
        if (!selection) {
            vscode.window.showErrorMessage('No cell selected');
            return;
        }

        const cell = activeEditor.notebook.cellAt(selection.start);
        const cellId = cell.metadata.id || selection.start.toString();
        
        cellBypassManager.toggleCellBypass(activeEditor.notebook.uri, cellId);
    });

    const bypassCellCommand = vscode.commands.registerCommand('jupyter-cell-bypass.bypassCell', async (cell?: vscode.NotebookCell) => {
        const activeEditor = vscode.window.activeNotebookEditor;
        if (!activeEditor) {
            vscode.window.showErrorMessage('No active notebook editor');
            return;
        }

        let targetCell: vscode.NotebookCell;
        let cellId: string;

        if (cell) {
            targetCell = cell;
            cellId = cell.metadata.id || cell.index.toString();
        } else {
            const selection = activeEditor.selection;
            if (!selection) {
                vscode.window.showErrorMessage('No cell selected');
                return;
            }
            targetCell = activeEditor.notebook.cellAt(selection.start);
            cellId = targetCell.metadata.id || selection.start.toString();
        }

        cellBypassManager.bypassCell(activeEditor.notebook.uri, cellId);
    });

    const unbypassCellCommand = vscode.commands.registerCommand('jupyter-cell-bypass.unbypassCell', async (cell?: vscode.NotebookCell) => {
        const activeEditor = vscode.window.activeNotebookEditor;
        if (!activeEditor) {
            vscode.window.showErrorMessage('No active notebook editor');
            return;
        }

        let targetCell: vscode.NotebookCell;
        let cellId: string;

        if (cell) {
            targetCell = cell;
            cellId = cell.metadata.id || cell.index.toString();
        } else {
            const selection = activeEditor.selection;
            if (!selection) {
                vscode.window.showErrorMessage('No cell selected');
                return;
            }
            targetCell = activeEditor.notebook.cellAt(selection.start);
            cellId = targetCell.metadata.id || selection.start.toString();
        }

        cellBypassManager.unbypassCell(activeEditor.notebook.uri, cellId);
    });

    const clearAllBypassesCommand = vscode.commands.registerCommand('jupyter-cell-bypass.clearAllBypasses', async () => {
        const activeEditor = vscode.window.activeNotebookEditor;
        if (!activeEditor) {
            vscode.window.showErrorMessage('No active notebook editor');
            return;
        }

        const result = await vscode.window.showWarningMessage(
            'Clear all cell bypasses in this notebook?',
            { modal: true },
            'Yes',
            'No'
        );

        if (result === 'Yes') {
            cellBypassManager.clearAllBypasses(activeEditor.notebook.uri);
        }
    });

    // Register context key for menu conditions
    const setContextCommand = vscode.commands.registerCommand('jupyter-cell-bypass.setContext', async () => {
        const activeEditor = vscode.window.activeNotebookEditor;
        if (!activeEditor) {
            return;
        }

        const selection = activeEditor.selection;
        if (!selection) {
            return;
        }

        const cell = activeEditor.notebook.cellAt(selection.start);
        const cellId = cell.metadata.id || selection.start.toString();
        const isBypassed = cellBypassManager.isCellBypassed(activeEditor.notebook.uri, cellId);
        
        vscode.commands.executeCommand('setContext', 'jupyter-cell-bypass.isBypassed', isBypassed);
    });

    // Register event listeners
    const onDidChangeActiveNotebookEditor = vscode.window.onDidChangeActiveNotebookEditor(() => {
        cellBypassManager.onDidChangeActiveNotebookEditor();
    });

    const onDidChangeNotebookSelection = vscode.window.onDidChangeNotebookEditorSelection(() => {
        vscode.commands.executeCommand('jupyter-cell-bypass.setContext');
    });

    const onDidChangeNotebookDocument = vscode.workspace.onDidChangeNotebookDocument((event: vscode.NotebookDocumentChangeEvent) => {
        cellBypassManager.onDidChangeNotebookDocument();
    });

    // Note: VS Code doesn't provide direct cell execution interception
    // This is a placeholder for demonstration - you'd need to hook into the execution differently

    // Add all disposables to context
    context.subscriptions.push(
        toggleBypassCommand,
        bypassCellCommand,
        unbypassCellCommand,
        clearAllBypassesCommand,
        setContextCommand,
        onDidChangeActiveNotebookEditor,
        onDidChangeNotebookSelection,
        onDidChangeNotebookDocument,
        cellBypassManager
    );

    // Set initial context
    vscode.commands.executeCommand('jupyter-cell-bypass.setContext');
}

export function deactivate() {
    if (cellBypassManager) {
        cellBypassManager.dispose();
    }
}

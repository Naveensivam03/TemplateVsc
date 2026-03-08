import * as vscode from 'vscode';
import { StorageService, Template } from './storageService';
import { TemplateManager } from './templateManager';
import { TemplateTreeDataProvider } from './sidebarProvider';
import * as fs from 'fs';

export async function activate(context: vscode.ExtensionContext) {
    const storageService = new StorageService(context);
    await storageService.initialize();

    const templateManager = new TemplateManager(storageService);
    const treeDataProvider = new TemplateTreeDataProvider(templateManager);

    vscode.window.registerTreeDataProvider('template-vault-tree', treeDataProvider);

    // Command: Save Selection
    let saveCommand = vscode.commands.registerCommand('template-vault.saveSelection', async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            return;
        }

        const selection = editor.selection;
        const selectedText = editor.document.getText(selection);

        if (!selectedText) {
            vscode.window.showInformationMessage('Please select some code first.');
            return;
        }

        const name = await vscode.window.showInputBox({
            prompt: 'Enter template name',
            placeHolder: 'e.g. useState Hook'
        });
        if (!name) return;

        const data = await templateManager.getAllTemplates();
        const folders = Object.keys(data.folders);

        const folder = await vscode.window.showQuickPick(['+ Create New Folder...', ...folders], {
            placeHolder: 'Select a folder'
        });
        if (!folder) return;

        let targetFolder = folder;
        if (folder === '+ Create New Folder...') {
            const newFolder = await vscode.window.showInputBox({ prompt: 'Enter new folder name' });
            if (!newFolder) return;
            targetFolder = newFolder;
        }

        const language = editor.document.languageId;
        await templateManager.saveTemplate(name, selectedText, targetFolder, language);
        treeDataProvider.refresh();
        vscode.window.showInformationMessage(`Template "${name}" saved!`);
    });

    // Command: Insert Template (from QuickPick or Sidebar)
    let insertCommand = vscode.commands.registerCommand('template-vault.insertTemplate', async (template?: Template) => {
        if (template) {
            await templateManager.insertTemplate(template);
            return;
        }

        const data = await templateManager.getAllTemplates();
        const items: vscode.QuickPickItem[] = [];

        for (const folderName in data.folders) {
            data.folders[folderName].forEach(t => {
                items.push({
                    label: t.name,
                    description: `${folderName} (${t.language})`,
                    detail: t.content.split('\n')[0],
                    // @ts-ignore
                    template: t
                });
            });
        }

        if (items.length === 0) {
            vscode.window.showInformationMessage('No templates found.');
            return;
        }

        const selected = await vscode.window.showQuickPick(items, {
            matchOnDescription: true,
            matchOnDetail: true,
            placeHolder: 'Search templates...'
        });

        if (selected) {
            // @ts-ignore
            await templateManager.insertTemplate(selected.template);
        }
    });

    // Sidebar Commands
    let refreshCommand = vscode.commands.registerCommand('template-vault.refresh', () => treeDataProvider.refresh());

    let deleteCommand = vscode.commands.registerCommand('template-vault.deleteTemplate', async (item: any) => {
        if (item && item.template) {
            const confirm = await vscode.window.showInformationMessage(
                `Delete template "${item.template.name}"?`,
                { modal: true },
                'Delete'
            );
            if (confirm === 'Delete') {
                await templateManager.deleteTemplate(item.template);
                treeDataProvider.refresh();
            }
        }
    });

    let renameCommand = vscode.commands.registerCommand('template-vault.renameTemplate', async (item: any) => {
        if (item && item.template) {
            const newName = await vscode.window.showInputBox({
                prompt: 'Enter new name',
                value: item.template.name
            });
            if (newName) {
                await templateManager.renameTemplate(item.template, newName);
                treeDataProvider.refresh();
            }
        }
    });

    // Export / Import
    let exportCommand = vscode.commands.registerCommand('template-vault.exportTemplates', async () => {
        const data = await templateManager.getAllTemplates();
        const saveUri = await vscode.window.showSaveDialog({
            defaultUri: vscode.Uri.file('templates_backup.json'),
            filters: { 'JSON': ['json'] }
        });

        if (saveUri) {
            await fs.promises.writeFile(saveUri.fsPath, JSON.stringify(data, null, 2));
            vscode.window.showInformationMessage('Templates exported successfully!');
        }
    });

    let importCommand = vscode.commands.registerCommand('template-vault.importTemplates', async () => {
        const openUri = await vscode.window.showOpenDialog({
            canSelectFiles: true,
            filters: { 'JSON': ['json'] }
        });

        if (openUri && openUri[0]) {
            try {
                const content = await fs.promises.readFile(openUri[0].fsPath, 'utf8');
                await templateManager.importTemplates(content);
                treeDataProvider.refresh();
                vscode.window.showInformationMessage('Templates imported successfully!');
            } catch (error) {
                vscode.window.showErrorMessage(`Import failed: ${error}`);
            }
        }
    });

    context.subscriptions.push(
        saveCommand,
        insertCommand,
        refreshCommand,
        deleteCommand,
        renameCommand,
        exportCommand,
        importCommand
    );
}

export function deactivate() { }

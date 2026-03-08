import * as vscode from 'vscode';
import { TemplateManager } from './templateManager';
import { Template } from './storageService';

export class TemplateTreeDataProvider implements vscode.TreeDataProvider<TreeItem> {
    private _onDidChangeTreeData: vscode.EventEmitter<TreeItem | undefined | void> = new vscode.EventEmitter<TreeItem | undefined | void>();
    readonly onDidChangeTreeData: vscode.Event<TreeItem | undefined | void> = this._onDidChangeTreeData.event;

    constructor(private templateManager: TemplateManager) { }

    refresh(): void {
        this._onDidChangeTreeData.fire();
    }

    getTreeItem(element: TreeItem): vscode.TreeItem {
        return element;
    }

    async getChildren(element?: TreeItem): Promise<TreeItem[]> {
        const data = await this.templateManager.getAllTemplates();

        if (!element) {
            // Root: Folders
            return Object.keys(data.folders).sort().map(folderName =>
                new TreeItem(folderName, vscode.TreeItemCollapsibleState.Collapsed, 'folder')
            );
        } else if (element.contextValue === 'folder') {
            // Folder children: Templates
            const folderName = element.label as string;
            const templates = data.folders[folderName] || [];
            return templates.map(t => {
                const item = new TreeItem(t.name, vscode.TreeItemCollapsibleState.None, 'template', t);
                item.tooltip = t.content;
                item.description = t.language;
                item.command = {
                    command: 'template-vault.insertTemplate',
                    title: 'Insert Template',
                    arguments: [t]
                };
                return item;
            });
        }
        return [];
    }
}

class TreeItem extends vscode.TreeItem {
    constructor(
        public readonly label: string,
        public readonly collapsibleState: vscode.TreeItemCollapsibleState,
        public readonly contextValue: string,
        public readonly template?: Template
    ) {
        super(label, collapsibleState);

        if (contextValue === 'folder') {
            this.iconPath = new vscode.ThemeIcon('folder');
        } else {
            this.iconPath = new vscode.ThemeIcon('code');
        }
    }
}

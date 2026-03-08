import * as vscode from 'vscode';
import { StorageService, Template, StorageData } from './storageService';

export class TemplateManager {
    constructor(private storageService: StorageService) { }

    public async saveTemplate(name: string, content: string, folder: string, language: string): Promise<void> {
        const data = await this.storageService.getData();
        const newTemplate: Template = {
            id: Date.now().toString(), // Simple ID generation
            name,
            content,
            language,
            folder: folder || "General",
            createdAt: Date.now()
        };

        if (!data.folders[newTemplate.folder]) {
            data.folders[newTemplate.folder] = [];
        }
        data.folders[newTemplate.folder].push(newTemplate);
        await this.storageService.saveData(data);
    }

    public async deleteTemplate(template: Template): Promise<void> {
        const data = await this.storageService.getData();
        if (data.folders[template.folder]) {
            data.folders[template.folder] = data.folders[template.folder].filter(t => t.id !== template.id);
            if (data.folders[template.folder].length === 0) {
                delete data.folders[template.folder];
            }
            await this.storageService.saveData(data);
        }
    }

    public async renameTemplate(template: Template, newName: string): Promise<void> {
        const data = await this.storageService.getData();
        const folderTemplates = data.folders[template.folder];
        if (folderTemplates) {
            const found = folderTemplates.find(t => t.id === template.id);
            if (found) {
                found.name = newName;
                await this.storageService.saveData(data);
            }
        }
    }

    public async getAllTemplates(): Promise<StorageData> {
        return await this.storageService.getData();
    }

    public async insertTemplate(template: Template) {
        const editor = vscode.window.activeTextEditor;
        if (editor) {
            // Use SnippetString to support VS Code snippet variables like ${1:placeholder}
            const snippet = new vscode.SnippetString(template.content);
            await editor.insertSnippet(snippet);
        }
    }

    public async importTemplates(jsonContent: string): Promise<void> {
        try {
            const importedData = JSON.parse(jsonContent) as StorageData;
            // Basic validation
            if (!importedData.folders) {
                throw new Error("Invalid format: missing 'folders' key.");
            }
            await this.storageService.saveData(importedData);
        } catch (error) {
            throw new Error(`Import failed: ${error}`);
        }
    }
}

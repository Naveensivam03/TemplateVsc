import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';

export interface Template {
    id: string;
    name: string;
    content: string;
    language: string;
    folder: string;
    createdAt: number;
}

export interface StorageData {
    folders: { [key: string]: Template[] };
}

export class StorageService {
    private storageUri: vscode.Uri;
    private storagePath: string;

    constructor(context: vscode.ExtensionContext) {
        this.storageUri = context.globalStorageUri;
        this.storagePath = path.join(this.storageUri.fsPath, 'templates.json');
    }

    public async initialize(): Promise<void> {
        if (!fs.existsSync(this.storageUri.fsPath)) {
            await fs.promises.mkdir(this.storageUri.fsPath, { recursive: true });
        }
        if (!fs.existsSync(this.storagePath)) {
            const initialData: StorageData = { folders: { "General": [] } };
            await fs.promises.writeFile(this.storagePath, JSON.stringify(initialData, null, 2));
        }
    }

    public async getData(): Promise<StorageData> {
        try {
            const content = await fs.promises.readFile(this.storagePath, 'utf8');
            return JSON.parse(content);
        } catch (error) {
            console.error('Failed to read storage:', error);
            return { folders: {} };
        }
    }

    public async saveData(data: StorageData): Promise<void> {
        try {
            await fs.promises.writeFile(this.storagePath, JSON.stringify(data, null, 2));
        } catch (error) {
            vscode.window.showErrorMessage(`Failed to save templates: ${error}`);
        }
    }

    public getExportPath(): string {
        return this.storagePath;
    }
}

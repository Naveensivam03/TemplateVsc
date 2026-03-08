# Template Vault - VS Code Extension

Capture, organize, and reuse code snippets as templates across projects. This extension is designed for speed and low cognitive load.

## Features

- **🚀 Instant Capture**: Select any block of code and save it as a template.
- **📁 Folder Categorization**: Organize your templates into custom folders.
- **🔍 Quick Search**: Insert templates using a searchable QuickPick menu.
- **🏠 Sidebar Explorer**: Dedicated "Template Vault" view in the Activity Bar.
- **💲 Smart Variables**: Supports standard VS Code snippet variables (e.g., `${1:placeholder}`).
- **💾 Global Storage**: Templates are available across all your VS Code projects.
- **📥 Import/Export**: Easily backup or share your templates as JSON files.

## Installation

### ⚡ Quick Install (Recommended)
You can install the extension directly using the pre-packaged `.vsix` file:

1. In VS Code, open the **Extensions** view (`Ctrl+Shift+X`).
2. Click the **`...`** (More Actions) menu in the top right corner.
3. Select **"Install from VSIX..."**.
4. Choose the `template-vault.vsix` file located in this project folder.

---

### 🛠️ Development Mode
If you want to modify the code or run it in debug mode:

1. **Open the folder** in VS Code.
2. **Install dependencies**: `npm install`
3. **Run**: Press **F5** to open the "Extension Development Host" window.

## Usage

### 💾 Save Template
1. In any editor, highlight the code you want to save.
2. Press **`Ctrl + Alt + S`** (Windows/Linux) or **`Cmd + Alt + S`** (macOS).
3. Enter a name and select/create a folder.

### 📥 Insert Template
1. Move your cursor to where you want the code.
2. Press **`Ctrl + Alt + I`** (Windows/Linux) or **`Cmd + Alt + I`** (macOS).
3. Search and select a template.
4. If the template has variables (e.g., `${1:name}`), use **`Tab`** to cycle through them.

### 🌳 Sidebar Management
- Click the **Library** icon (Template Vault) in the Activity Bar.
- View organized folders and templates.
- **Right-click** on templates to:
  - **Insert**: Place at current cursor.
  - **Rename**: Change the template label.
  - **Delete**: Remove the template permanently.
- Click the **Refresh** icon at the top to sync changes.

### 📤 Import / Export
- Open the Command Palette (**`Ctrl + Shift + P`**).
- Search for `Template Vault: Export Templates` to save your data to a JSON file.
- Search for `Template Vault: Import Templates` to restore from a backup.

## Packaging into a VSIX file

To install this permanently on your system without running in development mode:

1. Install the packaging tool:
   ```bash
   npm install -g @vscode/vsce
   ```
2. Run the package command:
   ```bash
   vsce package
   ```
3. A `.vsix` file will be created.
4. Go to the **Extensions** view in VS Code, click the `...` menu, and select **Install from VSIX...**.

---

*Designed for developers who value speed and simplicity.*

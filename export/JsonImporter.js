import { DocumentModel } from '../model/DocumentModel.js';
import { createComponentFromJSON } from '../model/components/index.js';
import { validateDocument } from '../model/Schema.js';

export class JsonImporter {
  importFromString(str) {
    let parsed;
    try {
      parsed = JSON.parse(str);
    } catch (e) {
      throw new Error('Invalid JSON: ' + e.message);
    }

    let data = parsed;
    if (parsed.format === 'newspaper-project' && parsed.data) {
      data = parsed.data;
    }

    const validation = validateDocument(data);
    if (!validation.valid) {
      console.warn('Document validation warnings:', validation.errors);
    }

    const doc = DocumentModel.fromJSON(data);

    for (const page of doc.pages) {
      const rawComps = page.components;
      page.components = [];
      for (const raw of rawComps) {
        try {
          page.addComponent(createComponentFromJSON(raw));
        } catch (e) {
          console.warn(`Skipping invalid component: ${e.message}`);
        }
      }
    }

    return doc;
  }

  async importFromFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          resolve(this.importFromString(reader.result));
        } catch (e) {
          reject(e);
        }
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  }
}

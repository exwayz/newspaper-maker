export class JsonExporter {
  export(documentModel) {
    const json = {
      version: '1.0.0',
      format: 'newspaper-project',
      data: documentModel.toJSON()
    };
    const str = JSON.stringify(json, null, 2);
    const blob = new Blob([str], { type: 'application/json;charset=utf-8' });
    const filename = `${documentModel.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.newspaper.json`;
    return { blob, filename };
  }
}

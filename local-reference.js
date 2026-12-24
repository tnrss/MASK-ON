export async function validateLocalPdf(file) {
  if (!file || typeof file.slice !== 'function' || file.size < 5) {
    throw new Error('Choose a non-empty PDF file.');
  }
  const header = await file.slice(0, 5).text();
  if (header !== '%PDF-') {
    throw new Error('This file does not have a PDF header. Choose a PDF file.');
  }
}

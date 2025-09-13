import * as fs from 'fs';
import * as path from 'path';
import PDFExtract from 'pdf-extract';
import mammoth from 'mammoth';
import csv from 'csv-parser';

export interface ProcessedFile {
  filename: string;
  content: string;
  size: number;
  type: string;
}

export class FileProcessor {
  async processFile(file: Express.Multer.File): Promise<ProcessedFile> {
    const extension = path.extname(file.originalname).toLowerCase();
    let content = '';

    switch (extension) {
      case '.pdf':
        content = await this.processPDF(file.path);
        break;
      case '.docx':
        content = await this.processDOCX(file.path);
        break;
      case '.txt':
        content = await this.processTXT(file.path);
        break;
      case '.csv':
        content = await this.processCSV(file.path);
        break;
      default:
        throw new Error(`Unsupported file type: ${extension}`);
    }

    // Clean up uploaded file
    fs.unlinkSync(file.path);

    return {
      filename: file.originalname,
      content: content.trim(),
      size: file.size,
      type: extension.substring(1),
    };
  }

  private async processPDF(filePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const pdfExtract = new PDFExtract();
      pdfExtract.extract(filePath, {}, (err: any, data: any) => {
        if (err) {
          reject(new Error(`PDF processing failed: ${err.message}`));
          return;
        }

        if (!data || !data.pages) {
          reject(new Error('No content found in PDF'));
          return;
        }

        const text = data.pages
          .map((page: any) => 
            page.content
              .map((item: any) => item.str)
              .join(' ')
          )
          .join('\n\n');

        resolve(text);
      });
    });
  }

  private async processDOCX(filePath: string): Promise<string> {
    try {
      const result = await mammoth.extractRawText({ path: filePath });
      return result.value;
    } catch (error) {
      throw new Error(`DOCX processing failed: ${error}`);
    }
  }

  private async processTXT(filePath: string): Promise<string> {
    try {
      return fs.readFileSync(filePath, 'utf-8');
    } catch (error) {
      throw new Error(`TXT processing failed: ${error}`);
    }
  }

  private async processCSV(filePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const results: any[] = [];
      
      fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', () => {
          try {
            // Convert CSV data to readable text format
            const text = results
              .map(row => 
                Object.entries(row)
                  .map(([key, value]) => `${key}: ${value}`)
                  .join(', ')
              )
              .join('\n');
            
            resolve(text);
          } catch (error) {
            reject(new Error(`CSV processing failed: ${error}`));
          }
        })
        .on('error', (error) => {
          reject(new Error(`CSV processing failed: ${error.message}`));
        });
    });
  }

  validateFile(file: Express.Multer.File): void {
    const allowedTypes = ['.pdf', '.docx', '.txt', '.csv'];
    const extension = path.extname(file.originalname).toLowerCase();
    
    if (!allowedTypes.includes(extension)) {
      throw new Error(`File type ${extension} is not supported. Allowed types: ${allowedTypes.join(', ')}`);
    }

    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      throw new Error('File size exceeds 10MB limit');
    }
  }
}

export const fileProcessor = new FileProcessor();

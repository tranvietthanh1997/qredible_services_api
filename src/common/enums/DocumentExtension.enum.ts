/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
export enum DocumentExtension {
  DOC = 'DOC',
  DOCX = 'DOCX',
  XLS = 'XLS',
  XLSX = 'XLSX',
  JPG = 'JPG',
  JPEG = 'JPEG',
  TIFF = 'TIFF',
  TIF = 'TIF',
  PNG = 'PNG',
  PDF = 'PDF',
  ZIP = 'ZIP'
}

export const CONVERSION_EXTENSIONS = [
  DocumentExtension.DOC,
  DocumentExtension.DOCX,
  DocumentExtension.JPEG,
  DocumentExtension.JPG,
  DocumentExtension.TIFF,
  DocumentExtension.TIF,
  DocumentExtension.PNG,
  DocumentExtension.XLS,
  DocumentExtension.XLSX
];

export const DOCUMENT_EXTENSION_MINETYPE = {
  [DocumentExtension.PDF]: 'application/pdf',
  [DocumentExtension.DOC]: 'application/msword',
  [DocumentExtension.DOCX]: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  [DocumentExtension.JPEG]: 'image/jpeg',
  [DocumentExtension.JPG]: 'image/jpeg',
  [DocumentExtension.TIFF]: 'image/tiff',
  [DocumentExtension.TIF]: 'image/tiff',
  [DocumentExtension.PNG]: 'image/png',
  [DocumentExtension.XLS]: 'application/vnd.ms-excel',
  [DocumentExtension.XLSX]: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
};

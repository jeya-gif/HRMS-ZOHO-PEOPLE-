import * as documentService from '../services/document.service.js';
import { success, error } from '../utils/response.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { paramId } from '../utils/params.js';
import { mapDocument } from '../utils/mapRows.js';
import fs from 'fs';
import path from 'path';
import config from '../config/index.js';

export const upload = asyncHandler(async (req, res) => {
  if (!req.file) return error(res, 'No file uploaded', 400);
  const employeeId = paramId(req.body.employee_id || req.user.employeeId);
  const fileUrl = `/uploads/${req.file.filename}`;
  const doc = await documentService.createDocument(
    {
      employee_id: employeeId,
      document_name: req.body.document_name || req.file.originalname,
      document_type: req.body.document_type || 'General',
      file_url: fileUrl,
    },
    req.user.userId,
    req.ip
  );
  return success(res, mapDocument(doc), 'Document uploaded', 201);
});

export const getMy = asyncHandler(async (req, res) => {
  const docs = await documentService.getMyDocuments(req.user.employeeId);
  return success(res, docs.map(mapDocument));
});

export const getAll = asyncHandler(async (req, res) => {
  const docs = await documentService.getAllDocuments();
  return success(res, docs.map(mapDocument));
});

export const remove = asyncHandler(async (req, res) => {
  await documentService.deleteDocument(paramId(req.params.id), req.user.userId);
  return success(res, null, 'Document deleted');
});

export const ensureUploadDir = () => {
  const dir = path.resolve(config.uploadDir);
  try {
    fs.mkdirSync(dir, { recursive: true });
  } catch (err) {
    console.error('Failed to create upload directory', err);
  }
  return dir;
};

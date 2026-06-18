import type { Express } from "express";
import { readFileSync, rmSync } from "fs";
import type { AuditFiles, FilePart } from "../types/audit.js";

export function readAuditFiles(files: {
  [fieldname: string]: Express.Multer.File[];
}): AuditFiles {
  const briefFile = files["brief"]?.[0];
  const performanceFile = files["performance"]?.[0];
  const commsFile = files["comms"]?.[0];

  if (!briefFile || !performanceFile || !commsFile) {
    throw new Error("Missing one or more required files (brief, performance, comms)");
  }

  const auditFiles: AuditFiles = {
    brief: readFileSync(briefFile.path),
    briefMimeType: briefFile.mimetype || "application/pdf",
    performance: readFileSync(performanceFile.path),
    performanceMimeType: performanceFile.mimetype || "text/csv",
    comms: readFileSync(commsFile.path),
    commsMimeType: commsFile.mimetype || "text/plain",
  };

  cleanupUploads([briefFile, performanceFile, commsFile]);
  return auditFiles;
}

export function toFilePart(data: Buffer, mimeType: string): FilePart {
  return {
    part: {
      inlineData: {
        data: data.toString("base64"),
        mimeType,
      },
    },
    text: data.toString("utf-8"),
  };
}

function cleanupUploads(uploaded: Express.Multer.File[]): void {
  uploaded.forEach((file) => {
    try {
      rmSync(file.path);
    } catch (error) {
      console.error(`Failed to delete ${file.path}`, error);
    }
  });
}

import type { Request, Response } from "express";
import { readAuditFiles } from "../lib/files.js";
import { runAuditWorkflow } from "../orchestration/workflow.js";

export async function handleAudit(req: Request, res: Response): Promise<void> {
  try {
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    const customPrompt = req.body.customPrompt as string | undefined;

    const auditFiles = readAuditFiles(files);

    const result = await runAuditWorkflow({
      files: auditFiles,
      performanceText: auditFiles.performance.toString("utf-8"),
      commsText: auditFiles.comms.toString("utf-8"),
      customPrompt,
    });

    res.json(result);
  } catch (error) {
    console.error(error);
    const message =
      error instanceof Error ? error.message : "An error occurred during analysis";
    const status = message.includes("Missing one or more required files") ? 400 : 500;
    res.status(status).json({ error: message });
  }
}

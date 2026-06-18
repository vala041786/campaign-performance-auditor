import multer from "multer";

export const upload = multer({ dest: "uploads/" });

export const auditUpload = upload.fields([
  { name: "brief", maxCount: 1 },
  { name: "performance", maxCount: 1 },
  { name: "comms", maxCount: 1 },
]);

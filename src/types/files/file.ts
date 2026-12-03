import { UserReadMinimal } from "@/types/user/user";

export enum FileCategory {
  UNSPECIFIED = "unspecified",
  XRAY = "xray",
  AUDIO = "audio",
  IDENTITY_PROOF = "identity_proof",
  CONSENT_ATTACHMENT = "consent_attachment",
  DISCHARGE_SUMMARY = "discharge_summary",
  PERIMETRY = "perimetry",
  OCT = "oct",
  BIOMETRY = "biometry",
  FUNDUS_PHOTO = "fundus_photo",
  TOPOGRAPHY = "topography",
  OPHTHALMIC_REPORT_OTHER = "ophthalmic_report_other",
  NEURO_IMAGING = "neuro_imaging",
  INTRAOPERATIVE_PHOTO = "intraoperative_photo",
  CLINICAL_PHOTO = "clinical_photo",
  IMPLANT_STICKER = "implant_sticker",
}

/** Categories a clinician can pick when uploading; the rest are set by the system. */
export const UPLOADABLE_FILE_CATEGORIES: FileCategory[] = [
  FileCategory.UNSPECIFIED,
  FileCategory.XRAY,
  FileCategory.PERIMETRY,
  FileCategory.OCT,
  FileCategory.BIOMETRY,
  FileCategory.FUNDUS_PHOTO,
  FileCategory.TOPOGRAPHY,
  FileCategory.OPHTHALMIC_REPORT_OTHER,
  FileCategory.NEURO_IMAGING,
  FileCategory.INTRAOPERATIVE_PHOTO,
  FileCategory.CLINICAL_PHOTO,
  FileCategory.IMPLANT_STICKER,
];

/** Categories shown as gallery groups and filter options. */
export const GALLERY_FILE_CATEGORIES = UPLOADABLE_FILE_CATEGORIES;

export enum FileType {
  PATIENT = "patient",
  ENCOUNTER = "encounter",
  CONSENT = "consent",
  DIAGNOSTIC_REPORT = "diagnostic_report",
  SERVICE_REQUEST = "service_request",
  REFERRAL = "referral",
}

export interface FileBase {
  name: string;
  file_type: FileType;
  file_category: FileCategory;
  associating_id: string;
  mime_type: string;
}

export interface FileCreate extends FileBase {
  original_name: string;
}

export interface FileUploadQuestion extends Omit<FileCreate, "mime_type"> {
  file_data: File;
}

export interface FileUploadRequest extends Omit<
  FileUploadQuestion,
  "file_data"
> {
  /** Contents of the file, base64 encoded without the data URL prefix. */
  file_data: string;
  encounter?: string;
}

export interface FileUpdate {
  id: string;
  name: string;
}

export interface FileReadMinimal extends FileBase {
  id: string;
  archived_by: UserReadMinimal | null;
  archived_datetime: string;
  upload_completed: boolean;
  is_archived?: boolean;
  archive_reason?: string;
  created_date: string;
  uploaded_by: UserReadMinimal;
  extension: string;
}

export interface FileRead extends FileReadMinimal {
  signed_url: string;
  read_signed_url: string;
  internal_name: string;
}

export const DEFAULT_ALLOWED_EXTENSIONS = [
  "image/*",
  "video/*",
  "audio/*",
  "text/plain",
  "text/csv",
  "application/rtf",
  "application/msword",
  "application/vnd.oasis.opendocument.text",
  "application/pdf",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.oasis.opendocument.spreadsheet,application/pdf",
];

export const BACKEND_ALLOWED_EXTENSIONS = [
  "jpg",
  "jpeg",
  "png",
  "gif",
  "bmp",
  "tiff",
  "mp4",
  "mov",
  "avi",
  "wmv",
  "mp3",
  "wav",
  "ogg",
  "txt",
  "csv",
  "rtf",
  "doc",
  "odt",
  "pdf",
  "xls",
  "xlsx",
  "ods",
];

export const FILE_EXTENSIONS = {
  IMAGE: ["jpeg", "jpg", "png", "gif", "svg", "bmp", "webp", "jfif"],
  AUDIO: ["mp3", "wav"],
  VIDEO: [
    "webm",
    "mpg",
    "mp2",
    "mpeg",
    "mpe",
    "mpv",
    "ogg",
    "mp4",
    "m4v",
    "avi",
    "wmv",
    "mov",
    "qt",
    "flv",
    "swf",
    "mkv",
  ],
  PRESENTATION: ["pptx"],
  DOCUMENT: ["pdf", "docx"],
} as const;

export const PREVIEWABLE_FILE_EXTENSIONS = [
  "html",
  "htm",
  "pdf",
  "jpg",
  "jpeg",
  "png",
  "gif",
  "webp",
  ...FILE_EXTENSIONS.VIDEO,
] as const;

export const getVideoMimeType = (extension: string): string => {
  const mimeTypes: Record<string, string> = {
    mp4: "video/mp4",
    webm: "video/webm",
    avi: "video/x-msvideo",
    mov: "video/quicktime",
    mkv: "video/x-matroska",
    flv: "video/x-flv",
    mpg: "video/mpeg",
    mp2: "video/mpeg",
    mpeg: "video/mpeg",
    mpe: "video/mpeg",
    mpv: "video/mpeg",
    ogg: "video/ogg",
    swf: "video/x-shockwave-flash",
    wmv: "video/x-ms-wmv",
    m4v: "video/mp4",
    m4a: "audio/mp4",
    m4b: "audio/mp4",
    m4p: "audio/mp4",
  };

  return mimeTypes[extension] || `video/${extension}`;
};

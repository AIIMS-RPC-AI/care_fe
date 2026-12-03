import { useQuery } from "@tanstack/react-query";
import { Suspense, lazy } from "react";
import { useTranslation } from "react-i18next";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import CircularProgress from "@/components/Common/CircularProgress";

import query from "@/Utils/request/query";
import { FILE_EXTENSIONS, FileReadMinimal } from "@/types/files/file";
import fileApi from "@/types/files/fileApi";

// Same viewer FilePreviewDialog uses for PDFs.
const PDFViewer = lazy(() => import("@/components/Common/PDFViewer"));

interface FileCompareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  files: FileReadMinimal[];
  type: string;
  associatingId: string;
}

/** Shows two files side by side (stacked on small screens). */
export default function FileCompareDialog({
  open,
  onOpenChange,
  files,
  type,
  associatingId,
}: FileCompareDialogProps) {
  const { t } = useTranslation();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="h-full w-full max-w-[100vw] flex-col gap-4 overflow-y-auto p-4 md:max-w-[95vw]">
        <DialogHeader>
          <DialogTitle>{t("compare_files")}</DialogTitle>
        </DialogHeader>
        <div className="grid min-h-0 flex-1 gap-4 md:grid-cols-2">
          {open &&
            files.map((file) => (
              <ComparePane
                key={file.id}
                file={file}
                type={type}
                associatingId={associatingId}
              />
            ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ComparePane({
  file,
  type,
  associatingId,
}: {
  file: FileReadMinimal;
  type: string;
  associatingId: string;
}) {
  const { t } = useTranslation();
  const { data } = useQuery({
    queryKey: ["file", type, associatingId, file.id],
    queryFn: query(fileApi.get, {
      queryParams: { file_type: type, associating_id: associatingId },
      pathParams: { fileId: file.id },
    }),
  });
  const url = data?.read_signed_url;
  const extension = (file.extension ?? "").replace(".", "").toLowerCase();

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <p className="truncate font-medium" title={file.name}>
        {file.name}
      </p>
      <div className="flex h-[40vh] items-center justify-center overflow-auto rounded-lg border md:h-[70vh]">
        {!url ? (
          <CircularProgress />
        ) : extension === "pdf" ? (
          <Suspense fallback={<CircularProgress />}>
            <PDFViewer
              url={url}
              pageNumber={1}
              scale={1}
              onDocumentLoadSuccess={() => {}}
            />
          </Suspense>
        ) : (FILE_EXTENSIONS.IMAGE as readonly string[]).includes(extension) ? (
          <img src={url} alt={file.name} className="size-full object-contain" />
        ) : (
          <p className="text-sm text-muted-foreground">
            {t("file_preview_not_supported")}
          </p>
        )}
      </div>
    </div>
  );
}

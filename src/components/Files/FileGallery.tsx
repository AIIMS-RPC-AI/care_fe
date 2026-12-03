import { useQuery } from "@tanstack/react-query";
import { FileText, FolderOpen, GitCompare } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

import FileCompareDialog from "@/components/Files/FileCompareDialog";
import {
  groupFilesByCategory,
  toggleCompareSelection,
} from "@/components/Files/galleryGroups";

import query from "@/Utils/request/query";
import { formatDateTime, formatName } from "@/Utils/utils";
import { FILE_EXTENSIONS, FileReadMinimal } from "@/types/files/file";
import fileApi from "@/types/files/fileApi";

interface FileGalleryProps {
  files: FileReadMinimal[];
  type: string;
  associatingId: string;
  /** Visit date, shown on every card when the gallery is scoped to one encounter. */
  encounterDate?: string;
  onOpen: (file: FileReadMinimal) => void;
}

export const getFileExtension = (file: FileReadMinimal) =>
  (file.extension ?? "").replace(".", "").toLowerCase();

export const isImageFile = (file: FileReadMinimal) =>
  (FILE_EXTENSIONS.IMAGE as readonly string[]).includes(getFileExtension(file));

/** Thumbnail grid grouped by category, with a two-file compare mode. */
export function FileGallery({
  files,
  type,
  associatingId,
  encounterDate,
  onOpen,
}: FileGalleryProps) {
  const { t } = useTranslation();
  const [compareMode, setCompareMode] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [comparing, setComparing] = useState(false);

  const groups = groupFilesByCategory(files);
  const byId = new Map(files.map((file) => [file.id, file]));
  const compareFiles = selected
    .map((id) => byId.get(id))
    .filter((file): file is FileReadMinimal => !!file);

  if (!groups.length) {
    return (
      <Empty className="p-6 sm:p-10">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FolderOpen />
          </EmptyMedia>
          <EmptyTitle>{t("no_files_found")}</EmptyTitle>
          <EmptyDescription>{t("no_files_found_description")}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="space-y-6 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant={compareMode ? "primary" : "outline"}
          size="sm"
          aria-pressed={compareMode}
          onClick={() => {
            setCompareMode(!compareMode);
            setSelected([]);
          }}
        >
          <GitCompare />
          {t("compare")}
        </Button>
        {compareMode && (
          <>
            <span className="text-sm text-muted-foreground">
              {t("select_two_files_to_compare")}
            </span>
            <Button
              size="sm"
              disabled={compareFiles.length !== 2}
              onClick={() => setComparing(true)}
            >
              {t("compare_selected")}
            </Button>
          </>
        )}
      </div>

      {groups.map(({ category, files: groupFiles }) => (
        <section key={category} aria-labelledby={`gallery-${category}`}>
          <h3 id={`gallery-${category}`} className="mb-2 text-sm font-semibold">
            {t(`file_category__${category}`, category)}
          </h3>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {groupFiles.map((file) => {
              const isSelected = selected.includes(file.id);
              return (
                <li key={file.id}>
                  <button
                    type="button"
                    aria-pressed={compareMode ? isSelected : undefined}
                    onClick={() =>
                      compareMode
                        ? setSelected(toggleCompareSelection(selected, file.id))
                        : onOpen(file)
                    }
                    className={cn(
                      "flex w-full flex-col overflow-hidden rounded-lg border text-left hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-ring",
                      isSelected && "ring-2 ring-primary",
                    )}
                  >
                    <Thumbnail
                      file={file}
                      type={type}
                      associatingId={associatingId}
                    />
                    <span className="min-w-0 space-y-0.5 p-2 text-xs">
                      <span
                        className="block truncate font-medium"
                        title={file.name}
                      >
                        {file.name}
                      </span>
                      <span className="block text-muted-foreground">
                        {formatDateTime(file.created_date, "DD MMM YYYY")}
                      </span>
                      {encounterDate && (
                        <span className="block text-muted-foreground">
                          {t("visit_date")}:{" "}
                          {formatDateTime(encounterDate, "DD MMM YYYY")}
                        </span>
                      )}
                      {file.uploaded_by && (
                        <span className="block truncate text-muted-foreground">
                          {formatName(file.uploaded_by)}
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <FileCompareDialog
        open={comparing}
        onOpenChange={setComparing}
        files={compareFiles}
        type={type}
        associatingId={associatingId}
      />
    </div>
  );
}

function Thumbnail({
  file,
  type,
  associatingId,
}: {
  file: FileReadMinimal;
  type: string;
  associatingId: string;
}) {
  const { t } = useTranslation();
  const isImage = isImageFile(file);
  // Same key as useFileManager's retrieve, so opening the file reuses it.
  const { data } = useQuery({
    queryKey: ["file", type, associatingId, file.id],
    queryFn: query(fileApi.get, {
      queryParams: { file_type: type, associating_id: associatingId },
      pathParams: { fileId: file.id },
    }),
    enabled: isImage,
  });

  return (
    <span className="flex aspect-4/3 items-center justify-center bg-muted/50">
      {isImage && data?.read_signed_url ? (
        <img
          src={data.read_signed_url}
          alt={t("file_upload_preview_named", { name: file.name })}
          loading="lazy"
          className="size-full object-cover"
        />
      ) : (
        <FileText className="size-8 text-muted-foreground" aria-hidden />
      )}
    </span>
  );
}

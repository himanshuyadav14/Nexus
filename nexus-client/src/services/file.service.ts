import { api } from "@/lib/api";
import { ApiSuccessResponse } from "@/types/api.types";
import { File } from "@/types/file.types";

const base = (workspaceId: string, projectId: string) =>
  `/workspaces/${workspaceId}/projects/${projectId}/files`;

export class FileService {
  static async list(
    workspaceId: string,
    projectId: string
  ): Promise<File[]> {
    const res = await api.get<ApiSuccessResponse<{ files: File[] }>>(
      base(workspaceId, projectId)
    );
    return res.data.data.files;
  }

  static async upload(
    workspaceId: string,
    projectId: string,
    file: globalThis.File,
    onProgress?: (percent: number) => void
  ): Promise<File> {
    const formData = new FormData();
    formData.append("file", file);

    const res = await api.post<ApiSuccessResponse<{ file: File }>>(
      `${base(workspaceId, projectId)}/upload`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (event) => {
          if (!onProgress || !event.total) return;
          onProgress(Math.round((event.loaded * 100) / event.total));
        },
      }
    );

    return res.data.data.file;
  }

  static async delete(
    workspaceId: string,
    projectId: string,
    fileId: string
  ): Promise<void> {
    await api.delete(`${base(workspaceId, projectId)}/${fileId}`);
  }
}

export default FileService;

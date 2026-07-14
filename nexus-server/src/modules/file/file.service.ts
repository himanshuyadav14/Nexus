import { Types } from "mongoose";
import { Readable } from "stream";
import { File, IFile } from "../../models/file.model";
import { Project } from "../../models/project.model";
import { cloudinary } from "../../config/cloudinary.config";
import { env } from "../../config/env.config";
import { ApiError } from "../../utils/ApiError";
import { createActivity } from "../../utils/activity.util";
import { ACTIVITY_TYPE, ENTITY_TYPE } from "../../constants/activityTypes";

const POPULATE_UPLOADER = {
  path: "uploadedBy",
  select: "name email avatarUrl",
};

interface CloudinaryUploadResult {
  secure_url: string;
  public_id: string;
  bytes: number;
  resource_type: string;
  format?: string;
}

async function assertProjectInWorkspace(
  workspaceId: string,
  projectId: string
): Promise<void> {
  const project = await Project.findOne({
    _id: new Types.ObjectId(projectId),
    workspaceId: new Types.ObjectId(workspaceId),
  });
  if (!project) {
    throw ApiError.notFound("Project not found");
  }
}

function uploadToCloudinary(
  buffer: Buffer,
  options: {
    folder: string;
    filename: string;
  }
): Promise<CloudinaryUploadResult> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: options.folder,
        resource_type: "auto",
        public_id: options.filename.replace(/\.[^/.]+$/, "").slice(0, 100),
        use_filename: true,
        unique_filename: true,
      },
      (error, result) => {
        if (error || !result) {
          reject(error || new Error("Cloudinary upload failed"));
          return;
        }
        resolve(result as CloudinaryUploadResult);
      }
    );

    Readable.from(buffer).pipe(stream);
  });
}

export class FileService {
  static async upload(
    workspaceId: string,
    projectId: string,
    userId: string,
    file: Express.Multer.File
  ): Promise<IFile> {
    await assertProjectInWorkspace(workspaceId, projectId);

    if (!env.CLOUDINARY_CLOUD_NAME) {
      throw ApiError.internal("Cloudinary is not configured");
    }

    const uploadResult = await uploadToCloudinary(file.buffer, {
      folder: `nexus/${workspaceId}/${projectId}`,
      filename: file.originalname,
    });

    const doc = await File.create({
      workspaceId: new Types.ObjectId(workspaceId),
      projectId: new Types.ObjectId(projectId),
      name: file.originalname,
      url: uploadResult.secure_url,
      publicId: uploadResult.public_id,
      mimeType: file.mimetype,
      size: file.size,
      uploadedBy: new Types.ObjectId(userId),
    });

    await createActivity({
      workspaceId,
      projectId,
      actorId: userId,
      type: ACTIVITY_TYPE.FILE_UPLOADED,
      entityId: doc._id.toString(),
      entityType: ENTITY_TYPE.FILE,
      metadata: { name: doc.name, mimeType: doc.mimeType, size: doc.size },
    });

    return doc.populate(POPULATE_UPLOADER);
  }

  static async list(
    workspaceId: string,
    projectId: string
  ): Promise<IFile[]> {
    await assertProjectInWorkspace(workspaceId, projectId);

    return File.find({
      workspaceId: new Types.ObjectId(workspaceId),
      projectId: new Types.ObjectId(projectId),
    })
      .sort({ createdAt: -1 })
      .populate(POPULATE_UPLOADER);
  }

  static async delete(
    workspaceId: string,
    projectId: string,
    fileId: string,
    userId: string
  ): Promise<void> {
    const doc = await File.findOne({
      _id: new Types.ObjectId(fileId),
      workspaceId: new Types.ObjectId(workspaceId),
      projectId: new Types.ObjectId(projectId),
    });

    if (!doc) {
      throw ApiError.notFound("File not found");
    }

    try {
      const result = await cloudinary.uploader.destroy(doc.publicId, {
        resource_type: "image",
      });
      if (result.result === "not found") {
        await cloudinary.uploader.destroy(doc.publicId, {
          resource_type: "raw",
        });
      }
    } catch (error) {
      console.error("[file] Cloudinary destroy failed:", error);
    }

    const name = doc.name;
    await doc.deleteOne();

    await createActivity({
      workspaceId,
      projectId,
      actorId: userId,
      type: ACTIVITY_TYPE.FILE_DELETED,
      entityId: fileId,
      entityType: ENTITY_TYPE.FILE,
      metadata: { name },
    });
  }
}

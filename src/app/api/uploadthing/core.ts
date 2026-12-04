import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";

const f = createUploadthing();
const imageConfig = { maxFileSize: "8MB", maxFileCount: 1 } as const;

function isUserResponse(
  value: unknown,
): value is { user: { id: string; role: string } } {
  if (typeof value !== "object" || value === null || !("user" in value)) {
    return false;
  }
  const user = value.user;
  return (
    typeof user === "object" &&
    user !== null &&
    "id" in user &&
    typeof user.id === "string" &&
    "role" in user &&
    typeof user.role === "string"
  );
}

export const ourFileRouter = {
  productImage: f({
    "image/jpeg": imageConfig,
    "image/png": imageConfig,
    "image/webp": imageConfig,
    "image/avif": imageConfig,
  })
    .middleware(async ({ req }) => {
      const authorization = req.headers.get("authorization");
      if (!authorization?.startsWith("Bearer ")) {
        throw new UploadThingError("Sign in as an admin to upload images.");
      }

      const apiBase = (
        process.env.API_URL ??
        process.env.NEXT_PUBLIC_API_URL ??
        "http://localhost:5000/api"
      ).replace(/\/$/, "");
      const response = await fetch(`${apiBase}/users/me`, {
        headers: { authorization },
        cache: "no-store",
      });

      if (response.status === 401 || response.status === 403) {
        throw new UploadThingError("Sign in as an admin to upload images.");
      }
      if (!response.ok) {
        throw new Error("Could not verify admin access with the store API.");
      }

      const result: unknown = await response.json();
      if (!isUserResponse(result)) {
        throw new Error("The store API returned an invalid user response.");
      }
      if (result.user.role !== "ADMIN") {
        throw new UploadThingError("Only admins can upload product images.");
      }

      return { userId: result.user.id };
    })
    .onUploadComplete(async ({ metadata }) => ({
      uploadedBy: metadata.userId,
    })),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;

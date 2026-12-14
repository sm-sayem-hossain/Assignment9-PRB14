const IMGBB_API_KEY = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

export async function uploadImageToImgBB(file: File): Promise<string> {
  if (!file) {
    throw new Error("Please select an image file to upload.");
  }

  if (file.size > 10 * 1024 * 1024) {
    throw new Error("Image size must be under 10MB.");
  }

  if (!IMGBB_API_KEY) {
    // Allow graceful local preview URL when ImgBB key is not configured during early local preview
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          resolve(reader.result);
        } else {
          reject(new Error("Could not read image file."));
        }
      };
      reader.onerror = () => reject(new Error("Failed to read image file."));
      reader.readAsDataURL(file);
    });
  }

  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(
    `https://api.imgbb.com/1/upload?key=${encodeURIComponent(IMGBB_API_KEY)}`,
    {
      method: "POST",
      body: formData,
    }
  );

  const result = await response.json();

  if (!response.ok || !result?.success || !result?.data?.display_url) {
    throw new Error(
      result?.error?.message || "Image upload to ImgBB failed. Please try again."
    );
  }

  return result.data.display_url as string;
}

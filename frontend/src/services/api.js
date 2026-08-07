const API_BASE_URL = "http://127.0.0.1:8000";

export async function uploadFoodImage(imageFile) {
  const formData = new FormData();

  formData.append("image", imageFile);

  const response = await fetch(`${API_BASE_URL}/food/analyze`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Image upload failed");
  }

  return await response.json();
}

import { useState } from "react";
import { uploadFoodImage } from "../services/api";

export default function FoodUpload() {
  const [selectedImage, setSelectedImage] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    if (!selectedImage) return;

    setLoading(true);

    try {
      const data = await uploadFoodImage(selectedImage);
      setResult(data);
    } catch (err) {
      alert(err.message);
    }

    setLoading(false);
  };

  return (
    <div>
      <h2>Food Verification</h2>

      <input
        type="file"
        accept="image/*"
        onChange={(e) => setSelectedImage(e.target.files[0])}
      />

      <button onClick={handleUpload}>Upload</button>

      {loading && <p>Uploading...</p>}

      {result && <pre>{JSON.stringify(result, null, 2)}</pre>}
    </div>
  );
}

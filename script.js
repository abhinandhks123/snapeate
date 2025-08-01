const API_KEY = "AIzaSyAHOfDaxX_Md468bEip5jfiAyMx7ahSjYI";

const imageUpload = document.getElementById('imageUpload');
const analyzeBtn = document.getElementById('analyzeBtn');
const preview = document.getElementById('preview');
const output = document.getElementById('output');

let base64Image = "";

imageUpload.addEventListener('change', () => {
  const file = imageUpload.files[0];
  const reader = new FileReader();
  reader.onloadend = () => {
    base64Image = reader.result.split(',')[1];
    preview.innerHTML = `<img src="${reader.result}" alt="Meal Preview" style="max-width: 100%; border-radius: 10px;" />`;
  };
  if (file) reader.readAsDataURL(file);
});

analyzeBtn.addEventListener('click', async () => {
  if (!base64Image) {
    alert("📸 Please upload a meal image first.");
    return;
  }

  output.innerHTML = "🔍 Analyzing your meal... Please wait.";

  const requestBody = {
    contents: [
      {
        parts: [
          {
            text: `Analyze this food image and give estimated nutrition data only in this clear format:

🍱 Food Items with individual calories:
- [Food 1]: ~xxx kcal
- [Food 2]: ~xxx kcal

🔥 Total Calories: ~xxx kcal

💪 Macros: Protein xxg, Carbs xxg, Fat xxg

✅ Advice: [Short nutrition advice]`
          },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image
            }
          }
        ]
      }
    ]
  };

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody)
      }
    );

    const data = await res.json();
    console.log("Gemini Response:", data);

    const responseText = data?.candidates?.[0]?.content?.parts?.[0]?.text || 
      "❌ No nutrition data found.";

    const formatted = responseText
      .replaceAll("🔥", "🔥 <strong>Total Calories:</strong>")
      .replaceAll("🍱", "🍱 <strong>Items & Calories:</strong>")
      .replaceAll("💪", "💪 <strong>Macros:</strong>")
      .replaceAll("✅", "✅ <strong>Advice:</strong>")
      .replaceAll("\n", "<br>");

    output.innerHTML = `
      <div style="
        background: #f9f9f9;
        padding: 15px;
        border-radius: 12px;
        border: 1px solid #ddd;
        font-size: 16px;
        line-height: 1.6;
        white-space: normal;
        word-break: break-word;
      ">${formatted}</div>
    `;
  } catch (err) {
    console.error("Error:", err);
    output.innerHTML = "❌ Failed to analyze meal. Please try again.";
  }
});

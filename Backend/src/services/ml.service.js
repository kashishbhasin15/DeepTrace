// const axios = require("axios");
// const FormData = require("form-data");

// async function analyzeImage(image) {
//   const form = new FormData();

//   form.append("image", image.buffer, {
//     filename: image.originalname,
//     contentType: image.mimetype,
//   });

//   const response = await axios.post(process.env.ML_SERVICE_URL, form, {
//     headers: form.getHeaders(),
//     maxContentLength: Infinity,
//     maxBodyLength: Infinity,
//     timeout: 120000,
//   });

//   return response.data;
// }

// module.exports = {
//   analyzeImage,
// };





const axios = require("axios");
const FormData = require("form-data");

async function analyzeImage(image) {
  const form = new FormData();

  form.append("image", image.buffer, {
    filename: image.originalname,
    contentType: image.mimetype,
  });

  const url = new URL(process.env.ML_SERVICE_URL);

  const headers = form.getHeaders();

  // Authentication for deployed ML service
  if (!["localhost", "127.0.0.1"].includes(url.hostname)) {
    if (url.protocol !== "https:" || !process.env.ML_API_KEY) {
      throw new Error("Set HTTPS ML_SERVICE_URL and ML_API_KEY");
    }

    headers["X-ML-Key"] = process.env.ML_API_KEY;
  }

  const response = await axios.post(url.href, form, {
    headers,
    maxRedirects: 0,
    timeout: 150000,
    maxContentLength: 8 * 1024 * 1024,
  });

  return response.data;
}

module.exports = {
  analyzeImage,
};
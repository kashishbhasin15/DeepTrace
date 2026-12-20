# DeepTrace on Windows

Open DeepTrace-Fullstack in VS Code. Use Node 22.14+ or 24, Python 3.12 and a running MongoDB instance (local or Atlas). No WSL required. Open three PowerShell terminals at the project root.

## 1. Model service

    cd Backend\ml-service
    py -3.12 -m venv .venv
    .\.venv\Scripts\python.exe -m pip install torch==2.6.0 torchvision==0.21.0 --index-url https://download.pytorch.org/whl/cpu
    .\.venv\Scripts\python.exe -m pip install -r requirements.txt
    .\.venv\Scripts\python.exe app.py

Keep it running on http://127.0.0.1:5000. The checkpoint belongs at Backend/ml-service/models/best_vit_model.pth. If using the lightweight archive, copy this file from the original Backend.zip. No retraining is required.

## 2. Express API

    cd Backend
    npm ci
    npm run setup

Setup creates Backend/.env with a fresh secret and leaves existing .env files untouched. For Atlas, edit MONGO_URI before starting. For local use start MongoDB on port 27017. Keep ML_SERVICE_URL=http://127.0.0.1:5000/predict. Never copy secrets to the frontend.

    npm start

Wait for the database connection and port 3000. Leave this terminal running.

## 3. React

    cd Frontend
    npm ci
    npm run dev

Open the localhost address printed by Vite. It proxies /api to port 3000. For a single web origin after building, run npm run build in Frontend and visit http://localhost:3000 with Express running. For deployment use HTTPS, NODE_ENV=production and a production WSGI server for Flask. Keep Flask internal.

## Account and image flow

Home and Account are public. Click Upload from the home page or open /#scan, /#report or /#history. Signed-out visitors see the account form. Sign up with a unique username, email and password (6+ characters), or use an existing backend account. Browser-only demo accounts do not transfer. The API sets an HTTP-only session cookie with an eight-hour lifetime. Use the account button to sign out.

The frontend sends JPG, PNG or WebP up to 10 MB to POST /api/images/detect. The model returns real, fake and AI-generated class scores. Attention is not proof of tampering. GET /api/images/my-images lists completed scans. GET /api/images/report/:id returns full details and the heatmap. DELETE /api/images/:id removes the stored image and report. Records uploaded without prediction data are excluded.

Default storage saves files and reports to MongoDB. ImageKit_Private_Key enables the original ImageKit integration instead. ImageKit URLs may be accessible to anyone with the link. Keep that key blank for authenticated MongoDB file delivery. Existing ImageKit files require their original key for deletion. GEMINI_API_KEY optionally enables additional text sections based on model results. Set GEMINI_MODEL to a model available to your account. The model report works without Gemini.

If the API cannot start, check MongoDB and the three required .env variables. If a scan fails, check the Flask terminal, model location and storage settings. Do not commit .env or share account credentials.

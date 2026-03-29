import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { MongoClient, ObjectId } from "mongodb";
import { createServer as createViteServer } from "vite";
import { Storage } from "megajs";
import path from "path";
import dotenv from "dotenv";
import fs from "fs/promises";
import { exec } from "child_process";
import { promisify } from "util";
import os from "os";
import nodemailer from "nodemailer";
import { google } from "googleapis";
import multer from "multer";
import fsSync from "fs";

const execAsync = promisify(exec);

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Trust proxy for Cloud Run / Nginx
  app.set('trust proxy', 1);

  // Security headers
  app.use(helmet({
    contentSecurityPolicy: false, // Disable CSP for development with Vite
  }));

  // Rate limiting
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: "Too many requests from this IP, please try again after 15 minutes",
    validate: {
      xForwardedForHeader: false, // We've set trust proxy, so this is handled by Express
      forwardedHeader: false, // Ignore the standardized Forwarded header warning if it's present but not used
    }
  });
  app.use("/api/", limiter);

  app.use(express.json());

  // --- Google Drive Integration ---
  const GDRIVE_TOKEN_PATH = path.join(process.cwd(), 'gdrive-tokens.json');
  const upload = multer({ dest: os.tmpdir() });

  function getGoogleOAuthClient(req: express.Request) {
    const redirectUri = `${req.protocol}://${req.get('host')}/auth/google/callback`;
    return new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      redirectUri
    );
  }

  app.get('/api/auth/google/url', (req, res) => {
    try {
      if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
        return res.status(500).json({ error: 'Google OAuth credentials not configured' });
      }
      const oauth2Client = getGoogleOAuthClient(req);
      const url = oauth2Client.generateAuthUrl({
        access_type: 'offline',
        scope: ['https://www.googleapis.com/auth/drive.file', 'https://www.googleapis.com/auth/drive.readonly'],
        prompt: 'consent'
      });
      res.json({ url });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/auth/google/callback', async (req, res) => {
    const { code } = req.query;
    try {
      const oauth2Client = getGoogleOAuthClient(req);
      const { tokens } = await oauth2Client.getToken(code as string);
      fsSync.writeFileSync(GDRIVE_TOKEN_PATH, JSON.stringify(tokens));
      res.send(`
        <html>
          <body>
            <script>
              if (window.opener) {
                window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS' }, '*');
                window.close();
              } else {
                window.location.href = '/';
              }
            </script>
            <p>Authentication successful. This window should close automatically.</p>
          </body>
        </html>
      `);
    } catch (error) {
      console.error('Google Auth Error:', error);
      res.status(500).send('Authentication failed');
    }
  });

  app.get('/api/gdrive/status', async (req, res) => {
    if (!fsSync.existsSync(GDRIVE_TOKEN_PATH)) {
      return res.json({ connected: false });
    }
    try {
      const drive = await getDriveClient();
      const about = await drive.about.get({ fields: 'user, storageQuota' });
      res.json({
        connected: true,
        user: about.data.user,
        storageQuota: about.data.storageQuota
      });
    } catch (error) {
      res.json({ connected: false });
    }
  });

  async function getDriveClient() {
    if (!fsSync.existsSync(GDRIVE_TOKEN_PATH)) throw new Error('Not authenticated with Google Drive');
    const tokens = JSON.parse(fsSync.readFileSync(GDRIVE_TOKEN_PATH, 'utf-8'));
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET
    );
    oauth2Client.setCredentials(tokens);
    return google.drive({ version: 'v3', auth: oauth2Client });
  }

  app.get('/api/gdrive/buckets', async (req, res) => {
    try {
      const drive = await getDriveClient();
      const response = await drive.files.list({
        q: "mimeType='application/vnd.google-apps.folder' and trashed=false",
        fields: 'files(id, name, createdTime)',
        spaces: 'drive',
      });
      const buckets = response.data.files?.map(f => ({
        id: f.id,
        name: f.name,
        createdAt: f.createdTime
      })) || [];
      res.json({ success: true, buckets });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  });

  app.post('/api/gdrive/buckets', async (req, res) => {
    try {
      const { name } = req.body;
      const drive = await getDriveClient();
      const fileMetadata = {
        name,
        mimeType: 'application/vnd.google-apps.folder',
      };
      const folder = await drive.files.create({
        requestBody: fileMetadata,
        fields: 'id, name, createdTime',
      });
      res.json({ success: true, bucket: folder.data });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  });

  app.get('/api/gdrive/buckets/:id/files', async (req, res) => {
    try {
      const folderId = req.params.id;
      const drive = await getDriveClient();
      const response = await drive.files.list({
        q: `'${folderId}' in parents and trashed=false`,
        fields: 'files(id, name, mimeType, size, createdTime)',
      });
      res.json({ success: true, files: response.data.files || [] });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  });

  app.post('/api/gdrive/buckets/:id/files', upload.single('file'), async (req, res) => {
    try {
      const folderId = req.params.id;
      const file = req.file;
      if (!file) return res.status(400).json({ success: false, message: 'No file uploaded' });

      const drive = await getDriveClient();
      const fileMetadata = {
        name: file.originalname,
        parents: [folderId],
      };
      const media = {
        mimeType: file.mimetype,
        body: fsSync.createReadStream(file.path),
      };

      const uploadedFile = await drive.files.create({
        requestBody: fileMetadata,
        media: media,
        fields: 'id, name, size',
      });

      // Clean up temp file
      fsSync.unlinkSync(file.path);

      res.json({ success: true, file: uploadedFile.data });
    } catch (error: any) {
      if (req.file) fsSync.unlinkSync(req.file.path);
      res.status(500).json({ success: false, message: error.message });
    }
  });

  app.delete('/api/gdrive/files/:id', async (req, res) => {
    try {
      const fileId = req.params.id;
      const drive = await getDriveClient();
      await drive.files.delete({ fileId });
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  });
  // --- End Google Drive Integration ---

  // API route for database connection check
  app.post("/api/check-db-connection", async (req, res) => {
    const { connectionString } = req.body;
    if (!connectionString) {
      return res.status(400).json({ status: "error", message: "Connection string is required" });
    }

    try {
      const client = new MongoClient(connectionString);
      await client.connect();
      const adminDb = client.db("admin");
      await adminDb.command({ ping: 1 });
      const serverInfo = await adminDb.admin().serverInfo();
      const serverStatus = await adminDb.admin().serverStatus();
      await client.close();
      res.json({ 
        status: "connected", 
        message: "Successfully connected to MongoDB",
        version: serverInfo.version,
        uptime: serverStatus.uptime,
        connections: serverStatus.connections,
        mem: serverStatus.mem
      });
    } catch (error) {
      res.status(500).json({ status: "error", message: error instanceof Error ? error.message : "Failed to connect" });
    }
  });

  // API routes for vault items
  app.post("/api/vault/items", async (req, res) => {
    const { connectionString, item } = req.body;
    try {
      const client = new MongoClient(connectionString);
      await client.connect();
      const db = client.db("vault_db");
      const result = await db.collection("items").insertOne(item);
      await client.close();
      res.json({ success: true, id: result.insertedId });
    } catch (error) {
      res.status(500).json({ success: false, message: error instanceof Error ? error.message : "Failed to add item" });
    }
  });

  app.post("/api/vault/get-items", async (req, res) => {
    const { connectionString } = req.body;
    try {
      const client = new MongoClient(connectionString);
      await client.connect();
      const db = client.db("vault_db");
      const items = await db.collection("items").find({}).toArray();
      await client.close();
      res.json({ success: true, items });
    } catch (error) {
      res.status(500).json({ success: false, message: error instanceof Error ? error.message : "Failed to get items" });
    }
  });

  app.post("/api/vault/update-item", async (req, res) => {
    const { connectionString, id, item } = req.body;
    try {
      const client = new MongoClient(connectionString);
      await client.connect();
      const db = client.db("vault_db");
      const { _id, ...updateData } = item;
      await db.collection("items").updateOne({ _id: new ObjectId(id) }, { $set: updateData });
      await client.close();
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ success: false, message: error instanceof Error ? error.message : "Failed to update item" });
    }
  });

  app.post("/api/vault/delete-item", async (req, res) => {
    const { connectionString, id } = req.body;
    try {
      const client = new MongoClient(connectionString);
      await client.connect();
      const db = client.db("vault_db");
      await db.collection("items").deleteOne({ _id: new ObjectId(id) });
      await client.close();
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ success: false, message: error instanceof Error ? error.message : "Failed to delete item" });
    }
  });

  app.post("/api/vault/settings", async (req, res) => {
    const { connectionString, settings } = req.body;
    try {
      const client = new MongoClient(connectionString);
      await client.connect();
      const db = client.db("vault_db");
      await db.collection("settings").updateOne({ name: "vault_settings" }, { $set: settings }, { upsert: true });
      await client.close();
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ success: false, message: error instanceof Error ? error.message : "Failed to update settings" });
    }
  });

  app.post("/api/vault/get-settings", async (req, res) => {
    const { connectionString } = req.body;
    try {
      const client = new MongoClient(connectionString);
      await client.connect();
      const db = client.db("vault_db");
      const settings = await db.collection("settings").findOne({ name: "vault_settings" });
      await client.close();
      res.json({ success: true, settings });
    } catch (error) {
      res.status(500).json({ success: false, message: error instanceof Error ? error.message : "Failed to get settings" });
    }
  });

  app.get("/api/vault/external-items", async (req, res) => {
    const apiKey = req.headers["x-api-key"];
    const connectionString = process.env.MONGODB_URI; // Assuming this is set for external access
    if (!apiKey || !connectionString) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    try {
      const client = new MongoClient(connectionString);
      await client.connect();
      const db = client.db("vault_db");
      const settings = await db.collection("settings").findOne({ name: "vault_settings" });
      if (settings?.apiKey !== apiKey) {
        await client.close();
        return res.status(401).json({ success: false, message: "Unauthorized" });
      }
      const items = await db.collection("items").find({}).toArray();
      await client.close();
      res.json({ success: true, items });
    } catch (error) {
      res.status(500).json({ success: false, message: error instanceof Error ? error.message : "Failed to get items" });
    }
  });

  app.get("/api/settings/file/:filename", async (req, res) => {
    const { filename } = req.params;
    if (filename !== "sitemap.xml" && filename !== "robots.txt") {
      return res.status(400).json({ success: false, message: "Invalid filename" });
    }
    try {
      const content = await fs.readFile(path.join(process.cwd(), filename), "utf-8");
      res.json({ success: true, content });
    } catch (error) {
      // If file doesn't exist, return empty string
      res.json({ success: true, content: "" });
    }
  });

  app.post("/api/settings/file/:filename", async (req, res) => {
    const { filename } = req.params;
    const { content } = req.body;
    if (filename !== "sitemap.xml" && filename !== "robots.txt") {
      return res.status(400).json({ success: false, message: "Invalid filename" });
    }
    try {
      await fs.writeFile(path.join(process.cwd(), filename), content, "utf-8");
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ success: false, message: error instanceof Error ? error.message : "Failed to save file" });
    }
  });

  // API routes for tasks
  app.get("/api/tasks/raw", async (req, res) => {
    try {
      const content = await fs.readFile(path.join(process.cwd(), "task.md"), "utf-8");
      res.json({ success: true, content });
    } catch (error) {
      res.status(500).json({ success: false, message: "Failed to read task.md" });
    }
  });

  app.post("/api/tasks/raw", async (req, res) => {
    const { content } = req.body;
    try {
      await fs.writeFile(path.join(process.cwd(), "task.md"), content, "utf-8");
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ success: false, message: "Failed to save task.md" });
    }
  });

  app.get("/api/tasks", async (req, res) => {
    try {
      const taskContent = await fs.readFile(path.join(process.cwd(), "task.md"), "utf-8");
      const finishedContent = await fs.readFile(path.join(process.cwd(), "finish_task.md"), "utf-8");
      
      const parseTasks = (content: string, completed: boolean) => {
        const lines = content.split("\n");
        return lines
          .filter(line => line.trim().startsWith("- [ ]") || line.trim().startsWith("- [x]"))
          .map((line, index) => ({
            id: `${completed ? 'f' : 't'}-${index}`,
            text: line.replace("- [ ]", "").replace("- [x]", "").trim(),
            completed
          }));
      };

      res.json({
        success: true,
        tasks: parseTasks(taskContent, false),
        finishedTasks: parseTasks(finishedContent, true)
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error instanceof Error ? error.message : "Failed to get tasks" });
    }
  });

  app.post("/api/tasks/add", async (req, res) => {
    const { text } = req.body;
    try {
      const taskPath = path.join(process.cwd(), "task.md");
      let content = await fs.readFile(taskPath, "utf-8");
      if (!content.endsWith("\n")) content += "\n";
      content += `- [ ] ${text}\n`;
      await fs.writeFile(taskPath, content, "utf-8");
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ success: false, message: error instanceof Error ? error.message : "Failed to add task" });
    }
  });

  app.post("/api/tasks/complete", async (req, res) => {
    const { text } = req.body;
    try {
      const taskPath = path.join(process.cwd(), "task.md");
      const finishPath = path.join(process.cwd(), "finish_task.md");
      
      let taskContent = await fs.readFile(taskPath, "utf-8");
      const taskLine = `- [ ] ${text}`;
      
      if (taskContent.includes(taskLine)) {
        taskContent = taskContent.split("\n").filter(line => line.trim() !== taskLine).join("\n");
        await fs.writeFile(taskPath, taskContent, "utf-8");
        
        let finishContent = await fs.readFile(finishPath, "utf-8");
        if (!finishContent.endsWith("\n")) finishContent += "\n";
        finishContent += `- [x] ${text}\n`;
        await fs.writeFile(finishPath, finishContent, "utf-8");
        
        res.json({ success: true });
      } else {
        res.status(404).json({ success: false, message: "Task not found" });
      }
    } catch (error) {
      res.status(500).json({ success: false, message: error instanceof Error ? error.message : "Failed to complete task" });
    }
  });

  app.post("/api/tasks/delete", async (req, res) => {
    const { text, completed } = req.body;
    try {
      const filename = completed ? "finish_task.md" : "task.md";
      const filepath = path.join(process.cwd(), filename);
      let content = await fs.readFile(filepath, "utf-8");
      const lineToRemove = completed ? `- [x] ${text}` : `- [ ] ${text}`;
      
      content = content.split("\n").filter(line => line.trim() !== lineToRemove).join("\n");
      await fs.writeFile(filepath, content, "utf-8");
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ success: false, message: error instanceof Error ? error.message : "Failed to delete task" });
    }
  });

  app.post("/api/terminal/exec", async (req, res) => {
    const { command, cwd } = req.body;
    if (!command) {
      return res.status(400).json({ success: false, message: "Command is required" });
    }

    try {
      const { stdout, stderr } = await execAsync(command, {
        cwd: cwd || process.cwd(),
        env: { ...process.env },
        timeout: 30000,
      });

      res.json({ 
        success: true, 
        stdout, 
        stderr,
        cwd: cwd || process.cwd()
      });
    } catch (error: any) {
      res.json({ 
        success: false, 
        message: error.message,
        stdout: error.stdout,
        stderr: error.stderr
      });
    }
  });

  app.get("/api/system/stats", async (req, res) => {
    try {
      let size = "N/A", used = "N/A", avail = "N/A", pcent = "0%";
      try {
        const { stdout: dfOut } = await execAsync("df -h / | tail -1");
        const parts = dfOut.trim().split(/\s+/);
        if (parts.length >= 5) {
          // Standard df output: Filesystem Size Used Avail Use% Mounted on
          // e.g. /dev/sda1 50G 10G 40G 20% /
          size = parts[1];
          used = parts[2];
          avail = parts[3];
          pcent = parts[4];
        }
      } catch (e) {
        // Ignore df errors and use N/A
      }

      const stats = {
        os: {
          platform: os.platform(),
          release: os.release(),
          uptime: os.uptime(),
          hostname: os.hostname(),
          type: os.type(),
          arch: os.arch(),
        },
        cpu: {
          model: os.cpus()[0].model,
          cores: os.cpus().length,
          load: os.loadavg(),
        },
        memory: {
          total: os.totalmem(),
          free: os.freemem(),
          used: os.totalmem() - os.freemem(),
        },
        storage: {
          size,
          used,
          avail,
          percent: pcent,
        },
        network: os.networkInterfaces(),
      };

      res.json({ success: true, stats });
    } catch (error) {
      res.status(500).json({ success: false, message: "Failed to fetch system stats" });
    }
  });

  app.post("/api/smtp/test", async (req, res) => {
    const { host, port, user, pass, encryption } = req.body;
    
    if (!host || !port) {
      return res.status(400).json({ success: false, message: "Host and port are required" });
    }

    try {
      const transporter = nodemailer.createTransport({
        host,
        port: Number(port),
        secure: encryption === 'SSL' || Number(port) === 465, // true for 465, false for other ports
        auth: user ? {
          user,
          pass: pass || ''
        } : undefined,
        tls: encryption === 'TLS' ? {
          rejectUnauthorized: false
        } : undefined
      });

      await transporter.verify();
      res.json({ success: true, message: "Connection successful" });
    } catch (error: any) {
      res.json({ success: false, message: error.message || "Failed to connect to SMTP server" });
    }
  });

  app.post("/api/smtp/send", async (req, res) => {
    const { host, port, user, pass, encryption, to, subject, message } = req.body;
    
    if (!host || !port || !to || !message) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    try {
      const transporter = nodemailer.createTransport({
        host,
        port: Number(port),
        secure: encryption === 'SSL' || Number(port) === 465,
        auth: user ? {
          user,
          pass: pass || ''
        } : undefined,
        tls: encryption === 'TLS' ? {
          rejectUnauthorized: false
        } : undefined
      });

      const info = await transporter.sendMail({
        from: user || 'noreply@example.com',
        to,
        subject: subject || 'No Subject',
        text: message
      });

      res.json({ success: true, messageId: info.messageId });
    } catch (error: any) {
      res.json({ success: false, message: error.message || "Failed to send email" });
    }
  });

  // MEGA API routes
  app.post("/api/mega/info", async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    try {
      const storage = await new Storage({ email, password }).ready;
      const info = await storage.getAccountInfo();
      res.json({
        success: true,
        storageUsedBytes: info.spaceUsed,
        storageTotalBytes: info.spaceTotal,
        storageUsed: (info.spaceUsed / (1024 ** 3)).toFixed(2) + " GB",
        storageTotal: (info.spaceTotal / (1024 ** 3)).toFixed(2) + " GB",
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error instanceof Error ? error.message : "Failed to connect to MEGA" });
    }
  });

  app.post("/api/mega/files", async (req, res) => {
    const { email, password, folderPath } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    try {
      const storage = await new Storage({ email, password }).ready;
      // For now, just list files in the root or a specific path
      // megajs lists all files in the storage.root
      const root = storage.root;
      const files = root.children.map(f => ({
        id: f.handle,
        name: f.name,
        size: f.size,
        type: f.directory ? 'folder' : 'file',
        path: f.path
      }));

      res.json({ success: true, files });
    } catch (error) {
      res.status(500).json({ success: false, message: error instanceof Error ? error.message : "Failed to list MEGA files" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

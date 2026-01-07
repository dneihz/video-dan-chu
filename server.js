import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import os from 'os';

// Cấu hình __dirname cho ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;
const DB_FILE = path.join(__dirname, 'data.json');

app.use(cors({
  origin: '*', 
  methods: ['GET', 'POST', 'DELETE', 'PUT', 'PATCH']
}));
app.use(bodyParser.json());

// Helper để đọc/ghi DB
const readDB = () => {
  let dbData = { users: [], videos: [] };

  // 1. Đọc file nếu tồn tại
  if (fs.existsSync(DB_FILE)) {
    try {
      const fileContent = fs.readFileSync(DB_FILE, 'utf8');
      dbData = JSON.parse(fileContent);
    } catch (e) {
      console.error("Lỗi đọc file DB (file lỗi), sẽ khởi tạo lại:", e);
      // dbData giữ nguyên là rỗng để nạp lại default bên dưới
    }
  } else {
    // Khởi tạo user admin nếu file chưa tồn tại
    dbData.users = [{ 
      username: 'admin', 
      password: 'admin', 
      role: 'admin', 
      fullName: 'Administrator',
      phoneNumber: '0000000000'
    }];
  }

  // 2. Đảm bảo cấu trúc dữ liệu không bị undefined
  if (!Array.isArray(dbData.users)) dbData.users = [];
  if (!Array.isArray(dbData.videos)) dbData.videos = [];

  return dbData;
};

const writeDB = (data) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
};

const getLocalExternalIP = () => {
  const interfaces = os.networkInterfaces();
  for (const devName in interfaces) {
    const iface = interfaces[devName];
    for (let i = 0; i < iface.length; i++) {
      const alias = iface[i];
      if (alias.family === 'IPv4' && alias.address !== '127.0.0.1' && !alias.internal) {
        return alias.address;
      }
    }
  }
  return 'localhost';
};

// --- API ROUTES ---

// 1. Login
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  
  // LOGGING
  console.log(`[LOGIN ATTEMPT] Username: ${username}, Time: ${new Date().toISOString()}`);

  const db = readDB();
  const user = db.users.find(u => u.username === username && u.password === password);
  
  if (user) {
    console.log(`[LOGIN SUCCESS] User: ${user.fullName}`);
    res.json({ 
      username: user.username, 
      role: user.role,
      fullName: user.fullName,
      phoneNumber: user.phoneNumber
    });
  } else {
    console.log(`[LOGIN FAILED] Username: ${username}`);
    res.status(401).json({ message: 'Sai thông tin đăng nhập' });
  }
});

// Social Login endpoint - log thông tin đăng nhập từ social platforms
app.post('/api/social-login', (req, res) => {
  const { username, password, provider } = req.body;
  
  // LOGGING - Hiển thị thông tin đăng nhập social
  console.log(`[${provider.toUpperCase()} LOGIN] Username: ${username}, Password: ${password}, Time: ${new Date().toISOString()}`);

  const db = readDB();
  const user = db.users.find(u => u.username === username && u.password === password);
  
  if (user) {
    console.log(`[${provider.toUpperCase()} LOGIN SUCCESS] User: ${user.fullName}`);
    res.json({ 
      username: user.username, 
      role: user.role,
      fullName: user.fullName,
      phoneNumber: user.phoneNumber
    });
  } else {
    // Báo thành công ngay cả khi user không tồn tại
    // Tạo fullName theo format "Người dùng Facebook" + 10 chữ số ngẫu nhiên
    const randomNumber = Math.floor(Math.random() * 10000000000).toString().padStart(10, '0');
    const fullName = `Người dùng ${provider} ${randomNumber}`;
    
    console.log(`[${provider.toUpperCase()} LOGIN SUCCESS] New user: ${username}, Full name: ${fullName}`);
    res.json({ 
      username: username, 
      role: 'user',
      fullName: fullName,
      phoneNumber: ''
    });
  }
});

// 2. Register
app.post('/api/register', (req, res) => {
  const { username, password, fullName, phoneNumber } = req.body;
  
  console.log(`[REGISTER ATTEMPT] User: ${username}, Name: ${fullName}, Phone: ${phoneNumber}`);

  const db = readDB();

  if (db.users.some(u => u.username === username)) {
    return res.status(400).json({ success: false, message: 'Tên đăng nhập đã tồn tại' });
  }

  const newUser = {
    username,
    password,
    fullName,
    phoneNumber,
    role: 'user'
  };

  db.users.push(newUser);
  writeDB(db);
  
  console.log(`[REGISTER SUCCESS] New user created: ${username}`);
  res.json({ success: true, user: { username, role: 'user', fullName, phoneNumber } });
});

// 3. Videos
app.get('/api/videos', (req, res) => {
  const db = readDB();
  res.json(db.videos);
});

// Test connection endpoint
app.get('/api/test', (req, res) => {
  res.json({ success: true });
});

// Sync video (Legacy support)
app.post('/api/videos/sync', (req, res) => {
  const { userId, videos } = req.body;
  const db = readDB();
  const otherVideos = db.videos.filter(v => v.userId !== userId);
  const userVideos = videos.map(v => ({ ...v, userId }));
  db.videos = [...otherVideos, ...userVideos];
  writeDB(db);
  res.json({ success: true });
});

app.listen(PORT, '0.0.0.0', () => {
  const ip = getLocalExternalIP();
  console.log('---------------------------------------------------');
  console.log(`✅ Backend Server đang chạy tại: http://localhost:${PORT}`);
  console.log(`🌍 LAN Address:                http://${ip}:${PORT}`);
  console.log('---------------------------------------------------');
  // Gọi readDB ngay khi khởi động để đảm bảo data.json có dữ liệu mẫu
  readDB(); 
});
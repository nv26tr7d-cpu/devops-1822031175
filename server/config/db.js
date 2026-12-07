const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']); // tránh lỗi querySrv ECONNREFUSED với MongoDB Atlas

const mongoose = require('mongoose');

module.exports = async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/online_classroom';
  await mongoose.connect(uri);
  console.log(`MongoDB đã kết nối: ${mongoose.connection.host}/${mongoose.connection.name}`);
};

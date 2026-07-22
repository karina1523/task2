import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    // Жёстко заданная ссылка на случай, если .env не прочитался
    const uri = process.env.MONGO_URI 
             || process.env.MONGODB_URI 
             || "mongodb+srv://admin:karina1223@cluster0.ff0mtuz.mongodb.net/mydb?retryWrites=true&w=majority";

    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};
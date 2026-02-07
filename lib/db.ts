import mongoose, { Connection } from "mongoose";

let isConnected: Connection | null = null;

const connectDB = async () => {
  if (isConnected) {
    console.log("MongoDB already connected");
    return isConnected;
  }

  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is not defined in .env");
  }

  try {
    const res = await mongoose.connect(process.env.MONGO_URI, {
      dbName: "mydatabase", // optional, set your database name here
      // useNewUrlParser and useUnifiedTopology are defaults in mongoose >6
    });

    isConnected = res.connection;
    console.log("MongoDB connected successfully");
    return isConnected;
  } catch (err) {
    console.error("MongoDB connection error:", err);
    throw err; // throw so your app knows connection failed
  }
};

export default connectDB;

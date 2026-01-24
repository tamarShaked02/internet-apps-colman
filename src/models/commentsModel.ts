
import mongoose, { Document, Schema } from "mongoose";

export interface IComment extends Document {
  postId: string;
  content: string;
  sender: string;
  createdAt: Date;
}

const commentSchema: Schema = new Schema({
  postId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Post",
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model<IComment>("Comment", commentSchema);

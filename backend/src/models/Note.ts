import mongoose, { Schema, Document } from 'mongoose';

export interface NoteDocument extends Document {
  title: string;
  content?: string;
  type: 'note' | 'reminder';
  dueDate?: string;
  isCompleted: boolean;
  completedAt?: Date;
  createdBy: mongoose.Types.ObjectId | string;
  createdAt: Date;
  updatedAt: Date;
}

const NoteSchema = new Schema<NoteDocument>(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    content: { type: String, trim: true, maxlength: 2000 },
    type: { type: String, enum: ['note', 'reminder'], default: 'reminder', index: true },
    dueDate: { type: String, trim: true },
    isCompleted: { type: Boolean, default: false, index: true },
    completedAt: { type: Date },
    createdBy: { type: Schema.Types.ObjectId as any, ref: 'Admin', required: true },
  },
  {
    timestamps: true,
  }
);

export const Note = mongoose.model<NoteDocument>('Note', NoteSchema);

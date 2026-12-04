import { Request, Response } from 'express';
import { Note } from '../models';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

export class NoteController {
  static async list(req: Request, res: Response): Promise<void> {
    try {
      const { status, type } = req.query;
      const filter: Record<string, unknown> = {};

      if (status === 'pending') {
        filter.isCompleted = false;
      } else if (status === 'completed') {
        filter.isCompleted = true;
      }

      if (type === 'note' || type === 'reminder') {
        filter.type = type;
      }

      const notes = await Note.find(filter).sort({ isCompleted: 1, createdAt: -1 });
      res.status(200).json({
        success: true,
        data: notes,
      });
    } catch (err) {
      console.error('[Note List Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'NOTES_FETCH_ERROR', message: 'Failed to fetch notes & reminders' },
      });
    }
  }

  static async create(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { title, content, type, dueDate } = req.body as {
        title?: string;
        content?: string;
        type?: 'note' | 'reminder';
        dueDate?: string;
      };

      if (!title || !title.trim()) {
        res.status(400).json({
          success: false,
          error: { code: 'TITLE_REQUIRED', message: 'Title is required' },
        });
        return;
      }

      const note = await Note.create({
        title: title.trim(),
        content: content?.trim() || undefined,
        type: type === 'note' ? 'note' : 'reminder',
        dueDate: dueDate?.trim() || undefined,
        isCompleted: false,
        createdBy: req.admin?.id || 'admin',
      });

      res.status(201).json({
        success: true,
        data: note,
      });
    } catch (err) {
      console.error('[Note Create Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'NOTE_CREATE_ERROR', message: 'Failed to create note' },
      });
    }
  }

  static async update(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { title, content, type, dueDate, isCompleted } = req.body as {
        title?: string;
        content?: string;
        type?: 'note' | 'reminder';
        dueDate?: string;
        isCompleted?: boolean;
      };

      const note = await Note.findById(id);
      if (!note) {
        res.status(404).json({
          success: false,
          error: { code: 'NOTE_NOT_FOUND', message: 'Note or reminder not found' },
        });
        return;
      }

      if (title !== undefined) {
        if (!title.trim()) {
          res.status(400).json({
            success: false,
            error: { code: 'TITLE_REQUIRED', message: 'Title cannot be empty' },
          });
          return;
        }
        note.title = title.trim();
      }
      if (content !== undefined) {
        note.content = content.trim() || undefined;
      }
      if (type === 'note' || type === 'reminder') {
        note.type = type;
      }
      if (dueDate !== undefined) {
        note.dueDate = dueDate.trim() || undefined;
      }
      if (typeof isCompleted === 'boolean') {
        note.isCompleted = isCompleted;
        note.completedAt = isCompleted ? new Date() : undefined;
      }

      await note.save();

      res.status(200).json({
        success: true,
        data: note,
      });
    } catch (err) {
      console.error('[Note Update Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'NOTE_UPDATE_ERROR', message: 'Failed to update note' },
      });
    }
  }

  static async remove(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const note = await Note.findByIdAndDelete(id);
      if (!note) {
        res.status(404).json({
          success: false,
          error: { code: 'NOTE_NOT_FOUND', message: 'Note or reminder not found' },
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Note deleted successfully',
      });
    } catch (err) {
      console.error('[Note Delete Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'NOTE_DELETE_ERROR', message: 'Failed to delete note' },
      });
    }
  }
}

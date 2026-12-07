const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema(
  {
    assignment: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, trim: true, default: '' },
    filePath: { type: String },
    fileName: { type: String },
    isLate: { type: Boolean, default: false },
    score: { type: Number, default: null },
    feedback: { type: String, trim: true, default: '' },
    gradedAt: { type: Date },
  },
  { timestamps: true }
);

// Mỗi sinh viên có một bài nộp cho mỗi bài tập
submissionSchema.index({ assignment: 1, student: 1 }, { unique: true });

module.exports = mongoose.model('Submission', submissionSchema);
